# MathModel Studio | Interactive 2D & 3D Mathematical Modelling Lab

An eye-catching, colorful, and interactive mathematical modelling application built from the ground up to bring the canonical models from the textbook:
**"Mathematical Modeling: Models, Analysis and Applications"** to life.

---

## 🌟 Highlights & Capabilities

### 1. Complete Textbook Coverage (34 Models Across 5 Chapters)
- **Chapter 2: Discrete Models (Difference Equations)**
  - *Bengal Tiger Population Dynamics* (Extinction vs immigration rescue, Sunderbans)
  - *Newton's Law of Cooling* (Thermal relaxation of coffee & refrigerated soda cans)
  - *Bank Mortgage Amortization* (Compound interest, monthly debt liquidation)
  - *Drug Delivery Pharmacokinetics* (Ampicillin dosage, therapeutic window, elimination half-life)
  - *Harrod GDP Growth Model* (Capital-output ratio, boom & bust cycles)
  - *Richardson's Arms Race* (Mutual suspicion, defense expenditure, escalating tension)
  - *Lanchester's Combat Law* (Square law, attrition rates, ancient vs modern warfare)
  - *The Logistic Map* (Period doubling route to chaos, Feigenbaum $\delta \approx 4.669$)
  - *Ricker's Stock-Recruitment Model* (Fisheries management, overcompensation crashes)
  - *Cognitive Skill Acquisition* (Thurstone's learning curves, task mastery plateau)
  - *Blood Alcohol Concentration (BAC)* (Beer vs liquor intake, metabolic clearance)
  - *Bear Species Competition* (Grizzly vs Black bears, principle of competitive exclusion)
  - *Tent Map & Lyapunov Exponent* (Piecewise stretching, Bernoulli shifts, topological entropy)
  - *Chaotic Recurrent 2-Neuron Module* (Sigmoid activation, neuro-computational attractor)

- **Chapter 3: Continuous Models (Ordinary Differential Equations - ODEs)**
  - *Rumor & Gossip Propagation* (Ignorants, spreaders, stiflers, sociological saturation)
  - *Damped & Forced Mechanical Oscillator* (Hooke's law, viscous friction, resonant catastrophe)
  - *Strogatz's Romantic Dynamics* (Love affairs between cautious lovers and fickle romantics)
  - *SIRS Epidemic Multi-Wave Outbreak* (Susceptible-Infectious-Recovered, loss of immunity)
  - *Rössler Chaotic Strange Attractor* (Spiral chaos, folded band, 3D attractor)
  - *Lorenz Convective Atmospheric Attractor* (Atmospheric Rayleigh-Bénard convection, butterfly effect)
  - *Zombie Pandemic Outbreak* (Smith? model, susceptible, infected, resurrected undead)

- **Chapter 4: Spatial Models (Partial Differential Equations - PDEs)**
  - *1D Heat Conduction Bar* (Fourier diffusion, thermal equilibrium)
  - *1D Vibrating String Wave Motion* (D'Alembert wave equation, harmonic standing waves)
  - *2D Heat Diffusion Plate* (Dirichlet cold boundary, discrete 5-point Laplacian $\nabla^2$)
  - *2D Brusselator Turing Morphogenesis* (Activator-inhibitor chemical reaction producing leopard spots & zebra stripes)
  - *2D Residential Burglary Crime Hotspots* (Short et al. self-reinforcing crime clusters)

- **Chapter 5: Delay Differential Equations (DDEs)**
  - *The Shower Temperature Dilemma* (Pipe transit time lag, human over-steering oscillation)
  - *NFL Team Performance Oscillation* (Training adaptation delay, winning/losing cycles)
  - *Mackey-Glass Arterial CO₂ Breathing Model* (Pathological Cheyne-Stokes respiration limit cycles)
  - *Immunotherapy with IL-2 & Cellular Lag* (Effector cell recruitment lag, tumor elimination)

- **Chapter 6: Stochastic Differential Equations (SDEs)**
  - *Stochastic Logistic Population Model* (Environmental noise, Gaussian white noise)
  - *Heston Stochastic Volatility Model* (Mean-reverting CIR volatility, leverage correlation)
  - *Two-Species Stochastic Competition* (Stochastic coexistence vs noise-induced extinction)
  - *Cancer Stochastic Self-Remission* (Tumor-immune balance with random spontaneous regression)

---

## 🎨 2D & 3D Visualizer Features

### 3D Visualizer (Three.js WebGL)
- **3D Phase Space Attractors:** Renders continuous 3D phase orbits (Lorenz, Rössler, SIRS, Zombie) with glowing neon color gradients.
- **Particle Tracer Probe:** An illuminated 3D sphere travels along the trajectory in real-time sync with the animation playhead.
- **3D Dynamic PDE Surface:** For 2D spatial models (Heat, Waves, Brusselator Turing patterns, Crime hotspots), converts the 2D grid into a waving 3D deformed surface mesh where height $Z = U(x, y)$ and vertex colors track a high-contrast colormap.
- **Interactive Orbit Camera:** Rotate, pitch, pan, and zoom via mouse drag or touch, plus preset buttons (*Isometric, Top-Down, Front*).

### 2D Visualizer (High-DPI Retina Canvas)
- **Time-Series Chart:** Multi-variable curves with distinct neon colors, interactive hover crosshairs with live value tooltips, and animated playhead.
- **Phase Plane $(x_1, x_2)$:** 2D trajectory with direction flow and start/current state markers.
- **Cobweb Diagram:** Plots $y = f(x)$, diagonal $y = x$, and the stair-step iteration path for 1D discrete maps.
- **Spatial 2D Heatmap Grid:** High-res raster matrix with smooth colormap scale for PDEs.

---

## ⚡ Animation Transport Controls
- **Play / Pause:** Real-time numerical integration and smooth frame stepping.
- **Step Forward / Reset:** Scrub from $t = 0$ to final horizon.
- **Speed Multiplier:** $0.5\times$, $1\times$, $2\times$, $4\times$.
- **Interactive Timeline Scrubber:** Drag the scrubber anywhere to observe the exact state of the system at any time step.

---

## 📥 Multi-Format Export Engine (4 User Formats)

1. **Microsoft Word (`.doc`)**:
   Formatted Word technical report with MSO namespaces, mathematical formulation, parameters table, sample simulation data points, and analytical textbook interpretation.
2. **Publication PDF (`.pdf`)**:
   Multi-page academic report with header banner, clean typography, parameter matrices, embedded visualizer snapshot, and stability analysis.
3. **High-Res Infographic Poster (`.png`)**:
   $1200 \times 1600$ retina poster featuring cyberpunk gradient background, glowing formula cards, snapshot of active visualizer, 4 metric cards, active parameter badges, and textbook takeaways.
4. **Standalone Interactive HTML (`.html`)**:
   Self-contained single-file webpage containing embedded numerical solver, interactive parameter sliders, animated canvas, and KaTeX math. Runs anywhere completely offline without a server.

---

## 🚀 How to Run Locally

### Prerequisites
- Node.js (v18+)
- npm

### Quick Start
```bash
# Navigate to project directory
cd math-modelling-app

# Start the development server
npm run dev
```
Open [http://localhost:5173](http://localhost:5173) in your browser.

### Production Build & Preview
```bash
# Build production bundle
npm run build

# Preview production build locally
npm run preview
```
