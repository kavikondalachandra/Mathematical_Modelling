// Numerical Solvers for Mathematical Modelling App
// Covers: Discrete Recurrence, RK4 for ODEs, Method of Steps for DDEs,
// Euler-Maruyama for SDEs, Finite Difference for 1D/2D PDEs

// Box-Muller transform for standard normal random numbers
export function randomGaussian(mean = 0, std = 1) {
  let u1 = 0, u2 = 0;
  while (u1 === 0) u1 = Math.random();
  while (u2 === 0) u2 = Math.random();
  const z0 = Math.sqrt(-2.0 * Math.log(u1)) * Math.cos(2.0 * Math.PI * u2);
  return z0 * std + mean;
}

// Correlated Gaussian pair
export function correlatedGaussianPair(rho = 0) {
  const z1 = randomGaussian(0, 1);
  const z_perp = randomGaussian(0, 1);
  const z2 = rho * z1 + Math.sqrt(Math.max(0, 1 - rho * rho)) * z_perp;
  return [z1, z2];
}

// 1. DISCRETE SIMULATOR
export function simulateDiscrete(model, params, steps = 100) {
  const data = [];
  const vars = model.variables.map(v => v.key);
  let state = {};
  vars.forEach(k => {
    state[k] = params[k + '_0'] !== undefined ? params[k + '_0'] : (params[k] || 1);
  });

  data.push({ n: 0, ...state });

  for (let n = 0; n < steps; n++) {
    const nextState = model.step(state, n, params);
    state = { ...nextState };
    // Guard against infinity/NaN
    for (let k of vars) {
      if (!isFinite(state[k]) || isNaN(state[k])) {
        state[k] = state[k] > 0 ? 1e6 : -1e6;
      }
    }
    data.push({ n: n + 1, ...state });
  }

  // Generate Cobweb data if 1D map
  let cobweb = [];
  if (vars.length === 1 && model.cobwebFunc) {
    let x = data[0][vars[0]];
    cobweb.push({ x: x, y: 0 });
    for (let i = 0; i < Math.min(steps, 60); i++) {
      let fx = model.cobwebFunc(x, params);
      cobweb.push({ x: x, y: fx });
      cobweb.push({ x: fx, y: fx });
      x = fx;
      if (!isFinite(x) || Math.abs(x) > 1e4) break;
    }
  }

  return { timeSeries: data, cobweb };
}

// 2. CONTINUOUS ODE SIMULATOR (RK4)
export function simulateODE(model, params, totalTime = 50, dt = 0.05) {
  const data = [];
  const vars = model.variables.map(v => v.key);
  let state = {};
  vars.forEach(k => {
    state[k] = params[k + '_0'] !== undefined ? params[k + '_0'] : 1;
  });

  let t = 0;
  data.push({ t: 0, ...state });

  const numSteps = Math.floor(totalTime / dt);
  const sampleInterval = Math.max(1, Math.floor(numSteps / 600)); // cap output size for crisp rendering

  for (let step = 1; step <= numSteps; step++) {
    // RK4 integration
    const k1 = model.derivatives(state, t, params);
    
    const stateK2 = {};
    vars.forEach(k => stateK2[k] = state[k] + 0.5 * dt * (k1[k] || 0));
    const k2 = model.derivatives(stateK2, t + 0.5 * dt, params);

    const stateK3 = {};
    vars.forEach(k => stateK3[k] = state[k] + 0.5 * dt * (k2[k] || 0));
    const k3 = model.derivatives(stateK3, t + 0.5 * dt, params);

    const stateK4 = {};
    vars.forEach(k => stateK4[k] = state[k] + dt * (k3[k] || 0));
    const k4 = model.derivatives(stateK4, t + dt, params);

    vars.forEach(k => {
      const delta = (dt / 6) * ((k1[k] || 0) + 2 * (k2[k] || 0) + 2 * (k3[k] || 0) + (k4[k] || 0));
      state[k] += delta;
      if (!isFinite(state[k])) state[k] = state[k] > 0 ? 1e6 : -1e6;
    });

    t += dt;

    if (step % sampleInterval === 0 || step === numSteps) {
      data.push({ t: parseFloat(t.toFixed(4)), ...state });
    }
  }

  return { timeSeries: data };
}

// 3. DELAY DIFFERENTIAL EQUATION (DDE) SIMULATOR
export function simulateDDE(model, params, totalTime = 60, requestedDt = 0.05) {
  const tau = Math.max(0.01, params.tau || 1.0);
  const vars = model.variables.map(v => v.key);
  // Use fine internal time-step to preserve stability for stiff non-linear delays (e.g. Mackey-Glass)
  const dt = Math.min(0.002, tau / 20);
  const numSteps = Math.floor(totalTime / dt);
  const tauSteps = Math.max(1, Math.round(tau / dt));

  // Pre-allocate history buffer for t in [-tau, totalTime]
  const history = {};
  vars.forEach(k => {
    history[k] = new Float64Array(tauSteps + numSteps + 2);
    const histVal = params[k + '_hist'] !== undefined ? params[k + '_hist'] : (params[k + '_0'] || 1);
    for (let i = 0; i <= tauSteps; i++) {
      history[k][i] = histVal;
    }
  });

  const data = [];
  const initialPoint = { t: 0 };
  vars.forEach(k => initialPoint[k] = history[k][tauSteps]);
  data.push(initialPoint);

  const sampleInterval = Math.max(1, Math.floor(numSteps / 400));

  for (let s = 1; s <= numSteps; s++) {
    const curIdx = tauSteps + s - 1;
    const delayedIdx = curIdx - tauSteps;
    const t = s * dt;

    const curState = {};
    const delayedState = {};
    vars.forEach(k => {
      curState[k] = history[k][curIdx];
      delayedState[k] = history[k][delayedIdx];
    });

    // Modified Euler / Heun step for DDE
    const deriv1 = model.ddeDerivatives(curState, delayedState, t, params);
    
    // predictor
    const predState = {};
    vars.forEach(k => {
      predState[k] = curState[k] + dt * (deriv1[k] || 0);
      if (model.nonNegative && predState[k] < 0) predState[k] = 0;
    });

    // corrector
    const deriv2 = model.ddeDerivatives(predState, delayedState, t + dt, params);
    vars.forEach(k => {
      let nextVal = curState[k] + 0.5 * dt * ((deriv1[k] || 0) + (deriv2[k] || 0));
      if (model.nonNegative && nextVal < 0) nextVal = 0;
      history[k][curIdx + 1] = isFinite(nextVal) ? nextVal : 0;
    });

    if (s % sampleInterval === 0 || s === numSteps) {
      const pt = { t: parseFloat(t.toFixed(3)) };
      vars.forEach(k => pt[k] = history[k][curIdx + 1]);
      data.push(pt);
    }
  }

  return { timeSeries: data };
}

// 4. STOCHASTIC DIFFERENTIAL EQUATION (SDE) SIMULATOR
export function simulateSDE(model, params, totalTime = 40, dt = 0.05, numPaths = 3) {
  const vars = model.variables.map(v => v.key);
  const numSteps = Math.floor(totalTime / dt);
  const sampleInterval = Math.max(1, Math.floor(numSteps / 500));
  const sqrtDt = Math.sqrt(dt);

  const allPaths = [];

  for (let p = 0; p < numPaths; p++) {
    const data = [];
    let state = {};
    vars.forEach(k => {
      state[k] = params[k + '_0'] !== undefined ? params[k + '_0'] : 1;
    });

    data.push({ t: 0, ...state });
    let t = 0;

    for (let s = 1; s <= numSteps; s++) {
      const drift = model.drift(state, t, params);
      const diffusion = model.diffusion ? model.diffusion(state, t, params) : {};

      // Euler-Maruyama step
      if (model.isCorrelated && model.isCorrelated(params)) {
        const [z1, z2] = correlatedGaussianPair(params.rho || 0);
        vars.forEach((k, idx) => {
          const z = idx === 0 ? z1 : z2;
          const noise = (diffusion[k] || 0) * sqrtDt * z;
          state[k] = state[k] + (drift[k] || 0) * dt + noise;
          if (state[k] < 0 && model.nonNegative) state[k] = 1e-4;
        });
      } else {
        vars.forEach(k => {
          const z = randomGaussian(0, 1);
          const noise = (diffusion[k] || 0) * sqrtDt * z;
          state[k] = state[k] + (drift[k] || 0) * dt + noise;
          if (state[k] < 0 && model.nonNegative) state[k] = 1e-4;
        });
      }

      t += dt;
      if (s % sampleInterval === 0 || s === numSteps) {
        data.push({ t: parseFloat(t.toFixed(3)), ...state });
      }
    }
    allPaths.push(data);
  }

  return { timeSeries: allPaths[0], paths: allPaths };
}

// 5. SPATIAL PDE SIMULATOR (1D and 2D)
export function simulatePDE1D(model, params, totalTime = 10, dt = 0.01, nx = 40) {
  const L = params.L || 20;
  const dx = L / (nx - 1);
  const xGrid = Array.from({ length: nx }, (_, i) => i * dx);
  const frames = [];
  const numSteps = Math.floor(totalTime / dt);
  const recordInterval = Math.max(1, Math.floor(numSteps / 25)); // 25 keyframes for animation

  // Initial condition
  let u = new Float64Array(nx);
  for (let i = 0; i < nx; i++) {
    u[i] = model.initialCondition1D(xGrid[i], L, params);
  }
  let uPrev = new Float64Array(u); // for wave equation

  frames.push({ t: 0, x: xGrid, u: Array.from(u) });

  const isWave = model.pdeType === 'wave1d';
  const c = params.c || 1;
  const D = params.D || params.k || 0.475;

  for (let step = 1; step <= numSteps; step++) {
    const uNext = new Float64Array(nx);

    if (isWave) {
      // 1D Wave equation leapfrog: u_tt = c^2 u_xx
      const alpha = (c * dt / dx) ** 2;
      for (let i = 1; i < nx - 1; i++) {
        if (step === 1) {
          // first step using initial velocity = 0
          uNext[i] = u[i] + 0.5 * alpha * (u[i + 1] - 2 * u[i] + u[i - 1]);
        } else {
          uNext[i] = 2 * u[i] - uPrev[i] + alpha * (u[i + 1] - 2 * u[i] + u[i - 1]);
        }
      }
      // Boundary conditions (Dirichlet zero)
      uNext[0] = 0;
      uNext[nx - 1] = 0;
      uPrev.set(u);
      u.set(uNext);
    } else {
      // 1D Heat / Reaction-diffusion FTCS: u_t = D u_xx + f(u)
      const r = D * dt / (dx * dx);
      for (let i = 1; i < nx - 1; i++) {
        const reaction = model.reaction1D ? model.reaction1D(u[i], params) : 0;
        uNext[i] = u[i] + r * (u[i + 1] - 2 * u[i] + u[i - 1]) + reaction * dt;
      }

      // Boundary Conditions
      if (params.bcType === 'neumann') {
        uNext[0] = uNext[1];
        uNext[nx - 1] = uNext[nx - 2];
      } else {
        uNext[0] = params.u_left || 0;
        uNext[nx - 1] = params.u_right || 0;
      }
      u.set(uNext);
    }

    if (step % recordInterval === 0 || step === numSteps) {
      frames.push({ t: parseFloat((step * dt).toFixed(3)), x: xGrid, u: Array.from(u) });
    }
  }

  return { frames, xGrid, L };
}

// 2D Spatial PDE Grid Simulation (Heat, Wave, Turing Pattern, Crime Hotspots)
export function simulatePDE2D(model, params, steps = 120, gridSize = 32) {
  const N = gridSize;
  const frames = [];
  
  // Allocate 2D grid(s)
  let U = new Float64Array(N * N);
  let V = model.hasSecondSpecies ? new Float64Array(N * N) : null;
  let U_prev = model.pdeType === 'wave2d' ? new Float64Array(N * N) : null;

  // Initialize
  for (let i = 0; i < N; i++) {
    for (let j = 0; j < N; j++) {
      const idx = i * N + j;
      const x = i / (N - 1);
      const y = j / (N - 1);
      const init = model.initialCondition2D ? model.initialCondition2D(x, y, params) : { u: 0, v: 0 };
      U[idx] = init.u;
      if (V && init.v !== undefined) V[idx] = init.v;
      if (U_prev) U_prev[idx] = init.u;
    }
  }

  frames.push({
    step: 0,
    U: Array.from(U),
    V: V ? Array.from(V) : null,
    gridSize: N
  });

  const recordEvery = Math.max(1, Math.floor(steps / 20));

  for (let s = 1; s <= steps; s++) {
    const nextU = new Float64Array(N * N);
    const nextV = V ? new Float64Array(N * N) : null;

    if (model.pdeType === 'wave2d') {
      const c = params.c || 1;
      const alpha = 0.25; // stability parameter
      for (let i = 1; i < N - 1; i++) {
        for (let j = 1; j < N - 1; j++) {
          const idx = i * N + j;
          const lap = U[(i + 1) * N + j] + U[(i - 1) * N + j] + U[i * N + (j + 1)] + U[i * N + (j - 1)] - 4 * U[idx];
          if (s === 1) {
            nextU[idx] = U[idx] + 0.5 * alpha * lap;
          } else {
            nextU[idx] = 2 * U[idx] - U_prev[idx] + alpha * lap;
          }
        }
      }
      U_prev.set(U);
      U.set(nextU);
    } else if (model.stepPDE2D) {
      // Custom 2D reaction-diffusion step (e.g. Brusselator Turing patterns, Crime hotspots)
      model.stepPDE2D(U, V, nextU, nextV, N, params);
      U.set(nextU);
      if (V && nextV) V.set(nextV);
    } else {
      // 2D Heat diffusion
      const k = params.k || 0.475;
      const r = 0.2;
      for (let i = 1; i < N - 1; i++) {
        for (let j = 1; j < N - 1; j++) {
          const idx = i * N + j;
          const lap = U[(i + 1) * N + j] + U[(i - 1) * N + j] + U[i * N + (j + 1)] + U[i * N + (j - 1)] - 4 * U[idx];
          nextU[idx] = U[idx] + r * lap;
        }
      }
      U.set(nextU);
    }

    if (s % recordEvery === 0 || s === steps) {
      frames.push({
        step: s,
        U: Array.from(U),
        V: V ? Array.from(V) : null,
        gridSize: N
      });
    }
  }

  return { frames, gridSize: N };
}

// Unified Dispatcher for all model categories
export function runSimulation(model, params) {
  if (!model) return null;
  switch (model.category) {
    case 'discrete':
      return simulateDiscrete(model, params, params.steps || 100);
    case 'ode':
      return simulateODE(model, params, params.totalTime || 50, params.dt || 0.05);
    case 'dde':
      return simulateDDE(model, params, params.totalTime || 60, params.dt || 0.05);
    case 'sde':
      return simulateSDE(model, params, params.totalTime || 40, params.dt || 0.05, 3);
    case 'pde1d':
      return simulatePDE1D(model, params, params.totalTime || 10, params.dt || 0.01, 40);
    case 'pde2d':
      return simulatePDE2D(model, params, params.steps || 100, 32);
    default:
      if (model.step) {
        return simulateDiscrete(model, params, params.steps || 100);
      }
      return simulateODE(model, params, params.totalTime || 50, params.dt || 0.05);
  }
}

