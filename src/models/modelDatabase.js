// Comprehensive Database of All Mathematical Models from:
// "Mathematical Modeling: Models, Analysis and Applications"
// Chapters 2, 3, 4, 5, 6

export const CHAPTERS = [
  { id: 'all', label: 'All Models' },
  { id: 'ch2', label: 'Ch 2: Discrete Models (Difference Eq)' },
  { id: 'ch3', label: 'Ch 3: Continuous Models (ODEs)' },
  { id: 'ch4', label: 'Ch 4: Spatial Models (PDEs)' },
  { id: 'ch5', label: 'Ch 5: Delay Models (DDEs)' },
  { id: 'ch6', label: 'Ch 6: Stochastic Models (SDEs)' },
];

export const MODEL_DATABASE = [
  // =========================================================================
  // CHAPTER 2: DISCRETE MODELS USING DIFFERENCE EQUATIONS
  // =========================================================================
  {
    id: 'tiger_extinction',
    chapterId: 'ch2',
    category: 'discrete',
    name: 'Bengal Tiger Population Dynamics',
    tagline: 'First-order linear recurrence predicting extinction in Sunderbans vs immigration rescue',
    bookRef: 'Chapter 2, Section 2.3.1, Pages 50–51',
    variables: [
      { key: 'p', name: 'Tiger Population (p_n)', color: '#f59e0b', unit: 'tigers' }
    ],
    parameters: [
      { key: 'p_0', name: 'Initial Population (p₀)', default: 150, min: 10, max: 2000, step: 10, desc: 'Base population in year 2010' },
      { key: 'k', name: 'Decay / Growth Factor (k)', default: 0.97, min: 0.85, max: 1.15, step: 0.01, desc: 'Net survival factor per year (0.97 = -3% loss/yr)' },
      { key: 'imm', name: 'Annual Immigration / Harvest', default: 0, min: -5000, max: 5000, step: 100, desc: 'Net tigers added (+) or removed (-) per year' },
      { key: 'steps', name: 'Years to Simulate', default: 180, min: 20, max: 300, step: 10, desc: 'Time horizon' }
    ],
    presets: [
      { name: 'Sunderban 3% Decline (Extinction ~165 yrs)', params: { p_0: 150, k: 0.97, imm: 0, steps: 180 } },
      { name: 'Example 2.3.1: 2% Growth with 3000 Emigration', params: { p_0: 150000, k: 1.02, imm: -3000, steps: 25 } },
      { name: 'Conservation Rescue (Imm = +5/yr)', params: { p_0: 150, k: 0.97, imm: 5, steps: 180 } }
    ],
    equationsLatex: [
      'p_{n+1} = k p_n + I',
      'p_n = k^n p_0 + I \\frac{k^n - 1}{k - 1}'
    ],
    explainer: `
### Mathematical Formulation
The population of Royal Bengal tigers in the Sunderbans is modeled by the first-order linear difference equation:
$$p_{n+1} = k p_n + I$$
where $k = 1 - r$ is the net growth/survival rate ($r = 0.03$ yields $k = 0.97$), and $I$ is constant immigration or harvesting.

### Key Analytical Findings from the Book:
1. **Natural Decline:** With $p_0 = 150$ and $k = 0.97$, after 4 years $p_4 = (0.97)^4 \\times 150 \\approx 133$ tigers.
2. **Time to Extinction:** Solving $(0.97)^n \\times 150 < 1$ yields $n \\approx 165$ years until total extinction.
3. **Immigration Balance (Example 2.3.1):** When $k = 1.02$ and $I = -3000$ with $P_0 = 150,000$, the annual growth exactly balances the loss ($0.02 \\times 150,000 = 3000$), keeping the population perfectly constant over decades.
`,
    step: (state, n, params) => {
      const nextP = params.k * state.p + (params.imm || 0);
      return { p: Math.max(0, nextP) };
    },
    cobwebFunc: (x, params) => params.k * x + (params.imm || 0)
  },

  {
    id: 'newton_cooling_discrete',
    chapterId: 'ch2',
    category: 'discrete',
    name: "Newton's Law of Cooling (Discrete Steps)",
    tagline: 'Thermal relaxation of coffee and soda-can inside or outside refrigeration',
    bookRef: 'Chapter 2, Section 2.3.2, Pages 52–53',
    variables: [
      { key: 'temp', name: 'Temperature (°F)', color: '#06b6d4', unit: '°F' }
    ],
    parameters: [
      { key: 'temp_0', name: 'Initial Temperature (t₀)', default: 190, min: 20, max: 220, step: 1, desc: 'Starting temperature in °F' },
      { key: 'S', name: 'Ambient Temp (S)', default: 70, min: 0, max: 120, step: 1, desc: 'Surrounding room or fridge temperature' },
      { key: 'k', name: 'Cooling Constant (k)', default: 0.0833, min: 0.01, max: 0.5, step: 0.005, desc: 'Proportionality rate (1/12 for coffee)' },
      { key: 'steps', name: 'Time Intervals (minutes)', default: 60, min: 10, max: 120, step: 5, desc: 'Number of minutes' }
    ],
    presets: [
      { name: 'Coffee Cooling (190°F to 70°F)', params: { temp_0: 190, S: 70, k: 0.0833, steps: 60 } },
      { name: 'Soda-Can Warming (Example 2.3.2)', params: { temp_0: 28.3, S: 70, k: 0.4, steps: 30 } }
    ],
    equationsLatex: [
      't_{n+1} - t_n = k(S - t_n)',
      't_{n+1} = (1-k)t_n + kS',
      't_n = S + (t_0 - S)(1 - k)^n'
    ],
    explainer: `
### Model Formulation
Newton's law states that the rate of temperature change is proportional to the difference between the object temperature $t_n$ and ambient temperature $S$:
$$t_{n+1} = (1-k)t_n + kS$$

### Book Observations:
- **Coffee:** Starting at $190^\\circ$F in a $70^\\circ$F room with $k = 1/12$:
  $$t_{15} = 70 + 120(11/12)^{15} = 102.54^\\circ\\text{F}$$
  As $n \\to \\infty$, $(11/12)^n \\to 0$, so $t_n \\to 70^\\circ$F (stable equilibrium).
- **Soda Refrigerator Problem:** With readings $45^\\circ$F at $30$ min and $55^\\circ$F at $60$ min, stepping backward ($n = -2$) deduces the internal refrigerator temperature was $28.3^\\circ$F.
`,
    step: (state, n, params) => {
      const nextTemp = (1 - params.k) * state.temp + params.k * params.S;
      return { temp: nextTemp };
    },
    cobwebFunc: (x, params) => (1 - params.k) * x + params.k * params.S
  },

  {
    id: 'bank_mortgage',
    chapterId: 'ch2',
    category: 'discrete',
    name: 'Bank Savings, Amortization & Mortgages',
    tagline: 'Compound interest, yearly retirement wealth, and 300-month house loan payoff',
    bookRef: 'Chapter 2, Section 2.3.3, Pages 54–56',
    variables: [
      { key: 'balance', name: 'Balance / Debt ($)', color: '#10b981', unit: '$' }
    ],
    parameters: [
      { key: 'balance_0', name: 'Principal / Loan (P₀)', default: 189894, min: 1000, max: 1000000, step: 5000, desc: 'Initial loan or deposit' },
      { key: 'r', name: 'Rate per Period (r)', default: 0.01, min: 0.001, max: 0.15, step: 0.001, desc: 'Monthly rate (e.g. 12%/12 = 0.01)' },
      { key: 'd', name: 'Monthly Payment (d)', default: 2000, min: 100, max: 10000, step: 50, desc: 'Regular installment paid' },
      { key: 'steps', name: 'Months (Payment steps)', default: 300, min: 30, max: 360, step: 10, desc: 'Number of months' }
    ],
    presets: [
      { name: 'Example 2.3.3: $189,894 Loan Paid in 300 Mos', params: { balance_0: 189894, r: 0.01, d: 2000, steps: 300 } },
      { name: 'Retirement Growth: $10k Init, $5k/yr Deposit', params: { balance_0: 10000, r: 0.04, d: -5000, steps: 30 } },
      { name: 'Perpetual Annuity: $50k Init, $2k/yr Withdraw', params: { balance_0: 50000, r: 0.04, d: 2000, steps: 40 } }
    ],
    equationsLatex: [
      'P_{n+1} = P_n(1 + r) - d',
      'P_n = P_0(1+r)^n - d \\frac{(1+r)^n - 1}{r}',
      'P^* = \\frac{d}{r} \\quad \\text{(Unstable fixed point)}'
    ],
    explainer: `
### Mathematical Formulation
The outstanding debt or savings balance evolves via:
$$P_{n+1} = (1+r)P_n - d$$
where $r$ is the interest rate per interval, and $d$ is the repayment amount.

### Key Analysis:
- **Equilibrium Point:** $P^* = d/r$. Since $1+r > 1$, this equilibrium is strictly **unstable**!
  - If $P_0 > d/r$, debt explodes towards $+\\infty$.
  - If $P_0 < d/r$, balance decreases and reaches zero (loan is fully repaid).
- **Home Loan Budget (Example 2.3.3):**
  For annual income $\\$84,000$ and max monthly installment $d = \\$2,000$ at $12\\%$ APR ($r=0.01$), the maximum loan repaid in $300$ months is $P_0 = \\$189,894$. Adding $\\$40,000$ savings gives a max house budget of $\\$229,894$.
`,
    step: (state, n, params) => {
      const nextB = state.balance * (1 + params.r) - params.d;
      return { balance: Math.max(0, nextB) };
    },
    cobwebFunc: (x, params) => x * (1 + params.r) - params.d
  },

  {
    id: 'drug_delivery_discrete',
    chapterId: 'ch2',
    category: 'discrete',
    name: 'Pharmacokinetics & Ampicillin Repeated Dosing',
    tagline: 'Multi-dose antibiotic accumulation, metabolic decay, and peak/trough steady state',
    bookRef: 'Chapter 2, Section 2.3.4, Pages 56–57',
    variables: [
      { key: 'drug', name: 'Drug in Body (mg)', color: '#ec4899', unit: 'mg' }
    ],
    parameters: [
      { key: 'drug_0', name: 'Initial Amount (x₀)', default: 0, min: 0, max: 300, step: 10, desc: 'Initial drug in bloodstream' },
      { key: 'b', name: 'Dose Amount (b)', default: 150, min: 10, max: 500, step: 10, desc: 'Tablet dose per interval (mg)' },
      { key: 'r', name: 'Fraction Remaining (r)', default: 0.15, min: 0.01, max: 0.95, step: 0.01, desc: 'Residual drug after metabolism interval (15%)' },
      { key: 'steps', name: 'Dose Intervals', default: 20, min: 5, max: 50, step: 1, desc: 'Number of dosing periods' }
    ],
    presets: [
      { name: 'Ampicillin Ear Infection (150mg q4h, r=0.15)', params: { drug_0: 0, b: 150, r: 0.15, steps: 12 } },
      { name: 'Hourly IV Injection (0.2 unit, 80% loss)', params: { drug_0: 0.5, b: 0.2, r: 0.2, steps: 15 } }
    ],
    equationsLatex: [
      'x_{n+1} = r x_n + b',
      'x^* = \\frac{b}{1 - r} \\quad \\text{(Peak Steady State)}',
      'x_{\\text{trough}} = \\frac{b}{1 - r} - b = \\frac{b r}{1 - r}'
    ],
    explainer: `
### Biological Process
A patient takes regular doses of antibiotic (e.g. 150 mg ampicillin every 4 hours). In each period, the body clears $(1-r)$ of the drug, leaving fraction $r$.
$$x_{n+1} = r x_n + b$$

### Book Values (Example 2.3.4):
- Right after 3rd tablet: $x_3 = 150 \\frac{1 - (0.15)^3}{1 - 0.15} = 175.87$ mg.
- Peak steady state: $x^* = \\frac{150}{1 - 0.15} = 176.47$ mg.
- Trough steady state (right before next dose): $176.47 - 150 = 26.47$ mg.
- Since $|r| = 0.15 < 1$, the system is **monotonically asymptotically stable** independent of initial conditions.
`,
    step: (state, n, params) => {
      return { drug: params.r * state.drug + params.b };
    },
    cobwebFunc: (x, params) => params.r * x + params.b
  },

  {
    id: 'harrod_gdp',
    chapterId: 'ch2',
    category: 'discrete',
    name: 'Harrod Model of Macroeconomic Growth',
    tagline: 'Equilibrium GDP expansion driven by national savings and accelerated investment',
    bookRef: 'Chapter 2, Section 2.3.5, Page 58',
    variables: [
      { key: 'gdp', name: 'Gross Domestic Product (G_n)', color: '#3b82f6', unit: 'Billion $' }
    ],
    parameters: [
      { key: 'gdp_0', name: 'Initial GDP (G₀)', default: 100, min: 10, max: 1000, step: 10, desc: 'Base year national income' },
      { key: 'a', name: 'Savings Ratio (a)', default: 0.2, min: 0.05, max: 0.5, step: 0.01, desc: 'Propensity to save S_n = a G_n' },
      { key: 'b', name: 'Capital-Output Ratio (b)', default: 0.6, min: 0.25, max: 1.5, step: 0.05, desc: 'Investment accelerator I_n = b(G_n - G_{n-1})' },
      { key: 'steps', name: 'Years', default: 25, min: 5, max: 50, step: 1, desc: 'Simulation duration' }
    ],
    presets: [
      { name: 'Stable Growth (a=0.2, b=0.6 -> b/(b-a) = 1.5)', params: { gdp_0: 100, a: 0.2, b: 0.6, steps: 15 } },
      { name: 'Moderate Growth (a=0.1, b=0.8 -> 1.143/yr)', params: { gdp_0: 100, a: 0.1, b: 0.8, steps: 25 } }
    ],
    equationsLatex: [
      'S_n = a G_n, \\quad I_n = b(G_n - G_{n-1})',
      'S_n = I_n \\implies G_{n+1} = \\frac{b}{b - a} G_n',
      'G_n = G_0 \\left(\\frac{b}{b-a}\\right)^n'
    ],
    explainer: `
### Economic Mechanics
Developed by Sir Roy Harrod in the 1930s, this model analyzes dynamic equilibrium growth:
1. Savings are proportional to national income: $S_n = a G_n$.
2. Investment responds to changes in output: $I_n = b(G_n - G_{n-1})$ with $b > a$.
3. Macroeconomic equilibrium equates savings and investment ($S_n = I_n$).

### Growth Multiplier:
Since $b > a > 0$, the ratio $\\frac{b}{b-a} > 1$, establishing that GDP grows geometrically in steady state.
`,
    step: (state, n, params) => {
      const growthFactor = params.b / (params.b - params.a);
      return { gdp: state.gdp * growthFactor };
    },
    cobwebFunc: (x, params) => x * (params.b / (params.b - params.a))
  },

  {
    id: 'arms_race_discrete',
    chapterId: 'ch2',
    category: 'discrete',
    name: 'Richardson Arms Race Model (Discrete)',
    tagline: 'Mutual defense expenditures under economic restraint, mutual distrust, and treaty constant',
    bookRef: 'Chapter 2, Section 2.3.6, Pages 58–59',
    variables: [
      { key: 'arms', name: 'Total Defense Expenditure (T_n)', color: '#ef4444', unit: 'M$' }
    ],
    parameters: [
      { key: 'arms_0', name: 'Initial Budget (T₀)', default: 50, min: 0, max: 400, step: 10, desc: 'Initial military spending' },
      { key: 'g', name: 'Economic Fatigue (g)', default: 0.6, min: 0.1, max: 0.9, step: 0.05, desc: 'Restraint due to economic burden' },
      { key: 'd', name: 'Distrust Level (d)', default: 0.1, min: 0.01, max: 0.8, step: 0.05, desc: 'Distrust stimulation between nations' },
      { key: 'k', name: 'Standing Arms Constant (k)', default: 100, min: 10, max: 300, step: 10, desc: 'Irreducible spending independent of race' },
      { key: 'steps', name: 'Years', default: 25, min: 5, max: 50, step: 1, desc: 'Simulation duration' }
    ],
    presets: [
      { name: 'Stable Equilibrium (g=0.6, d=0.1, k=100 -> T*=200)', params: { arms_0: 50, g: 0.6, d: 0.1, k: 100, steps: 25 } },
      { name: 'Runaway Escalation (d > g: d=0.7, g=0.4)', params: { arms_0: 50, g: 0.4, d: 0.7, k: 50, steps: 20 } }
    ],
    equationsLatex: [
      'T_n = (1 - g + d)T_{n-1} + k',
      'T^* = \\frac{k}{g - d} \\quad (g > d)'
    ],
    explainer: `
### Dynamics of Escalation vs Restraint
Let $T_n$ be the total military expenditure of two competing nations.
- $g$ represents economic drag (fatigue/cost burden).
- $d$ represents reciprocal suspicion and threat response.
- $k$ represents baseline standing defense maintenance.

### Stability Condition:
The recurrence coefficient is $\\alpha = 1 - g + d$.
- If $g > d$, then $|1 - g + d| < 1$, leading to a **stable arms race** where spending converges to the steady state $T^* = \\frac{k}{g - d} = \\frac{100}{0.6 - 0.1} = 200$ (matches Figure 2.11).
- If $d > g$, the coefficient exceeds 1, triggering an unbounded, destabilizing arms race!
`,
    step: (state, n, params) => {
      const nextArms = (1 - params.g + params.d) * state.arms + params.k;
      return { arms: Math.max(0, nextArms) };
    },
    cobwebFunc: (x, params) => (1 - params.g + params.d) * x + params.k
  },

  {
    id: 'lanchester_discrete',
    chapterId: 'ch2',
    category: 'discrete',
    name: "Lanchester's Discrete Combat Model",
    tagline: 'Attrition battle between two armies with weapon effectiveness and reinforcements',
    bookRef: 'Chapter 2, Section 2.3.7, Page 60',
    variables: [
      { key: 'A', name: 'Team A Units (A_n)', color: '#3b82f6', unit: 'troops' },
      { key: 'B', name: 'Team B Units (B_n)', color: '#ef4444', unit: 'troops' }
    ],
    parameters: [
      { key: 'A_0', name: 'Team A Initial (A₀)', default: 75, min: 10, max: 200, step: 5, desc: 'Initial strength of Team A' },
      { key: 'B_0', name: 'Team B Initial (B₀)', default: 100, min: 10, max: 200, step: 5, desc: 'Initial strength of Team B' },
      { key: 'alpha', name: 'Effectiveness of A (α)', default: 0.3, min: 0.05, max: 1.0, step: 0.05, desc: 'Loss inflicted on B per A unit' },
      { key: 'beta', name: 'Effectiveness of B (β)', default: 0.2, min: 0.05, max: 1.0, step: 0.05, desc: 'Loss inflicted on A per B unit' },
      { key: 'r1', name: 'Reinforcements A (r₁)', default: 3.0, min: 0, max: 20, step: 1, desc: 'Reinforcements per step for A' },
      { key: 'r2', name: 'Reinforcements B (r₂)', default: 2.0, min: 0, max: 20, step: 1, desc: 'Reinforcements per step for B' },
      { key: 'steps', name: 'Battle Steps', default: 15, min: 5, max: 30, step: 1, desc: 'Time steps' }
    ],
    presets: [
      { name: 'Figure 2.12(a): Team B Wins in 10 Steps', params: { A_0: 75, B_0: 100, alpha: 0.3, beta: 0.2, r1: 3, r2: 2, steps: 12 } },
      { name: 'Figure 2.12(b): Equal Stats, Team B Wins in 5 Steps', params: { A_0: 75, B_0: 100, alpha: 0.2, beta: 0.2, r1: 3, r2: 3, steps: 8 } }
    ],
    equationsLatex: [
      'A_{n+1} = A_n - \\beta B_n + r_1',
      'B_{n+1} = B_n - \\alpha A_n + r_2',
      '\\lambda_{1,2} = 1 \\pm \\sqrt{\\alpha \\beta} \\quad \\implies \\text{Saddle Equilibrium}'
    ],
    explainer: `
### Lanchester Combat Laws
Invented by British engineer F.W. Lanchester to model World War I battles.
- $A_n$ and $B_n$ represent soldiers, tanks, or combat aircraft.
- Combat losses are proportional to enemy firepower: team $A$ takes $-\\beta B_n$ damage.

### Stability & Outcome:
The Jacobian matrix has eigenvalues:
$$\\lambda_{1,2} = 1 \\pm \\sqrt{\\alpha \\beta}$$
Since $|\\lambda_1| = 1 + \\sqrt{\\alpha \\beta} > 1$ and $|\\lambda_2| = 1 - \\sqrt{\\alpha \\beta} < 1$, the equilibrium $(r_2/\\alpha, r_1/\\beta)$ is a **saddle point**. 
Trajectories diverge away, guaranteeing that one army eventually forces the other into complete destruction!
`,
    step: (state, n, params) => {
      const nextA = Math.max(0, state.A - params.beta * state.B + params.r1);
      const nextB = Math.max(0, state.B - params.alpha * state.A + params.r2);
      return { A: nextA, B: nextB };
    }
  },

  {
    id: 'logistic_map',
    chapterId: 'ch2',
    category: 'discrete',
    name: 'Discrete Logistic Map & Chaos Route',
    tagline: 'Feigenbaum period-doubling cascade, cobweb attractors, and deterministic chaos',
    bookRef: 'Chapter 2, Section 2.4.1.1, Pages 63–64',
    variables: [
      { key: 'x', name: 'Normalized Population (x_n)', color: '#8b5cf6', unit: 'density' }
    ],
    parameters: [
      { key: 'x_0', name: 'Seed Population (x₀)', default: 0.2, min: 0.01, max: 0.99, step: 0.01, desc: 'Initial density (0 to 1)' },
      { key: 'r', name: 'Growth Rate Parameter (r)', default: 2.8, min: 0.1, max: 4.0, step: 0.01, desc: 'Bifurcation parameter r' },
      { key: 'steps', name: 'Iterations (n)', default: 80, min: 20, max: 200, step: 10, desc: 'Number of generations' }
    ],
    presets: [
      { name: 'Stable Fixed Point (r = 2.0)', params: { x_0: 0.2, r: 2.0, steps: 40 } },
      { name: 'Period-2 Cycle (r = 3.2)', params: { x_0: 0.2, r: 3.2, steps: 60 } },
      { name: 'Period-4 Cycle (r = 3.5)', params: { x_0: 0.2, r: 3.5, steps: 80 } },
      { name: 'Full Deterministic Chaos (r = 3.9)', params: { x_0: 0.2, r: 3.9, steps: 100 } }
    ],
    equationsLatex: [
      'x_{n+1} = r x_n (1 - x_n)',
      'x^* = \\frac{r - 1}{r} \\quad \\text{Stable for } 1 < r < 3',
      'f\'(x^*) = 2 - r'
    ],
    explainer: `
### Logistic Map Dynamics
The canonical model of density dependence:
$$x_{n+1} = r x_n (1 - x_n)$$

### Bifurcation Cascade:
- **$0 < r < 1$:** Extinction ($x^* = 0$ is stable).
- **$1 < r < 3$:** Monotonic and damped oscillatory convergence to carrying capacity $x^* = \\frac{r-1}{r}$.
- **$r_1 = 3.0$:** Flip / period-doubling bifurcation $\\to$ stable 2-cycle.
- **$r_2 \\approx 3.449$:** 4-cycle appears.
- **$r_\\infty \\approx 3.5699$:** Feigenbaum limit of infinite period-doubling $\\to$ onset of **deterministic chaos**!
`,
    step: (state, n, params) => {
      const nextX = params.r * state.x * (1 - state.x);
      return { x: Math.max(0, Math.min(1, nextX)) };
    },
    cobwebFunc: (x, params) => params.r * x * (1 - x)
  },

  {
    id: 'rickers_model',
    chapterId: 'ch2',
    category: 'discrete',
    name: "Ricker's Stock-Recruitment Model",
    tagline: 'Density-dependent fish and insect populations with exponential overpopulation suppression',
    bookRef: 'Chapter 2, Section 2.4.1.2, Pages 64–65',
    variables: [
      { key: 'x', name: 'Population (x_n)', color: '#10b981', unit: 'individuals' }
    ],
    parameters: [
      { key: 'x_0', name: 'Initial Stock (x₀)', default: 100, min: 10, max: 2000, step: 10, desc: 'Initial population' },
      { key: 'alpha', name: 'Maximal Growth (α)', default: 1.535, min: 0.5, max: 20.0, step: 0.1, desc: 'Intrinsic reproduction rate' },
      { key: 'beta', name: 'Inhibition Factor (β)', default: 0.000783, min: 0.0001, max: 0.01, step: 0.0001, desc: 'Overpopulation mortality coefficient' },
      { key: 'steps', name: 'Generations', default: 60, min: 20, max: 150, step: 5, desc: 'Generations' }
    ],
    presets: [
      { name: 'Figure 2.14(b): Monotonic Stable (α=1.535 < e)', params: { x_0: 100, alpha: 1.535, beta: 0.000783, steps: 30 } },
      { name: 'Figure 2.14(c): Oscillatory Stable (α=6.535, e < α < e²)', params: { x_0: 100, alpha: 6.535, beta: 0.000783, steps: 40 } },
      { name: 'Figure 2.14(d): Chaotic Regime (α=15.535 > e²)', params: { x_0: 100, alpha: 15.535, beta: 0.000783, steps: 50 } }
    ],
    equationsLatex: [
      'x_{n+1} = \\alpha x_n e^{-\\beta x_n}',
      'x^* = \\frac{\\ln(\\alpha)}{\\beta}',
      '|f\'(x^*)| = |1 - \\ln(\\alpha)| < 1 \\iff 1 < \\alpha < e^2 \\approx 7.389'
    ],
    explainer: `
### Biological Formulation
Ricker's model is used globally in fisheries management:
$$x_{n+1} = \\alpha x_n e^{-\\beta x_n}$$
where $\\alpha$ is the maximal growth rate and $\\beta$ is competitive inhibition.

### Three Dynamical Regimes Proven in Book:
1. **$1 < \\alpha < e \\approx 2.718$:** $f'(x^*) > 0$, solution converges **monotonically** to $x^* = \\ln(\\alpha)/\\beta$.
2. **$e < \\alpha < e^2 \\approx 7.389$:** $f'(x^*) < 0$, solution exhibits **stable oscillations** spiraling into $x^*$.
3. **$\\alpha > e^2$:** $f'(x^*) < -1$, fixed point destabilizes $\\to$ undergoes period doubling and **chaotic population crashes**!
`,
    step: (state, n, params) => {
      const nextX = params.alpha * state.x * Math.exp(-params.beta * state.x);
      return { x: Math.max(0, nextX) };
    },
    cobwebFunc: (x, params) => params.alpha * x * Math.exp(-params.beta * x)
  },

  {
    id: 'cognitive_learning',
    chapterId: 'ch2',
    category: 'discrete',
    name: 'Cognitive Learning & Memory Retention',
    tagline: 'Balance between knowledge decay rate and diminishing marginal curiosity returns',
    bookRef: 'Chapter 2, Section 2.4.2, Page 65',
    variables: [
      { key: 'L', name: 'Knowledge Retained (L_n)', color: '#0ea5e9', unit: 'units' }
    ],
    parameters: [
      { key: 'L_0', name: 'Initial Knowledge (L₀)', default: 1.0, min: 0.1, max: 10.0, step: 0.1, desc: 'Prior knowledge baseline' },
      { key: 'r', name: 'Forgetting Rate (r)', default: 0.3, min: 0.05, max: 0.95, step: 0.05, desc: 'Fraction of knowledge forgotten each step' },
      { key: 'k', name: 'Curiosity Proportionality (k)', default: 4.0, min: 0.5, max: 20.0, step: 0.5, desc: 'Learning influx constant' },
      { key: 'steps', name: 'Study Sessions', default: 40, min: 10, max: 100, step: 5, desc: 'Number of study cycles' }
    ],
    presets: [
      { name: 'Rapid Mastery (r=0.3, k=4 -> L*=3.65)', params: { L_0: 1.0, r: 0.3, k: 4.0, steps: 35 } },
      { name: 'High Retention / Slow Forgetting (r=0.1, k=5)', params: { L_0: 0.5, r: 0.1, k: 5.0, steps: 40 } }
    ],
    equationsLatex: [
      'L_{n+1} = L_n - r L_n + \\frac{k}{L_n}',
      'L^* = \\sqrt{\\frac{k}{r}}',
      '|f\'(L^*)| = |1 - 2r| < 1 \\iff 0 < r < 1'
    ],
    explainer: `
### Learning Theory Formulation
When learning a subject, current knowledge $L_n$ is subject to:
1. Forgetting fraction $r L_n$ ($0 \\le r < 1$).
2. New learning rate inversely proportional to existing mastery $\\propto k/L_n$.
$$L_{n+1} = (1-r)L_n + \\frac{k}{L_n}$$

### Steady State & Stability:
Setting $L_{n+1} = L_n = L^*$ yields:
$$L^* = \\sqrt{\\frac{k}{r}}$$
Derivative at equilibrium is $f'(L^*) = 1 - 2r$. Therefore:
- The cognitive mastery level is **unconditionally stable** for all normal forgetting rates $0 < r < 1$!
`,
    step: (state, n, params) => {
      const nextL = (1 - params.r) * state.L + params.k / Math.max(0.01, state.L);
      return { L: Math.max(0.01, nextL) };
    },
    cobwebFunc: (x, params) => (1 - params.r) * x + params.k / Math.max(0.01, x)
  },

  {
    id: 'alcohol_bac',
    chapterId: 'ch2',
    category: 'discrete',
    name: 'Alcohol Metabolism & Blood Alcohol Content (BAC)',
    tagline: 'Non-linear hepatic enzyme and renal filtration saturation with hourly alcoholic intake',
    bookRef: 'Chapter 2, Section 2.4.3, Pages 66–68',
    variables: [
      { key: 'a', name: 'Alcohol in Body (a_n)', color: '#f43f5e', unit: 'grams' }
    ],
    parameters: [
      { key: 'a_0', name: 'Initial Alcohol (a₀)', default: 5, min: 0, max: 50, step: 1, desc: 'Initial BAC mass in grams' },
      { key: 'A', name: 'Hourly Drink Intake (A)', default: 8, min: 0, max: 25, step: 0.5, desc: 'Grams of ethanol consumed per hour' },
      { key: 'beta', name: 'Max Filtration (β)', default: 10, min: 2, max: 20, step: 1, desc: 'Enzyme capacity parameter (10 for male)' },
      { key: 'gamma', name: 'Half-saturation (γ)', default: 4, min: 1, max: 10, step: 0.5, desc: 'Affinity constant' },
      { key: 'steps', name: 'Hours', default: 35, min: 10, max: 100, step: 5, desc: 'Time horizon in hours' }
    ],
    presets: [
      { name: 'Stable Moderate Social Drinking (A = 8 g/h)', params: { a_0: 5, A: 8, beta: 10, gamma: 4, steps: 35 } },
      { name: 'Figure 2.15(b) A: Stable Fixed Point (A = 5 g/h)', params: { a_0: 10, A: 5, beta: 10, gamma: 4, steps: 30 } },
      { name: 'Figure 2.15(b) B: Toxic Binge / Overload (A = 19.5 g/h)', params: { a_0: 10, A: 19.5, beta: 10, gamma: 4, steps: 40 } }
    ],
    equationsLatex: [
      'a_n = a_{n-1} - \\frac{\\beta}{\\gamma + a_{n-1}}a_{n-1} + A',
      'a^* = \\frac{\\gamma A}{\\beta - A} = \\frac{4A}{10 - A} \\quad (A < 10)',
      '\\text{Stable Domain: } 10 - 4\\sqrt{5} < A < 10 + 4\\sqrt{5} \\implies 1.06 < A < 18.94'
    ],
    explainer: `
### Physiology of Alcohol Clearance
Standard linear models assume fixed $15\\%$ elimination, but liver alcohol dehydrogenase and kidney filtration saturate at high doses. The rational Michaelis-Menten rate function gives:
$$r(a) = \\frac{\\beta}{\\gamma + a_{n-1}} = \\frac{10}{4 + a_{n-1}}$$

### Stability Analysis:
- Equilibrium: $a^* = \\frac{4A}{10 - A}$.
- The system is asymptotically stable if:
  $$|f'(a^*)| < 1 \\iff 1.06 < A < 18.94 \\text{ g/h}$$
- Above critical threshold, liver enzymes saturate, leading to lethal exponential accumulation of ethanol in blood.
`,
    step: (state, n, params) => {
      const denom = params.gamma + state.a;
      const rate = denom > 0.001 ? params.beta / denom : 0;
      const nextA = state.a - rate * state.a + params.A;
      return { a: Math.max(0, nextA) };
    },
    cobwebFunc: (x, params) => x - (params.beta / (params.gamma + x)) * x + params.A
  },

  {
    id: 'bear_competition',
    chapterId: 'ch2',
    category: 'discrete',
    name: 'Black Bears vs Grizzly Bears Competition',
    tagline: 'Two-species inter-specific competition, territorial fighting, and hunting mitigation',
    bookRef: 'Chapter 2, Section 2.4.4, Pages 68–71',
    variables: [
      { key: 'B', name: 'Black Bears (B_n)', color: '#1e293b', unit: 'bears' },
      { key: 'G', name: 'Grizzly Bears (G_n)', color: '#d97706', unit: 'bears' }
    ],
    parameters: [
      { key: 'B_0', name: 'Initial Black Bears (B₀)', default: 200, min: 20, max: 1000, step: 20, desc: 'Initial black bear count' },
      { key: 'G_0', name: 'Initial Grizzlies (G₀)', default: 200, min: 20, max: 1000, step: 20, desc: 'Initial grizzly bear count' },
      { key: 'alpha1', name: 'Black Growth (α₁)', default: 1.9, min: 0.1, max: 3.0, step: 0.1, desc: 'Intrinsic birth rate of black bears' },
      { key: 'alpha2', name: 'Grizzly Growth (α₂)', default: 1.1, min: 0.1, max: 3.0, step: 0.1, desc: 'Intrinsic birth rate of grizzly bears' },
      { key: 'beta1', name: 'Interspecific Comp A (β₁)', default: 0.0003, min: 0.0001, max: 0.005, step: 0.0001, desc: 'Competition loss on black bears' },
      { key: 'beta2', name: 'Interspecific Comp B (β₂)', default: 0.0001, min: 0.00005, max: 0.002, step: 0.00005, desc: 'Competition loss on grizzlies' },
      { key: 'gamma1', name: 'Intraspecific Black (γ₁)', default: 0.003, min: 0.0001, max: 0.01, step: 0.0002, desc: 'Self-competition within black bears' },
      { key: 'gamma2', name: 'Intraspecific Grizzly (γ₂)', default: 0.001, min: 0.0001, max: 0.01, step: 0.0002, desc: 'Self-competition within grizzlies' },
      { key: 'huntB', name: 'Annual Black Harvest', default: 0, min: 0, max: 300, step: 10, desc: 'Annual hunting quota' },
      { key: 'huntG', name: 'Annual Grizzly Harvest', default: 0, min: 0, max: 300, step: 10, desc: 'Annual hunting quota' },
      { key: 'steps', name: 'Years', default: 30, min: 10, max: 60, step: 2, desc: 'Generations' }
    ],
    presets: [
      { name: 'Figure 2.16(a): Coexistence of Both Bears', params: { B_0: 200, G_0: 200, alpha1: 1.9, alpha2: 1.1, beta1: 0.0003, beta2: 0.0001, gamma1: 0.003, gamma2: 0.001, huntB: 0, huntG: 0, steps: 30 } },
      { name: 'Figure 2.16(b): Black Bear Extinction (β₁ = 0.0025)', params: { B_0: 200, G_0: 200, alpha1: 1.9, alpha2: 1.1, beta1: 0.0025, beta2: 0.0001, gamma1: 0.003, gamma2: 0.001, huntB: 0, huntG: 0, steps: 25 } },
      { name: 'Figure 2.16(d): Coexistence with Controlled Hunting', params: { B_0: 200, G_0: 200, alpha1: 1.9, alpha2: 1.1, beta1: 0.0003, beta2: 0.0001, gamma1: 0.003, gamma2: 0.001, huntB: 100, huntG: 150, steps: 30 } }
    ],
    equationsLatex: [
      'B_{n+1} = B_n + \\alpha_1 B_n - \\beta_1 B_n G_n - \\gamma_1 B_n^2 - H_B',
      'G_{n+1} = G_n + \\alpha_2 G_n - \\beta_2 B_n G_n - \\gamma_2 G_n^2 - H_G',
      '(B^*, G^*) = \\left(\\frac{\\alpha_1 \\gamma_2 - \\alpha_2 \\beta_1}{\\gamma_1 \\gamma_2 - \\beta_1 \\beta_2}, \\frac{\\alpha_2 \\gamma_1 - \\alpha_1 \\beta_2}{\\gamma_1 \\gamma_2 - \\beta_1 \\beta_2}\\right)'
    ],
    explainer: `
### Ecological Competition Dynamics
Black bears and grizzly bears compete for salmon, berries, and territory in a forest ecosystem.
- $\\alpha_1, \\alpha_2$ are natural reproduction rates.
- $\\beta_1, \\beta_2$ are inter-specific kill/attrition rates.
- $\\gamma_1, \\gamma_2$ are intra-specific self-limitation factors (carrying capacities).

### Regimes Tested in Textbook:
- **Baseline Coexistence:** With balanced parameters, black bears settle near 480 and grizzlies near 1000.
- **Competitive Exclusion:** Raising $\\beta_1 = 0.0025$ causes complete extinction of black bears within 5 years!
- **Hunting Intervention:** Hunting 100 black and 150 grizzly bears shifts equilibria to lower sustainable levels.
`,
    step: (state, n, params) => {
      const nextB = state.B + params.alpha1 * state.B - params.beta1 * state.B * state.G - params.gamma1 * (state.B ** 2) - (params.huntB || 0);
      const nextG = state.G + params.alpha2 * state.G - params.beta2 * state.B * state.G - params.gamma2 * (state.G ** 2) - (params.huntG || 0);
      return { B: Math.max(0, nextB), G: Math.max(0, nextG) };
    }
  },

  {
    id: 'tent_map',
    chapterId: 'ch2',
    category: 'discrete',
    name: 'Tent Map, Lyapunov Exponent & Devaney Chaos',
    tagline: 'Piecewise linear map proving Li-Yorke Period 3 implies chaos and positive Lyapunov exponent',
    bookRef: 'Chapter 2, Section 2.6.2, Pages 82–83',
    variables: [
      { key: 'x', name: 'State (x_n)', color: '#ec4899', unit: 'value' }
    ],
    parameters: [
      { key: 'x_0', name: 'Initial Seed (x₀)', default: 0.23, min: 0.01, max: 0.99, step: 0.01, desc: 'Starting value on [0, 1]' },
      { key: 'r', name: 'Slope Parameter (r)', default: 0.95, min: 0.1, max: 1.0, step: 0.01, desc: 'Height/slope parameter r' },
      { key: 'steps', name: 'Iterates', default: 80, min: 20, max: 200, step: 10, desc: 'Number of steps' }
    ],
    presets: [
      { name: 'Chaotic Regime (r = 0.95, λ = ln(2r) > 0)', params: { x_0: 0.23, r: 0.95, steps: 80 } },
      { name: 'Non-Chaotic Decay (r = 0.45, λ < 0)', params: { x_0: 0.23, r: 0.45, steps: 40 } },
      { name: '3-Cycle Orbit {1/7, 2/7, 4/7} (r = 1.0)', params: { x_0: 0.142857, r: 1.0, steps: 30 } }
    ],
    equationsLatex: [
      'f(x) = \\begin{cases} 2rx & 0 \\le x \\le 1/2 \\\\ 2r(1-x) & 1/2 < x \\le 1 \\end{cases}',
      '\\lambda = \\ln(2r) \\quad (\\lambda > 0 \\iff r > 0.5)',
      '\\{1/7, 2/7, 4/7\\} \\to \\text{Period 3 Orbit}'
    ],
    explainer: `
### Theoretical Rigor of Chaos
The Tent Map illustrates fundamental chaos theory:
$$f(x) = \\begin{cases} 2rx & x \\in [0, 0.5] \\\\ 2r(1-x) & x \\in (0.5, 1] \\end{cases}$$

### Key Findings from Book:
1. **Lyapunov Exponent:** Since $|f'(x)| = 2r$ almost everywhere, the average growth of perturbations is:
   $$\\lambda = \\lim_{n\\to\\infty}\\frac{1}{n}\\sum_{i=0}^{n-1}\\ln|f'(x_i)| = \\ln(2r)$$
   - For $r < 0.5$: $\\lambda < 0$ (non-chaotic convergence to $0$).
   - For $0.5 < r \\le 1$: $\\lambda > 0$ (exponential sensitive dependence on initial conditions = **Chaos**).
2. **Li-Yorke Theorem:** At $r = 1$, the points $1/7 \\to 2/7 \\to 4/7 \\to 1/7$ form an exact period-3 cycle, rigorously proving topological chaos!
`,
    step: (state, n, params) => {
      const x = state.x;
      const nextX = x <= 0.5 ? 2 * params.r * x : 2 * params.r * (1 - x);
      return { x: Math.max(0, Math.min(1, nextX)) };
    },
    cobwebFunc: (x, params) => (x <= 0.5 ? 2 * params.r * x : 2 * params.r * (1 - x))
  },

  {
    id: 'recurrent_neural_module',
    chapterId: 'ch2',
    category: 'discrete',
    name: 'Recurrent Two-Neuron Module',
    tagline: 'Excitatory and self-inhibitory neural pair exhibiting a strange chaotic attractor',
    bookRef: 'Chapter 2, Problem 2.7.15, Page 96',
    variables: [
      { key: 'x', name: 'Excitatory Neuron (x_n)', color: '#3b82f6', unit: 'mV' },
      { key: 'y', name: 'Inhibitory Neuron (y_n)', color: '#ef4444', unit: 'mV' }
    ],
    parameters: [
      { key: 'x_0', name: 'Initial x₀', default: 5.0, min: -10, max: 10, step: 0.5, desc: 'Initial excitation state' },
      { key: 'y_0', name: 'Initial y₀', default: 5.0, min: -10, max: 10, step: 0.5, desc: 'Initial inhibition state' },
      { key: 'theta1', name: 'Bias 1 (θ₁)', default: -2.0, min: -5, max: 5, step: 0.5, desc: 'Neuron 1 threshold bias' },
      { key: 'theta2', name: 'Bias 2 (θ₂)', default: 3.0, min: -5, max: 5, step: 0.5, desc: 'Neuron 2 threshold bias' },
      { key: 'w11', name: 'Weight w₁₁', default: -20.0, min: -30, max: 10, step: 1, desc: 'Self-feedback connection' },
      { key: 'w12', name: 'Weight w₁₂', default: 6.0, min: -10, max: 15, step: 0.5, desc: 'Cross synaptic weight' },
      { key: 'w21', name: 'Weight w₂₁', default: -6.0, min: -15, max: 10, step: 0.5, desc: 'Cross synaptic weight' },
      { key: 'steps', name: 'Time Steps (n)', default: 60, min: 20, max: 150, step: 5, desc: 'Iterations' }
    ],
    presets: [
      { name: 'Book Problem 2.7.15: Chaotic Attractor (Λ₁ = 0.22)', params: { x_0: 5, y_0: 5, theta1: -2, theta2: 3, w11: -20, w12: 6, w21: -6, steps: 60 } },
      { name: 'Resting State (w₁₁ = -5, w₁₂ = 2)', params: { x_0: 1, y_0: 1, theta1: -1, theta2: 1, w11: -5, w12: 2, w21: -2, steps: 40 } }
    ],
    equationsLatex: [
      'x_{n+1} = \\theta_1 + \\frac{w_{11}}{1 + e^{-x_n}} + \\frac{w_{12}}{1 + e^{-y_n}}',
      'y_{n+1} = \\theta_2 + \\frac{w_{21}}{1 + e^{-x_n}}',
      '\\text{Eigenvalues: } \\lambda_1 = -3.15, \\lambda_2 = -0.25 \\implies \\text{Saddle/Chaos}'
    ],
    explainer: `
### Artificial Neural Network Dynamics
Models the firing activities of two recurrent interconnected cortical neurons:
- Sigmoidal activation function $\\sigma(u) = \\frac{1}{1 + e^{-u}}$.
- Neuron $x$ receives inhibitory self-connection $w_{11} = -20$ and excitatory coupling $w_{12} = +6$.
- Neuron $y$ receives inhibitory input $w_{21} = -6$ from neuron $x$.

### Chaos Verification:
The textbook computes the Lyapunov exponents as $\\Lambda_1 = 0.22$ and $\\Lambda_2 = -3.3$. The positive exponent $\\Lambda_1 > 0$ rigorously confirms that this two-neuron recurrent circuit produces a **deterministic chaotic attractor**!
`,
    step: (state, n, params) => {
      const sigX = 1 / (1 + Math.exp(-state.x));
      const sigY = 1 / (1 + Math.exp(-state.y));
      const nextX = params.theta1 + params.w11 * sigX + params.w12 * sigY;
      const nextY = params.theta2 + params.w21 * sigX;
      return { x: nextX, y: nextY };
    }
  },

  // =========================================================================
  // CHAPTER 3: CONTINUOUS MODELS USING ORDINARY DIFFERENTIAL EQUATIONS
  // =========================================================================
  {
    id: 'rumor_propagation',
    chapterId: 'ch3',
    category: 'ode',
    name: 'Rumor & Information Spreading (COVID-19 Rumor)',
    tagline: 'Logistic S-curve epidemic of workplace misinformation in a 2000-person enterprise',
    bookRef: 'Chapter 3, Section 3.1, Pages 123–124',
    variables: [
      { key: 'x', name: 'Heard Rumor (x(t))', color: '#f59e0b', unit: 'employees' }
    ],
    parameters: [
      { key: 'x_0', name: 'Initial Spreaders (x₀)', default: 40, min: 1, max: 200, step: 5, desc: 'Attended the initial Monday meeting' },
      { key: 'N', name: 'Company Size (N)', default: 2000, min: 200, max: 5000, step: 100, desc: 'Total workforce' },
      { key: 'k', name: 'Contact Rate (k)', default: 0.000423, min: 0.0001, max: 0.002, step: 0.00005, desc: 'Pairwise meeting spread coefficient' },
      { key: 't_max', name: 'Days', default: 12, min: 5, max: 30, step: 1, desc: 'Simulation duration (days)' }
    ],
    presets: [
      { name: 'Book Scenario: 40 -> 200 in 2 Days (k=0.000423)', params: { x_0: 40, N: 2000, k: 0.000423, t_max: 12 } },
      { name: 'Fast Virality (k = 0.001)', params: { x_0: 20, N: 2000, k: 0.001, t_max: 8 } }
    ],
    equationsLatex: [
      '\\frac{dx}{dt} = k x (N - x)',
      'x(t) = \\frac{N e^{Nkt}}{C + e^{Nkt}} = \\frac{2000}{49 e^{-\\frac{t}{2}\\ln(49/9)} + 1}',
      't_{1000} = \\frac{2\\ln 49}{\\ln(49/9)} \\approx 4.6 \\text{ days}'
    ],
    explainer: `
### Formulation of Rumor Transmission
The rate of rumor spread is proportional to the product of people who have heard the rumor ($x$) and those who have not ($N - x$):
$$\\frac{dx}{dt} = k x(N - x)$$

### Exact Book Calculations:
- Monday 9:30 AM ($t=0$): $x(0) = 40$ employees.
- Wednesday ($t=2$): $x(2) = 200$ employees $\\implies k = \\frac{1}{4000}\\ln(49/9) \\approx 0.000423$.
- Halfway threshold ($x=1000$ employees): reached at $t = 4.6$ days (Friday 11:54 PM).
- Long term ($t \\to \\infty$): $x(t) \\to N = 2000$ (entire company hears the rumor).
`,
    derivatives: (state, t, params) => {
      const dxdt = params.k * state.x * (params.N - state.x);
      return { x: dxdt };
    }
  },

  {
    id: 'mechanical_oscillator',
    chapterId: 'ch3',
    category: 'ode',
    name: 'Damped & Forced Harmonic Oscillations',
    tagline: 'Resonance catastrophe, structural vibration, and marching soldiers bridge collapse',
    bookRef: 'Chapter 3, Section 3.5.5.3, Pages 146–148',
    variables: [
      { key: 'x', name: 'Displacement (x)', color: '#3b82f6', unit: 'm' },
      { key: 'v', name: 'Velocity (v = dx/dt)', color: '#10b981', unit: 'm/s' }
    ],
    parameters: [
      { key: 'x_0', name: 'Initial Displacement', default: 2.0, min: -10, max: 10, step: 0.5, desc: 'Initial position' },
      { key: 'v_0', name: 'Initial Velocity', default: 0.0, min: -10, max: 10, step: 0.5, desc: 'Initial speed' },
      { key: 'k', name: 'Damping Coefficient (k)', default: 0.1, min: 0.0, max: 1.0, step: 0.02, desc: 'Friction / resistance dissipation' },
      { key: 'mu', name: 'Natural Frequency (μ)', default: 2.0, min: 0.5, max: 5.0, step: 0.1, desc: 'System natural frequency' },
      { key: 'F', name: 'Forcing Amplitude (F)', default: 4.0, min: 0.0, max: 10.0, step: 0.5, desc: 'Driving force intensity' },
      { key: 'b', name: 'Forcing Frequency (b)', default: 0.1, min: 0.1, max: 5.0, step: 0.1, desc: 'Frequency of external drive' },
      { key: 't_max', name: 'Duration (s)', default: 100, min: 20, max: 250, step: 10, desc: 'Time horizon' }
    ],
    presets: [
      { name: 'Figure 3.13(a): Non-Resonant (k=0.1, b=0.1, μ=2.0)', params: { x_0: 2, v_0: 0, k: 0.1, mu: 2.0, F: 4.0, b: 0.1, t_max: 100 } },
      { name: 'Figure 3.13(b): Resonant Explosion (b = μ = 0.1)', params: { x_0: 0, v_0: 0, k: 0.1, mu: 0.1, F: 4.0, b: 0.1, t_max: 150 } },
      { name: 'Dangerous Bridge Resonance (b = μ = 1.5, k=0.03)', params: { x_0: 0.5, v_0: 0, k: 0.03, mu: 1.5, F: 3.0, b: 1.5, t_max: 120 } }
    ],
    equationsLatex: [
      '\\frac{d^2x}{dt^2} + 2k \\frac{dx}{dt} + \\mu^2 x = F \\cos(bt)',
      'x(t) = A e^{-kt} \\cos(\\sqrt{\\mu^2 - k^2}t + \\epsilon_1) + B \\cos(bt - \\epsilon_2)',
      'B_{\\text{res}} = \\frac{F}{2kb} \\quad \\text{when } b = \\mu'
    ],
    explainer: `
### Mechanical Oscillator Physics
Governed by Newton's second law with damping and periodic driving:
$$\\frac{d^2x}{dt^2} + 2k\\frac{dx}{dt} + \\mu^2 x = F\\cos(bt)$$

### Two Superimposed Components:
1. **Transient Free Oscillation:** $A e^{-kt}\\cos(\\omega_d t + \\epsilon_1)$ dampens out to zero as $t \\to \\infty$ due to $e^{-kt}$.
2. **Persistent Forced Oscillation:** $B\\cos(bt - \\epsilon_2)$ with steady amplitude $B = \\frac{F}{\\sqrt{(\\mu^2 - b^2)^2 + 4k^2b^2}}$.

### Resonance Catastrophe (Why Soldiers Break Step):
When the forcing frequency matches natural resonance ($b = \\mu$), the amplitude explodes to $B = \\frac{F}{2kb}$. When damping $k$ is small, vibration reaches colossal levels capable of fracturing bridges!
`,
    derivatives: (state, t, params) => {
      const dxdt = state.v;
      const dvdt = -2 * params.k * state.v - (params.mu ** 2) * state.x + params.F * Math.cos(params.b * t);
      return { x: dxdt, v: dvdt };
    }
  },

  {
    id: 'love_affair_strogatz',
    chapterId: 'ch3',
    category: 'ode',
    name: 'Mathematical Model of Love Affairs (Majnun & Layla)',
    tagline: 'Romantic styles between two lovers: eager beaver, hermit, fickle lover, and fire-ice saddle',
    bookRef: 'Chapter 3, Section 3.5.10, Pages 163–166',
    variables: [
      { key: 'M', name: "Majnun's Love (M(t))", color: '#ec4899', unit: 'love units' },
      { key: 'L', name: "Layla's Love (L(t))", color: '#8b5cf6', unit: 'love units' }
    ],
    parameters: [
      { key: 'M_0', name: 'Initial Love Majnun', default: 1.0, min: -10, max: 10, step: 0.5, desc: "Starting affection of Majnun" },
      { key: 'L_0', name: 'Initial Love Layla', default: 0.0, min: -10, max: 10, step: 0.5, desc: "Starting affection of Layla" },
      { key: 'a', name: "Majnun Self-Response (a)", default: 0.0, min: -5, max: 5, step: 0.5, desc: "Majnun encouraged by own feelings" },
      { key: 'b', name: "Majnun Response to Layla (b)", default: 3.0, min: -5, max: 5, step: 0.5, desc: "Majnun encouraged by Layla's feelings" },
      { key: 'c', name: "Layla Response to Majnun (c)", default: -2.0, min: -5, max: 5, step: 0.5, desc: "Layla's response to Majnun's love" },
      { key: 'd', name: "Layla Self-Response (d)", default: 0.0, min: -5, max: 5, step: 0.5, desc: "Layla's response to own feelings" },
      { key: 'f', name: "Appeal of Layla to Majnun (f)", default: 0.0, min: -10, max: 10, step: 1, desc: "Constant external appeal" },
      { key: 'g', name: "Appeal of Majnun to Layla (g)", default: 0.0, min: -10, max: 10, step: 1, desc: "Constant external appeal" },
      { key: 't_max', name: 'Time Units', default: 15, min: 5, max: 50, step: 1, desc: 'Relationship timeline' }
    ],
    presets: [
      { name: 'Case III: Fickle Lover Ellipse (a=0, b=3, c=-2, d=0)', params: { M_0: 1, L_0: 0, a: 0, b: 3, c: -2, d: 0, f: 0, g: 0, t_max: 10 } },
      { name: 'Case I: Mutual Exponential Love (a=0, b=3, c=2, d=0)', params: { M_0: 1, L_0: 1, a: 0, b: 3, c: 2, d: 0, f: 0, g: 0, t_max: 6 } },
      { name: 'Case II: Cautious Lovers Reaching Plateau', params: { M_0: 0, L_0: 0, a: -2, b: 1, c: 1, d: -1, f: 2, g: 1, t_max: 20 } },
      { name: 'Case IV: Fire and Ice Saddle (a=3, b=2, c=-2, d=-3)', params: { M_0: 2, L_0: 1, a: 3, b: 2, c: -2, d: -3, f: 0, g: 0, t_max: 5 } },
      { name: 'Case V: Endless Cycle of Love / Center (b=5, c=-5)', params: { M_0: 5, L_0: 0, a: 3, b: 5, c: -5, d: -3, f: 0, g: 0, t_max: 20 } }
    ],
    equationsLatex: [
      '\\frac{dM}{dt} = aM + bL + f, \\quad \\frac{dL}{dt} = cM + dL + g',
      '\\lambda_{1,2} = \\frac{(a+d) \\pm \\sqrt{(a-d)^2 + 4bc}}{2}',
      'M^2(t) + \\frac{3}{2}L^2(t) = 1 \\quad \\text{(Fickle Lover Ellipse)}'
    ],
    explainer: `
### Romantic Psychology Formulation
Introduced by Steven Strogatz and extended by Rinaldi:
$$\\frac{dM}{dt} = aM + bL + f, \\quad \\frac{dL}{dt} = cM + dL + g$$

### The Five Classic Personalities:
- **Case III (The Fickle Lover):** $a=0, b=3, c=-2, d=0$. Majnun loves Layla when she loves him; Layla retreats when Majnun approaches, but pursues when he backs away. The phase portrait forms an ellipse:
  $$M^2 + 1.5 L^2 = 1$$
  Both lovers spend $25\\%$ in mutual love, $25\\%$ in mutual hate, and $50\\%$ in unrequited longing!
- **Case II (Cautious Lovers):** Negative self-forgetting ($a=-2, d=-1$) with positive appeal ($f=2, g=1$) yields an asymptotically stable focus at $(M^*, L^*) = (3, 4)$.
- **Case IV (Fire and Ice):** $a=3, b=2, c=-2, d=-3 \\implies \\lambda = \\pm \\sqrt{5}$ (saddle point), creating turbulent emotional extremes.
`,
    derivatives: (state, t, params) => {
      const dMdt = params.a * state.M + params.b * state.L + params.f;
      const dLdt = params.c * state.M + params.d * state.L + params.g;
      return { M: dMdt, L: dLdt };
    }
  },

  {
    id: 'epidemic_sirs',
    chapterId: 'ch3',
    category: 'ode',
    name: 'Epidemic Dynamics Suite (SI, SIS, SIR & SIRS COVID-19)',
    tagline: 'Kermack-McKendrick herd immunity threshold, transmission rate, and waning immunity oscillations',
    bookRef: 'Chapter 3, Section 3.5.8, Pages 152–158',
    variables: [
      { key: 'S', name: 'Susceptible (S)', color: '#3b82f6', unit: 'people' },
      { key: 'I', name: 'Infected (I)', color: '#ef4444', unit: 'people' },
      { key: 'R', name: 'Recovered (R)', color: '#10b981', unit: 'people' }
    ],
    parameters: [
      { key: 'S_0', name: 'Initial Susceptible (S₀)', default: 2000, min: 100, max: 20000, step: 100, desc: 'Vulnerable population' },
      { key: 'I_0', name: 'Initial Infected (I₀)', default: 1, min: 1, max: 100, step: 1, desc: 'Initial index patients' },
      { key: 'R_0', name: 'Initial Recovered (R₀)', default: 0, min: 0, max: 5000, step: 50, desc: 'Immune individuals' },
      { key: 'beta', name: 'Transmission Rate (β)', default: 0.001, min: 0.00001, max: 0.01, step: 0.00005, desc: 'Contact transmission rate' },
      { key: 'alpha', name: 'Recovery Rate (α)', default: 0.4, min: 0.01, max: 1.0, step: 0.02, desc: 'Rate of removal / recovery' },
      { key: 'gamma', name: 'Loss of Immunity (γ)', default: 0.01, min: 0.0, max: 0.1, step: 0.002, desc: 'Waning immunity rate (0 for permanent SIR)' },
      { key: 't_max', name: 'Time Horizon (Days)', default: 100, min: 20, max: 300, step: 10, desc: 'Outbreak duration' }
    ],
    presets: [
      { name: 'Figure 3.16(a): Classic SIR Model (γ = 0)', params: { S_0: 2000, I_0: 1, R_0: 0, beta: 0.001, alpha: 0.4, gamma: 0.0, t_max: 25 } },
      { name: 'Figure 3.16(b): SIRS Endemic Oscillations (γ = 0.01)', params: { S_0: 2000, I_0: 1, R_0: 0, beta: 0.001, alpha: 0.4, gamma: 0.01, t_max: 100 } },
      { name: 'Figure 3.17: COVID-19 Multi-Wave Model (N=15000)', params: { S_0: 15000, I_0: 1, R_0: 0, beta: 0.00002856, alpha: 0.1982, gamma: 0.001, t_max: 250 } }
    ],
    equationsLatex: [
      '\\frac{dS}{dt} = -\\beta S I + \\gamma R',
      '\\frac{dI}{dt} = \\beta S I - \\alpha I',
      '\\frac{dR}{dt} = \\alpha I - \\gamma R',
      'R_0 = \\frac{\\beta S_0}{\\alpha} > 1 \\implies \\text{Epidemic outbreak}'
    ],
    explainer: `
### Compartmental Epidemiology
The core foundation of modern epidemic modeling (Kermack & McKendrick):
- **Transmission:** $\\beta S I$ transfers people from $S \\to I$.
- **Recovery:** $\\alpha I$ transfers patients from $I \\to R$.
- **Waning Immunity (SIRS):** $\\gamma R$ transfers recovered patients back to $S$.

### Critical Thresholds from Book:
1. **Epidemic Threshold:** The infection spreads if and only if:
   $$S(0) > S^\\dagger = \\frac{\\alpha}{\\beta}$$
2. **COVID-19 Multi-Wave Application:**
   With $\\beta = 2.856 \\times 10^{-5}, \\alpha = 0.1982, \\gamma = 0.001$, the population exhibits repeated wave surges ("ups and downs" as shown in Figure 3.17) before settling at a persistent endemic equilibrium.
`,
    derivatives: (state, t, params) => {
      const infection = params.beta * state.S * state.I;
      const recovery = params.alpha * state.I;
      const waning = (params.gamma || 0) * state.R;

      const dS = -infection + waning;
      const dI = infection - recovery;
      const dR = recovery - waning;
      return { S: dS, I: dI, R: dR };
    }
  },

  {
    id: 'rossler_attractor',
    chapterId: 'ch3',
    category: 'ode',
    name: 'Rössler System: Continuous 3D Chaos',
    tagline: 'Minimal continuous-time chaotic attractor with period-doubling route to strange attractor',
    bookRef: 'Chapter 3, Section 3.8.2, Pages 187–190',
    variables: [
      { key: 'x', name: 'x(t)', color: '#38bdf8', unit: 'state' },
      { key: 'y', name: 'y(t)', color: '#a855f7', unit: 'state' },
      { key: 'z', name: 'z(t)', color: '#f43f5e', unit: 'state' }
    ],
    parameters: [
      { key: 'x_0', name: 'x₀', default: 1.0, min: -10, max: 10, step: 0.5, desc: 'Initial x' },
      { key: 'y_0', name: 'y₀', default: 1.0, min: -10, max: 10, step: 0.5, desc: 'Initial y' },
      { key: 'z_0', name: 'z₀', default: 1.0, min: -10, max: 10, step: 0.5, desc: 'Initial z' },
      { key: 'a', name: 'Parameter a', default: 0.2, min: -0.5, max: 0.5, step: 0.05, desc: 'Linear expansion parameter' },
      { key: 'b', name: 'Parameter b', default: 0.2, min: 0.01, max: 5.0, step: 0.05, desc: 'Input drift' },
      { key: 'c', name: 'Parameter c', default: 5.7, min: 1.0, max: 10.0, step: 0.1, desc: 'Non-linear folding parameter' },
      { key: 't_max', name: 'Time', default: 120, min: 30, max: 300, step: 10, desc: 'Integration time' }
    ],
    presets: [
      { name: 'Figure 3.32: Single Limit Cycle (c = 2.5)', params: { x_0: 1, y_0: 1, z_0: 1, a: 0.2, b: 0.2, c: 2.5, t_max: 100 } },
      { name: 'Figure 3.33: Period-Doubling 2 Loops (c = 3.0)', params: { x_0: 1, y_0: 1, z_0: 1, a: 0.2, b: 0.2, c: 3.0, t_max: 120 } },
      { name: 'Figure 3.34(a): Period-4 Orbit (c = 4.0)', params: { x_0: 1, y_0: 1, z_0: 1, a: 0.2, b: 0.2, c: 4.0, t_max: 140 } },
      { name: 'Figure 3.34(c): Fully Developed Strange Attractor (c = 5.7)', params: { x_0: 1, y_0: 1, z_0: 1, a: 0.2, b: 0.2, c: 5.7, t_max: 150 } }
    ],
    equationsLatex: [
      '\\frac{dx}{dt} = -(y + z)',
      '\\frac{dy}{dt} = x + ay',
      '\\frac{dz}{dt} = b + z(x - c)',
      '\\lambda_1 > 0 \\implies \\text{Positive Lyapunov Exponent (Chaos)}'
    ],
    explainer: `
### Minimal Continuous Chaos
Conceived by Otto Rössler in 1976 as the simplest prototype for continuous deterministic chaos:
- Has only **one non-linear term** ($xz$ in the third equation).
- Generates planar oscillations in $x$ and $y$, while the folding term $xz$ periodically flings the trajectory into the third dimension $z$.

### Route to Chaos via Parameter $c$:
- $c = 2.5$: Simple limit cycle (period 1).
- $c = 3.0$: Period-doubling to 2 loops (two distinct peaks and troughs).
- $c = 4.0$: Period-4 orbit with four distinct crests.
- $c = 5.7$: Infinite cascade completion $\\to$ famous Rössler strange attractor with positive Lyapunov exponent $\\lambda_1 = 0.097$.
`,
    derivatives: (state, t, params) => {
      const dx = -(state.y + state.z);
      const dy = state.x + params.a * state.y;
      const dz = params.b + state.z * (state.x - params.c);
      return { x: dx, y: dy, z: dz };
    }
  },

  {
    id: 'lorenz_attractor',
    chapterId: 'ch3',
    category: 'ode',
    name: 'Lorenz Butterfly Strange Attractor',
    tagline: 'Convection rolls, atmospheric turbulence, and the foundation of chaos theory',
    bookRef: 'Chapter 3, Problem 51 & Project 2, Pages 229, 242',
    variables: [
      { key: 'x', name: 'Convection Intensity (x)', color: '#38bdf8', unit: 'state' },
      { key: 'y', name: 'Temp Difference (y)', color: '#f59e0b', unit: 'state' },
      { key: 'z', name: 'Heat Distortion (z)', color: '#ef4444', unit: 'state' }
    ],
    parameters: [
      { key: 'x_0', name: 'x₀', default: 0.01, min: -20, max: 20, step: 0.1, desc: 'Initial x' },
      { key: 'y_0', name: 'y₀', default: 0.01, min: -20, max: 20, step: 0.1, desc: 'Initial y' },
      { key: 'z_0', name: 'z₀', default: 0.01, min: -20, max: 40, step: 0.1, desc: 'Initial z' },
      { key: 'sigma', name: 'Prandtl Number (σ)', default: 10.0, min: 1.0, max: 20.0, step: 0.5, desc: 'Ratio of momentum diffusivity to thermal diffusivity' },
      { key: 'r', name: 'Rayleigh Number (r)', default: 28.0, min: 0.1, max: 60.0, step: 0.5, desc: 'Temperature difference driver' },
      { key: 'b', name: 'Geometric Factor (b)', default: 2.6667, min: 0.5, max: 5.0, step: 0.1, desc: 'Physical aspect ratio (8/3)' },
      { key: 't_max', name: 'Time', default: 50, min: 10, max: 120, step: 5, desc: 'Integration time' }
    ],
    presets: [
      { name: 'Classic Butterfly Chaos (r = 28, σ = 10, b = 8/3)', params: { x_0: 0.01, y_0: 0.01, z_0: 0.01, sigma: 10, r: 28, b: 2.6667, t_max: 50 } },
      { name: 'Stable Conduction (r = 0.5 < 1)', params: { x_0: 5, y_0: 5, z_0: 5, sigma: 10, r: 0.5, b: 2.6667, t_max: 20 } },
      { name: 'Transient Chaos to Steady Roll (r = 20)', params: { x_0: 1, y_0: 1, z_0: 1, sigma: 10, r: 20, b: 2.6667, t_max: 40 } }
    ],
    equationsLatex: [
      '\\frac{dx}{dt} = \\sigma(y - x)',
      '\\frac{dy}{dt} = rx - y - xz',
      '\\frac{dz}{dt} = xy - bz'
    ],
    explainer: `
### Atmospheric Convection Rolls
Discovered by Edward Lorenz in 1963 when studying idealized atmospheric convection:
- $x$: Rate of convective overturning.
- $y$: Horizontal temperature difference between ascending and descending currents.
- $z$: Distortion of vertical temperature profile from linearity.

### Butterfly Effect & Sensitive Dependence:
For $r < 1$, the origin is globally asymptotically stable (pure heat conduction).
At $r = 28$, the system forms two unstable foci surrounded by the legendary **butterfly-shaped strange attractor**, where trajectories orbit unpredictably between the two wings forever!
`,
    derivatives: (state, t, params) => {
      const dx = params.sigma * (state.y - state.x);
      const dy = params.r * state.x - state.y - state.x * state.z;
      const dz = state.x * state.y - params.b * state.z;
      return { x: dx, y: dy, z: dz };
    }
  },

  {
    id: 'zombie_outbreak',
    chapterId: 'ch3',
    category: 'ode',
    name: 'The Zombie Outbreak Model (S-Z-R)',
    tagline: 'Apocalyptic epidemiology with bite transmission, zombie destruction, and spontaneous resurrection',
    bookRef: 'Chapter 3, Problem 3.9.89, Page 206',
    variables: [
      { key: 'S', name: 'Humans (S)', color: '#3b82f6', unit: 'density' },
      { key: 'Z', name: 'Zombies (Z)', color: '#10b981', unit: 'density' },
      { key: 'R', name: 'Dead / Removed (R)', color: '#64748b', unit: 'density' }
    ],
    parameters: [
      { key: 'S_0', name: 'Initial Humans (S₀)', default: 0.99, min: 0.1, max: 1.0, step: 0.01, desc: 'Initial human fraction' },
      { key: 'Z_0', name: 'Initial Zombies (Z₀)', default: 0.01, min: 0.001, max: 0.5, step: 0.005, desc: 'Initial zombie fraction' },
      { key: 'R_0', name: 'Initial Dead (R₀)', default: 0.0, min: 0.0, max: 0.5, step: 0.01, desc: 'Initial deceased' },
      { key: 'beta', name: 'Infection Rate (β)', default: 1.0, min: 0.1, max: 5.0, step: 0.1, desc: 'Zombie bite infection rate' },
      { key: 'alpha', name: 'Zombie Kill Rate (α)', default: 4.0, min: 0.5, max: 10.0, step: 0.5, desc: 'Human defense killing zombies' },
      { key: 'gamma', name: 'Resurrection Rate (γ)', default: 0.2, min: 0.01, max: 1.0, step: 0.05, desc: 'Spontaneous revival of dead into zombies' },
      { key: 't_max', name: 'Days', default: 30, min: 10, max: 150, step: 5, desc: 'Simulation duration' }
    ],
    presets: [
      { name: 'Book Problem 3.9.89: β=1.0, α=4.0, γ=0.2', params: { S_0: 0.99, Z_0: 0.01, R_0: 0, beta: 1.0, alpha: 4.0, gamma: 0.2, t_max: 40 } },
      { name: 'Ineffective Human Defense (α = 1.0 < β)', params: { S_0: 0.99, Z_0: 0.01, R_0: 0, beta: 1.5, alpha: 1.0, gamma: 0.3, t_max: 30 } }
    ],
    equationsLatex: [
      '\\frac{dS}{dt} = -\\beta S Z',
      '\\frac{dZ}{dt} = \\beta S Z - \\alpha S Z + \\gamma R',
      '\\frac{dR}{dt} = \\alpha S Z - \\gamma R'
    ],
    explainer: `
### Zombie Dynamics Formulation
Inspired by Munz et al. (2009) and referenced in the textbook:
1. Susceptible humans ($S$) turn to zombies ($Z$) at rate $\\beta S Z$.
2. Humans kill zombies at rate $\\alpha S Z$, sending them to the temporary dead class ($R$).
3. Dead bodies spontaneously reanimate back into zombies at rate $\\gamma R$.

### Inevitable Humanity Fate:
Because $\\frac{dS}{dt} = -\\beta SZ \\le 0$, human population $S(t)$ strictly decreases. Unless humans completely eradicate zombies before $S$ falls too low, the presence of resurrection $\\gamma R$ ensures that zombies eventually conquer the remaining living population.
`,
    derivatives: (state, t, params) => {
      const bite = params.beta * state.S * state.Z;
      const kill = params.alpha * state.S * state.Z;
      const revive = params.gamma * state.R;

      const dS = -bite;
      const dZ = bite - kill + revive;
      const dR = kill - revive;
      return { S: dS, Z: dZ, R: dR };
    }
  },

  // =========================================================================
  // CHAPTER 4: SPATIAL MODELS USING PARTIAL DIFFERENTIAL EQUATIONS
  // =========================================================================
  {
    id: 'heat_conduction_1d',
    chapterId: 'ch4',
    category: 'pde1d',
    pdeType: 'heat1d',
    name: '1D Heat Conduction in a Thin Rod',
    tagline: 'Fourier thermal diffusion across a bar with Dirichlet zero-ends vs Neumann insulated-ends',
    bookRef: 'Chapter 4, Section 4.2, Pages 246–251',
    variables: [
      { key: 'u', name: 'Temperature (u(x, t))', color: '#f97316', unit: '°C' }
    ],
    parameters: [
      { key: 'L', name: 'Rod Length (L)', default: 20, min: 5, max: 100, step: 5, desc: 'Rod length in cm' },
      { key: 'D', name: 'Thermal Diffusivity (D)', default: 0.475, min: 0.05, max: 2.0, step: 0.025, desc: 'Material conductivity / (c * rho)' },
      { key: 'bcType', name: 'Boundary Condition', default: 'dirichlet', options: ['dirichlet', 'neumann'], desc: 'Dirichlet (0°C ends) vs Neumann (Insulated ends)' },
      { key: 'totalTime', name: 'Cooling Time (s)', default: 15, min: 2, max: 50, step: 1, desc: 'Simulation time' }
    ],
    presets: [
      { name: 'Example 4.2.1: Dirichlet Cold Ends (L=20, D=0.475)', params: { L: 20, D: 0.475, bcType: 'dirichlet', totalTime: 12 } },
      { name: 'Example 4.2.2: Neumann Insulated Ends (L=100, D=0.475)', params: { L: 100, D: 0.475, bcType: 'neumann', totalTime: 25 } }
    ],
    equationsLatex: [
      '\\frac{\\partial u}{\\partial t} = D \\frac{\\partial^2 u}{\\partial x^2}',
      'u(x, t) = \\sum_{m=1}^\\infty \\frac{80}{(2m-1)^2 \\pi^2} \\sin\\left(\\frac{(2m-1)\\pi x}{L}\\right) e^{-\\frac{(2m-1)^2\\pi^2 D}{L^2} t}'
    ],
    explainer: `
### 1D Diffusion Physics
Derived from Fourier's Law of heat conduction:
$$\\frac{\\partial u}{\\partial t} = D \\frac{\\partial^2 u}{\\partial x^2}$$

### Boundary Conditions:
- **Dirichlet (Example 4.2.1):** $u(0, t) = u(L, t) = 0$. Heat rapidly bleeds out the ends; temperature decays smoothly to absolute zero as $t \\to \\infty$.
- **Neumann (Example 4.2.2):** $u_x(0, t) = u_x(L, t) = 0$. Heat is perfectly trapped! The temperature equalizes to the mean initial temperature ($B_0 = 25^\\circ$C across the whole rod).
`,
    initialCondition1D: (x, L, params) => {
      const mid = L / 2;
      return x <= mid ? x : (L - x);
    }
  },

  {
    id: 'vibrating_string_1d',
    chapterId: 'ch4',
    category: 'pde1d',
    pdeType: 'wave1d',
    name: '1D Vibrating String (Guitar Harmonics)',
    tagline: 'Wave equation solution for a plucked string demonstrating harmonic superposition',
    bookRef: 'Chapter 4, Section 4.5.1, Pages 260–262',
    variables: [
      { key: 'u', name: 'Displacement (u(x, t))', color: '#8b5cf6', unit: 'mm' }
    ],
    parameters: [
      { key: 'L', name: 'String Length (L)', default: 10, min: 2, max: 30, step: 1, desc: 'Guitar string scale length' },
      { key: 'c', name: 'Wave Propagation Speed (c)', default: 0.707, min: 0.1, max: 2.0, step: 0.05, desc: 'sqrt(Tension / linear density)' },
      { key: 'pluckHeight', name: 'Pluck Amplitude', default: 2.0, min: 0.5, max: 10.0, step: 0.5, desc: 'Initial displacement at center' },
      { key: 'totalTime', name: 'Vibration Time', default: 20, min: 5, max: 60, step: 2, desc: 'Duration in cycles' }
    ],
    presets: [
      { name: 'Figure 4.7: Plucked Guitar String (L=10, c=sqrt(0.5))', params: { L: 10, c: 0.707, pluckHeight: 2.0, totalTime: 20 } },
      { name: 'High Tension / High Pitch (c = 1.5)', params: { L: 10, c: 1.5, pluckHeight: 1.5, totalTime: 15 } }
    ],
    equationsLatex: [
      '\\frac{\\partial^2 u}{\\partial t^2} = c^2 \\frac{\\partial^2 u}{\\partial x^2}',
      'u(x, t) = \\sum_{n=1}^\\infty \\frac{8\\mu L^2}{(2n-1)^3 \\pi^3} \\cos\\left(\\frac{(2n-1)c\\pi t}{L}\\right) \\sin\\left(\\frac{(2n-1)\\pi x}{L}\\right)'
    ],
    explainer: `
### Wave Mechanics of String Instruments
Derived from vertical tension balance along a flexible elastic string:
$$\\frac{\\partial^2 u}{\\partial t^2} = c^2 \\frac{\\partial^2 u}{\\partial x^2}, \\quad c = \\sqrt{\\frac{T}{\\rho}}$$

### Fourier Harmonic Decomposition:
When a guitar string is plucked into a triangle shape $u(x, 0) = \\mu x(L-x)$ and released from rest:
- Even harmonics cancel identically ($A_n = 0$ for $n$ even).
- Only odd harmonics ($n = 1, 3, 5, \\dots$) resonate, decaying rapidly with $1/(2n-1)^3$.
- This gives the distinctive warm, rich acoustic timbre of plucked string instruments!
`,
    initialCondition1D: (x, L, params) => {
      const mu = (params.pluckHeight || 2.0) / (0.25 * L * L);
      return mu * x * (L - x);
    }
  },

  {
    id: 'heat_diffusion_2d',
    chapterId: 'ch4',
    category: 'pde2d',
    pdeType: 'heat2d',
    name: '2D Heat Diffusion on Rectangular Plate',
    tagline: 'Thermal dissipation surface on a conductive sheet with refrigerated perimeter',
    bookRef: 'Chapter 4, Section 4.3, Pages 252–255',
    variables: [
      { key: 'u', name: 'Plate Temp (u(x, y, t))', color: '#f59e0b', unit: '°C' }
    ],
    parameters: [
      { key: 'k', name: 'Diffusivity (k)', default: 0.475, min: 0.1, max: 2.0, step: 0.05, desc: 'Thermal conductivity' },
      { key: 'steps', name: 'Simulation Steps', default: 80, min: 20, max: 150, step: 10, desc: 'Diffusion iterations' }
    ],
    presets: [
      { name: 'Figure 4.4: Thin Plate Cool-Down (k=0.475)', params: { k: 0.475, steps: 80 } }
    ],
    equationsLatex: [
      '\\frac{\\partial u}{\\partial t} = k \\left(\\frac{\\partial^2 u}{\\partial x^2} + \\frac{\\partial^2 u}{\\partial y^2}\\right)',
      'u(x, y, t) = \\sum_{p=1}^\\infty \\sum_{q=1}^\\infty \\frac{64 a^3 b^3}{\\pi^3(2p-1)^3(2q-1)^3} \\sin\\frac{(2p-1)\\pi x}{a} \\sin\\frac{(2q-1)\\pi y}{b} e^{-\\lambda_{pq}^2 t}'
    ],
    explainer: `
### 2D Heat Equation
Models the 3D surface $z = u(x, y, t)$ across a rectangular metal plate:
$$\\frac{\\partial u}{\\partial t} = k \\nabla^2 u$$
with chilled zero-temperature boundaries $u(0,y)=u(a,y)=u(x,0)=u(x,b)=0$.

The animated 3D visual displays the mountain of thermal energy melting away into the cool edges according to double Fourier series decay.
`,
    initialCondition2D: (x, y, params) => {
      // u(x,y,0) = x*y*(pi - x)*(pi - y) normalized
      const piX = Math.PI * x;
      const piY = Math.PI * y;
      const val = (piX * (Math.PI - piX) * piY * (Math.PI - piY)) / 6.0;
      return { u: Math.max(0, val) };
    }
  },

  {
    id: 'turing_brusselator_2d',
    chapterId: 'ch4',
    category: 'pde2d',
    pdeType: 'reaction_diffusion',
    hasSecondSpecies: true,
    name: 'Turing Pattern Formation (Brusselator 2D)',
    tagline: 'Diffusive instability giving spontaneous birth to leopard spots and tiger stripes',
    bookRef: 'Chapter 4, Section 4.10.2, Pages 280–281',
    variables: [
      { key: 'u', name: 'Activator Morphogen (u)', color: '#38bdf8', unit: 'conc' },
      { key: 'v', name: 'Inhibitor Morphogen (v)', color: '#f43f5e', unit: 'conc' }
    ],
    parameters: [
      { key: 'A', name: 'Substrate Input (A)', default: 4.5, min: 1.0, max: 8.0, step: 0.5, desc: 'Constant activator supply' },
      { key: 'B', name: 'Control Parameter (B)', default: 7.0, min: 4.0, max: 18.0, step: 0.25, desc: 'B=7.0 produces spots, B=7.5 produces stripes' },
      { key: 'D1', name: 'Activator Diffusion (D₁)', default: 2.0, min: 0.5, max: 5.0, step: 0.5, desc: 'Slow diffusion of activator' },
      { key: 'D2', name: 'Inhibitor Diffusion (D₂)', default: 16.0, min: 5.0, max: 30.0, step: 1.0, desc: 'Fast diffusion of inhibitor' },
      { key: 'steps', name: 'Morphogenesis Steps', default: 120, min: 40, max: 200, step: 10, desc: 'Pattern generation steps' }
    ],
    presets: [
      { name: 'Figure 4.13(a): Brusselator Spots (B = 7.0)', params: { A: 4.5, B: 7.0, D1: 2.0, D2: 16.0, steps: 120 } },
      { name: 'Figure 4.13(b): Brusselator Stripes (B = 7.5)', params: { A: 4.5, B: 7.5, D1: 2.0, D2: 16.0, steps: 120 } }
    ],
    equationsLatex: [
      '\\frac{\\partial u}{\\partial t} = A - (B+1)u + u^2 v + D_1 \\nabla^2 u',
      '\\frac{\\partial v}{\\partial t} = Bu - u^2 v + D_2 \\nabla^2 v',
      '\\text{Turing Condition: } D_2(B - 1) - A^2 D_1 > 2\\sqrt{D_1 D_2} A'
    ],
    explainer: `
### Alan Turing's Morphogenesis (1952)
How does a uniform embryo create complex skin patterns, finger digits, and animal coats?
Alan Turing proved that two chemicals, diffusing at different speeds, can spontaneously break symmetry:
- **Activator $u$** diffuses slowly ($D_1 = 2$).
- **Inhibitor $v$** diffuses rapidly ($D_2 = 16$).

### Exact Textbook Stability Analysis:
Without diffusion, the system is stable if $B < 1 + A^2$.
With unequal diffusion, when:
$$D_2(B - 1) - A^2 D_1 > 2\\sqrt{D_1 D_2}A$$
homogeneous space becomes unstable, and spatially stationary standing waves crystallize into **leopard spots** ($B=7.0$) or **tiger stripes** ($B=7.5$)!
`,
    initialCondition2D: (x, y, params) => {
      const u0 = params.A + 0.25 * (Math.random() - 0.5);
      const v0 = (params.B / params.A) + 0.25 * (Math.random() - 0.5);
      return { u: u0, v: v0 };
    },
    stepPDE2D: (U, V, nextU, nextV, N, params) => {
      const dt = 0.02;
      const A = params.A;
      const B = params.B;
      const D1 = params.D1 * 0.05;
      const D2 = params.D2 * 0.05;

      for (let i = 0; i < N; i++) {
        for (let j = 0; j < N; j++) {
          const idx = i * N + j;
          // Periodic/Neumann boundary indices
          const iPrev = (i - 1 + N) % N;
          const iNext = (i + 1) % N;
          const jPrev = (j - 1 + N) % N;
          const jNext = (j + 1) % N;

          const lapU = U[iNext * N + j] + U[iPrev * N + j] + U[i * N + jNext] + U[i * N + jPrev] - 4 * U[idx];
          const lapV = V[iNext * N + j] + V[iPrev * N + j] + V[i * N + jNext] + V[i * N + jPrev] - 4 * V[idx];

          const uVal = U[idx];
          const vVal = V[idx];
          const u2v = uVal * uVal * vVal;

          const dU = A - (B + 1) * uVal + u2v + D1 * lapU;
          const dV = B * uVal - u2v + D2 * lapV;

          nextU[idx] = Math.max(0, uVal + dt * dU);
          nextV[idx] = Math.max(0, vVal + dt * dV);
        }
      }
    }
  },

  {
    id: 'burglary_crime_hotspots',
    chapterId: 'ch4',
    category: 'pde2d',
    pdeType: 'crime2d',
    hasSecondSpecies: true,
    name: 'Residential Burglary Crime Hotspots',
    tagline: 'Broken window feedback between house attractiveness and burglar density',
    bookRef: 'Chapter 4, Section 4.9, Pages 270–272',
    variables: [
      { key: 'u', name: 'Attractiveness Field (A)', color: '#ec4899', unit: 'score' },
      { key: 'v', name: 'Criminal Density (C)', color: '#6366f1', unit: 'burglars' }
    ],
    parameters: [
      { key: 'alpha', name: 'Crime Reinforcement (α)', default: 1.2, min: 0.5, max: 3.0, step: 0.1, desc: 'Burglar attraction feedback' },
      { key: 'beta', name: 'Attractiveness Decay (β)', default: 0.033, min: 0.01, max: 0.1, step: 0.005, desc: 'Memory fading rate' },
      { key: 'gamma', name: 'Source Input (γ)', default: 0.02, min: 0.005, max: 0.1, step: 0.005, desc: 'Criminal entrance rate' },
      { key: 'delta', name: 'Committing Rate (δ)', default: 1.0, min: 0.2, max: 2.0, step: 0.1, desc: 'Crime execution rate' },
      { key: 'D1', name: 'Attractiveness Spread (D₁)', default: 0.25, min: 0.05, max: 1.0, step: 0.05, desc: 'Local neighborhood word-of-mouth' },
      { key: 'D2', name: 'Criminal Mobility (D₂)', default: 2.5, min: 0.5, max: 10.0, step: 0.5, desc: 'Burglar movement across city' },
      { key: 'steps', name: 'Days', default: 100, min: 30, max: 180, step: 10, desc: 'Simulated time' }
    ],
    presets: [
      { name: 'Figure 4.9(c): Stationary Hotspots', params: { alpha: 1.2, beta: 0.033, gamma: 0.02, delta: 1.0, D1: 0.25, D2: 2.5, steps: 100 } }
    ],
    equationsLatex: [
      '\\frac{\\partial A}{\\partial t} = \\alpha C A - \\beta A + D_1 \\nabla^2 A',
      '\\frac{\\partial C}{\\partial t} = \\gamma - \\delta C A + D_2 \\nabla^2 C',
      'A^* = \\frac{\\alpha \\gamma}{\\beta \\delta}, \\quad C^* = \\frac{\\beta}{\\alpha}'
    ],
    explainer: `
### Criminological Modeling
Derived by Short et al. (2008) and modified in the book:
- $A(x, y, t)$: Attractiveness of houses to burglars (increased by successful break-ins).
- $C(x, y, t)$: Density of active burglars searching for targets.

### The Broken Window Effect:
Past successful burglaries signal that a neighborhood is vulnerable, attracting more offenders. The disparate diffusion ($D_2 \\gg D_1$) leads to persistent crime hotspots that remain fixed or slowly drift across urban areas.
`,
    initialCondition2D: (x, y, params) => {
      // Seed random seeds / perturbations
      const A0 = (params.alpha * params.gamma) / (params.beta * params.delta);
      const C0 = params.beta / params.alpha;
      const d1 = Math.hypot(x - 0.35, y - 0.35);
      const d2 = Math.hypot(x - 0.7, y - 0.65);
      const hotspot = Math.exp(-d1 * d1 * 40) * 1.5 + Math.exp(-d2 * d2 * 40) * 1.8;
      return { u: A0 + hotspot, v: C0 };
    },
    stepPDE2D: (U, V, nextU, nextV, N, params) => {
      const dt = 0.05;
      const alpha = params.alpha;
      const beta = params.beta;
      const gamma = params.gamma;
      const delta = params.delta;
      const D1 = params.D1 * 0.05;
      const D2 = params.D2 * 0.05;

      for (let i = 0; i < N; i++) {
        for (let j = 0; j < N; j++) {
          const idx = i * N + j;
          const iPrev = (i - 1 + N) % N;
          const iNext = (i + 1) % N;
          const jPrev = (j - 1 + N) % N;
          const jNext = (j + 1) % N;

          const lapA = U[iNext * N + j] + U[iPrev * N + j] + U[i * N + jNext] + U[i * N + jPrev] - 4 * U[idx];
          const lapC = V[iNext * N + j] + V[iPrev * N + j] + V[i * N + jNext] + V[i * N + jPrev] - 4 * V[idx];

          const A = U[idx];
          const C = V[idx];

          const dAdt = alpha * C * A - beta * A + D1 * lapA;
          const dCdt = gamma - delta * C * A + D2 * lapC;

          nextU[idx] = Math.max(0.01, A + dt * dAdt);
          nextV[idx] = Math.max(0.01, C + dt * dCdt);
        }
      }
    }
  },

  // =========================================================================
  // CHAPTER 5: MODELING WITH DELAY DIFFERENTIAL EQUATIONS (DDEs)
  // =========================================================================
  {
    id: 'shower_problem_dde',
    chapterId: 'ch5',
    category: 'dde',
    name: 'Shower Problem: Human Feedback with Pipe Delay',
    tagline: 'Water temperature control under transit time delay and human overreaction',
    bookRef: 'Chapter 5, Section 5.3.3, Pages 313–314',
    variables: [
      { key: 'temp', name: 'Water Temperature (°C)', color: '#38bdf8', unit: '°C' }
    ],
    parameters: [
      { key: 'temp_0', name: 'Starting Temp', default: 20.0, min: 10, max: 60, step: 1, desc: 'Initial water temperature' },
      { key: 'temp_hist', name: 'History in Pipe', default: 20.0, min: 10, max: 60, step: 1, desc: 'Pre-existing pipe water temp' },
      { key: 'Td', name: 'Target Comfort Temp (T_d)', default: 40.0, min: 30, max: 48, step: 1, desc: 'Desired water temperature' },
      { key: 'alpha', name: 'Reaction Sensitivity (α)', default: 1.1, min: 0.1, max: 2.5, step: 0.05, desc: 'Reaction intensity to discomfort' },
      { key: 'tau', name: 'Pipe Delay (τ)', default: 1.0, min: 0.2, max: 5.0, step: 0.1, desc: 'Seconds for water to reach showerhead' },
      { key: 'totalTime', name: 'Shower Time (s)', default: 35, min: 10, max: 80, step: 5, desc: 'Duration in seconds' }
    ],
    presets: [
      { name: 'Figure 5.3(a): Calm Bather (α = 0.5, Stable)', params: { temp_0: 20, temp_hist: 20, Td: 40, alpha: 0.5, tau: 1.0, totalTime: 30 } },
      { name: 'Figure 5.3(b): Initial Discomfort (α = 1.1)', params: { temp_0: 20, temp_hist: 20, Td: 40, alpha: 1.1, tau: 1.0, totalTime: 30 } },
      { name: 'Figure 5.3(c): Bathroom Singer Mode (α = 1.57, Cyclic)', params: { temp_0: 20, temp_hist: 20, Td: 40, alpha: 1.57, tau: 1.0, totalTime: 30 } },
      { name: 'Figure 5.3(d): Frantic Scalding/Freezing (α = 1.8)', params: { temp_0: 20, temp_hist: 20, Td: 40, alpha: 1.8, tau: 1.0, totalTime: 30 } }
    ],
    equationsLatex: [
      '\\frac{dT}{dt} = -\\alpha [T(t - \\tau) - T_d]',
      '\\lambda = -\\alpha e^{-\\lambda \\tau}',
      '\\tau^* = \\frac{\\pi}{2\\alpha} \\quad \\text{(Hopf Bifurcation Threshold)}'
    ],
    explainer: `
### Delay Induced Instability in Daily Life
When showering, the water takes $\\tau$ seconds to flow from the faucet valve to the showerhead.
$$\\frac{dT}{dt} = -\\alpha [T(t - \\tau) - T_d]$$

### The 4 Regimes Documented in Textbook:
- **$\\alpha = 0.5$:** Calm person. The temperature smoothly rises to $40^\\circ$C without overshoot.
- **$\\alpha = 1.1$:** Mild impatience. Brief oscillations settle cleanly to $40^\\circ$C.
- **$\\alpha = 1.57 \\approx \\pi/2$:** Neutral stability! Continuous sinusoidal temperature cycling ("bathroom singer").
- **$\\alpha = 1.8$:** Wild, frantic hunting $\\to$ runaway oscillations cycling painfully between freezing cold and scalding hot!
`,
    ddeDerivatives: (state, delayedState, t, params) => {
      const dTdt = -params.alpha * (delayedState.temp - params.Td);
      return { temp: dTdt };
    }
  },

  {
    id: 'football_team_dde',
    chapterId: 'ch5',
    category: 'dde',
    name: 'NFL Football Team Performance (Banks Model)',
    tagline: 'Multi-year delayed team restructuring, draft cycles, and winning percentage fluctuations',
    bookRef: 'Chapter 5, Section 5.3.2, Page 312',
    variables: [
      { key: 'U', name: 'Win Fraction (U(t))', color: '#10b981', unit: 'ratio' }
    ],
    parameters: [
      { key: 'U_0', name: 'Initial Win Ratio (U₀)', default: 0.4, min: 0.1, max: 0.9, step: 0.05, desc: 'Current season winning fraction' },
      { key: 'U_hist', name: 'Past Win Ratio', default: 0.4, min: 0.1, max: 0.9, step: 0.05, desc: 'Past season baseline' },
      { key: 'b', name: 'Adaptation Rate (b)', default: 0.785, min: 0.2, max: 2.0, step: 0.05, desc: 'Coaching/roster responsiveness' },
      { key: 'tau', name: 'Draft / Maturation Lag (τ)', default: 2.0, min: 0.5, max: 5.0, step: 0.5, desc: 'Years for recruits to mature' },
      { key: 'totalTime', name: 'NFL Seasons (Years)', default: 35, min: 10, max: 60, step: 5, desc: 'Timeline' }
    ],
    presets: [
      { name: 'Figure 5.2(a): 2-Year Lag (Periodic Cycles)', params: { U_0: 0.4, U_hist: 0.4, b: 0.785, tau: 2.0, totalTime: 35 } },
      { name: 'Figure 5.2(b): 3-Year Lag (Destabilized Overhaul)', params: { U_0: 0.4, U_hist: 0.4, b: 0.785, tau: 3.0, totalTime: 35 } }
    ],
    equationsLatex: [
      '\\frac{dU}{dt} = b\\left[\\frac{1}{2} - U(t - \\tau)\\right]',
      'U^* = \\frac{1}{2} \\quad (50\\% \\text{ Win Rate})',
      '\\tau^* = \\frac{\\pi}{2b} \\approx 2.00 \\text{ years}'
    ],
    explainer: `
### R.B. Banks Sports Analytics Model
Proposed by R.B. Banks (1994) to analyze 40 years of NFL team records:
$$\\frac{dU}{dt} = b\\left[\\frac{1}{2} - U(t - \\tau)\\right]$$
where $U(t)$ is the win percentage ($0 \\le U \\le 1$).

### Analysis:
- When a team loses ($U < 0.5$), it gets higher draft picks and makes aggressive trades.
- However, draft recruits require $\\tau$ years to mature into peak NFL form.
- For $b = 0.785$, critical delay is $\\tau^* = \\pi / (2b) \\approx 2.0$ years.
  - At $\\tau = 2$ years, the team exhibits clean periodic rise-and-fall cycles (Figure 5.2(a)).
  - At $\\tau = 3$ years, management impatience overshoots, destabilizing the franchise (Figure 5.2(b)).
`,
    ddeDerivatives: (state, delayedState, t, params) => {
      const dUdt = params.b * (0.5 - delayedState.U);
      return { U: dUdt };
    }
  },

  {
    id: 'breathing_mackey_glass',
    chapterId: 'ch5',
    category: 'dde',
    name: 'Mackey-Glass Arterial CO₂ Breathing Model',
    tagline: 'Non-linear feedback lag between brainstem receptors and lungs causing Cheyne-Stokes respiration',
    bookRef: 'Chapter 5, Section 5.3.4, Pages 314–315',
    variables: [
      { key: 'C', name: 'Arterial CO₂ (C(t))', color: '#f43f5e', unit: 'mm Hg' }
    ],
    parameters: [
      { key: 'C_0', name: 'Initial CO₂ (C₀)', default: 1.2, min: 0.2, max: 4.0, step: 0.1, desc: 'Initial arterial gas level' },
      { key: 'C_hist', name: 'History CO₂', default: 1.2, min: 0.2, max: 4.0, step: 0.1, desc: 'Baseline in bloodstream' },
      { key: 'lambda', name: 'Metabolic Production (λ)', default: 6.0, min: 1.0, max: 12.0, step: 0.5, desc: 'Constant CO₂ production rate' },
      { key: 'alpha', name: 'Ventilation Sensitivity (α)', default: 1.0, min: 0.2, max: 3.0, step: 0.1, desc: 'Ventilation response multiplier' },
      { key: 'Vmax', name: 'Max Ventilation (V_max)', default: 80.0, min: 20.0, max: 150.0, step: 5.0, desc: 'Max lung ventilation volume' },
      { key: 'theta', name: 'Half-saturation (θ)', default: 1.0, min: 0.5, max: 3.0, step: 0.1, desc: 'Receptor threshold' },
      { key: 'n', name: 'Hill Coefficient (n)', default: 6.0, min: 1.0, max: 12.0, step: 1.0, desc: 'Cooperativity of brainstem response' },
      { key: 'tau', name: 'Transit Delay (τ)', default: 0.25, min: 0.05, max: 1.5, step: 0.05, desc: 'Circulation delay from lungs to brain' },
      { key: 'totalTime', name: 'Breathing Time (min)', default: 6.0, min: 2.0, max: 20.0, step: 0.5, desc: 'Duration in minutes' }
    ],
    presets: [
      { name: 'Figure 5.4(a): Mild Oscillation (n = 3)', params: { C_0: 1.2, C_hist: 1.2, lambda: 6, alpha: 1, Vmax: 80, theta: 1, n: 3, tau: 0.25, totalTime: 5 } },
      { name: 'Figure 5.4(b): Sustained Cheyne-Stokes (n = 6)', params: { C_0: 1.2, C_hist: 1.2, lambda: 6, alpha: 1, Vmax: 80, theta: 1, n: 6, tau: 0.25, totalTime: 5 } },
      { name: 'Figure 5.4(c): High Amplitude Spiking (n = 9)', params: { C_0: 1.2, C_hist: 1.2, lambda: 6, alpha: 1, Vmax: 80, theta: 1, n: 9, tau: 0.25, totalTime: 5 } }
    ],
    equationsLatex: [
      '\\frac{dC}{dt} = \\lambda - \\alpha V_{\\text{max}} C(t) \\frac{[C(t - \\tau)]^n}{\\theta^n + [C(t - \\tau)]^n}'
    ],
    explainer: `
### Physiology of Respiratory Control
Developed by Michael Mackey and Leon Glass (1977):
- Carbon dioxide is generated at rate $\\lambda$ by metabolic processes.
- Chemoreceptors in the brainstem measure CO₂ and trigger lung ventilation.
- But blood requires transit time $\\tau$ to circulate from lungs to brain.

### Pathology:
As steepness $n$ increases ($n=3 \\to 6 \\to 9$), the ventilation system experiences severe limit cycles known medically as **Cheyne-Stokes breathing**, commonly observed in heart failure and sleep apnea patients!
`,
    ddeDerivatives: (state, delayedState, t, params) => {
      const cLag = Math.max(0.001, delayedState.C);
      const cLagN = Math.pow(cLag, params.n);
      const thetaN = Math.pow(params.theta, params.n);
      const ventilation = (params.alpha * params.Vmax * state.C * cLagN) / (thetaN + cLagN);
      const dCdt = params.lambda - ventilation;
      return { C: dCdt };
    }
  },

  {
    id: 'immunotherapy_il2_dde',
    chapterId: 'ch5',
    category: 'dde',
    name: 'Immunotherapy with Interleukin-2 & Cellular Lag',
    tagline: 'Adoptive cell therapy and cytokine infusion with T-cell stimulation delay',
    bookRef: 'Chapter 5, Section 5.4, Pages 317–328',
    variables: [
      { key: 'x', name: 'Effector Cells (E)', color: '#3b82f6', unit: 'cells' },
      { key: 'y', name: 'Tumor Cells (T)', color: '#ef4444', unit: 'cells' },
      { key: 'z', name: 'IL-2 Cytokine (I_L)', color: '#10b981', unit: 'pg/ml' }
    ],
    parameters: [
      { key: 'x_0', name: 'Initial Effector (x₀)', default: 0.1, min: 0.01, max: 2.0, step: 0.05, desc: 'Effector immune cells' },
      { key: 'y_0', name: 'Initial Tumor (y₀)', default: 0.5, min: 0.05, max: 2.0, step: 0.05, desc: 'Tumor cell burden' },
      { key: 'z_0', name: 'Initial IL-2 (z₀)', default: 0.1, min: 0.01, max: 1.0, step: 0.02, desc: 'Interleukin-2 cytokine' },
      { key: 'c', name: 'Antigenicity (c)', default: 0.222, min: 0.001, max: 0.3, step: 0.01, desc: 'Tumor antigenicity' },
      { key: 's1', name: 'Adoptive Cell Therapy (s₁)', default: 0.0, min: 0.0, max: 0.5, step: 0.01, desc: 'External effector infusion' },
      { key: 's2', name: 'IL-2 Infusion (s₂)', default: 0.2, min: 0.0, max: 0.5, step: 0.02, desc: 'External cytokine therapy' },
      { key: 'tau', name: 'Activation Delay (τ)', default: 0.528, min: 0.1, max: 2.0, step: 0.05, desc: 'Delay in days (0.528 d ≈ 12.7 hrs)' },
      { key: 'totalTime', name: 'Treatment Days', default: 10, min: 5, max: 30, step: 1, desc: 'Timeline in days' }
    ],
    presets: [
      { name: 'Figure 5.7(D): High Antigenic Clearance (c=0.222, s₂=0.2)', params: { x_0: 0.1, y_0: 0.5, z_0: 0.1, c: 0.222, s1: 0, s2: 0.2, tau: 0.528, totalTime: 10 } },
      { name: 'Figure 5.8: Non-Delay Uncontrolled Capillary Leak (τ=0)', params: { x_0: 0.1, y_0: 0.5, z_0: 0.1, c: 0.222, s1: 0, s2: 0.5, tau: 0.001, totalTime: 10 } }
    ],
    equationsLatex: [
      '\\frac{dx}{dt} = cy + \\frac{p_1 x(t-\\tau) z(t-\\tau)}{g_1 + z(t-\\tau)} - \\mu_2 x + s_1',
      '\\frac{dy}{dt} = r_2(1 - by)y - \\frac{axy}{g_2 + y}',
      '\\frac{dz}{dt} = \\frac{p_2 xy}{g_3 + y} - \\mu_3 z + s_2'
    ],
    explainer: `
### Breakthrough Cancer Research Chapter
Kirschner-Panetta model modified with delay $\\tau$:
- Without delay, high IL-2 infusions clear the tumor but trigger runaway immune proliferation (capillary leak syndrome).
- Adding the natural cellular activation delay $\\tau \\approx 12.7$ hours preserves immune stability while clearing the tumor!
`,
    ddeDerivatives: (state, delayedState, t, params) => {
      // Dimensionless coefficients from Table 5.1
      const p1 = 0.6917;
      const g1 = 0.02;
      const mu2 = 0.1667;
      const r2 = 1.0;
      const b = 1.0;
      const a = 5.5556;
      const g2 = 0.0001;
      const p2 = 27.778;
      const g3 = 0.000001;
      const mu3 = 55.556;

      const delayedTerm = (p1 * delayedState.x * delayedState.z) / (g1 + delayedState.z);
      const dx = params.c * state.y + delayedTerm - mu2 * state.x + params.s1;
      const dy = r2 * (1 - b * state.y) * state.y - (a * state.x * state.y) / (g2 + state.y);
      const dz = (p2 * state.x * state.y) / (g3 + state.y) - mu3 * state.z + params.s2;

      return { x: dx, y: dy, z: dz };
    }
  },

  // =========================================================================
  // CHAPTER 6: MODELING WITH STOCHASTIC DIFFERENTIAL EQUATIONS (SDEs)
  // =========================================================================
  {
    id: 'stochastic_logistic',
    chapterId: 'ch6',
    category: 'sde',
    nonNegative: true,
    name: 'Stochastic Logistic Growth with White Noise',
    tagline: 'Euler-Maruyama sample paths and noise-induced stabilization threshold',
    bookRef: 'Chapter 6, Section 6.2.1, Pages 361–362',
    variables: [
      { key: 'X', name: 'Population Size (X(t))', color: '#10b981', unit: 'individuals' }
    ],
    parameters: [
      { key: 'X_0', name: 'Initial Population (X₀)', default: 1.0, min: 0.1, max: 10.0, step: 0.2, desc: 'Starting density' },
      { key: 'r', name: 'Growth Rate (r)', default: 0.5, min: 0.1, max: 2.0, step: 0.1, desc: 'Intrinsic reproduction rate' },
      { key: 'k', name: 'Carrying Capacity (K)', default: 5.0, min: 1.0, max: 20.0, step: 0.5, desc: 'Environmental carrying capacity' },
      { key: 'sigma', name: 'Noise Intensity (σ)', default: 0.3, min: 0.0, max: 2.5, step: 0.05, desc: 'Environmental Gaussian white noise amplitude' },
      { key: 'totalTime', name: 'Years', default: 30, min: 10, max: 60, step: 5, desc: 'Timeline' }
    ],
    presets: [
      { name: 'Figure 6.2(a): Stochastically Stable (σ = 0.3 < 1.41)', params: { X_0: 1.0, r: 0.5, k: 5.0, sigma: 0.3, totalTime: 30 } },
      { name: 'Deterministic Control (σ = 0.0)', params: { X_0: 1.0, r: 0.5, k: 5.0, sigma: 0.0, totalTime: 30 } },
      { name: 'Noise Destabilization (σ = 1.8 > sqrt(2r/k))', params: { X_0: 1.0, r: 0.5, k: 5.0, sigma: 1.8, totalTime: 30 } }
    ],
    equationsLatex: [
      'dX(t) = r X(t) \\left(1 - \\frac{X(t)}{k}\\right) dt + \\sigma dW(t)',
      '\\text{Stochastically Stable } \\iff \\sigma^2 < \\frac{2r}{k}'
    ],
    explainer: `
### Stochastic Calculus in Biology
In reality, ecosystems experience environmental randomness (temperature changes, droughts, storms):
$$dX(t) = r X(t)\\left(1 - \\frac{X(t)}{k}\\right)dt + \\sigma dW(t)$$
where $W(t)$ is a standard Wiener process (Brownian motion).

### Analytical Thresholds from Book:
Using Lyapunov exponents and moment stability, the textbook derives that the steady state $x^* = k$ is **stochastically stable** if:
$$\\sigma^2 < \\frac{2r}{k}$$
When $\\sigma$ exceeds this threshold, random fluctuations overpower biological regulation, causing severe population collapses!
`,
    drift: (state, t, params) => ({
      X: params.r * state.X * (1 - state.X / params.k)
    }),
    diffusion: (state, t, params) => ({
      X: params.sigma
    })
  },

  {
    id: 'heston_volatility',
    chapterId: 'ch6',
    category: 'sde',
    nonNegative: true,
    isCorrelated: () => true,
    name: 'Heston Stochastic Volatility Model',
    tagline: 'Correlated Brownian motion pricing for financial assets and mean-reverting volatility',
    bookRef: 'Chapter 6, Section 6.2.3, Pages 363–364',
    variables: [
      { key: 'S', name: 'Stock Price (S(t))', color: '#3b82f6', unit: '$' },
      { key: 'V', name: 'Variance / Volatility (V(t))', color: '#f59e0b', unit: 'vol' }
    ],
    parameters: [
      { key: 'S_0', name: 'Initial Price (S₀)', default: 25.0, min: 5, max: 100, step: 5, desc: 'Base asset price' },
      { key: 'V_0', name: 'Initial Variance (V₀)', default: 1.25, min: 0.1, max: 5.0, step: 0.1, desc: 'Current market volatility' },
      { key: 'mu', name: 'Expected Drift (μ)', default: 0.2, min: -0.5, max: 1.0, step: 0.05, desc: 'Annualized asset return' },
      { key: 'k', name: 'Mean Reversion Speed (k)', default: 2.0, min: 0.5, max: 5.0, step: 0.5, desc: 'Pull back towards long-run average' },
      { key: 'theta', name: 'Long-Run Variance (θ)', default: 1.0, min: 0.2, max: 3.0, step: 0.2, desc: 'Long term baseline variance' },
      { key: 'sigma', name: 'Vol of Vol (σ)', default: 0.5, min: 0.1, max: 1.5, step: 0.05, desc: 'Volatility of volatility parameter' },
      { key: 'rho', name: 'Brownian Correlation (ρ)', default: -0.35, min: -0.9, max: 0.9, step: 0.05, desc: 'Leverage effect (negative correlation)' },
      { key: 'totalTime', name: 'Trading Years', default: 5, min: 1, max: 15, step: 1, desc: 'Time horizon' }
    ],
    presets: [
      { name: 'Figure 6.3: Standard Heston Parameters (ρ = -0.35)', params: { S_0: 25, V_0: 1.25, mu: 0.2, k: 2.0, theta: 1.0, sigma: 0.5, rho: -0.35, totalTime: 5 } },
      { name: 'High Volatility Shock (V₀ = 3.5, σ = 1.0)', params: { S_0: 25, V_0: 3.5, mu: 0.2, k: 1.5, theta: 1.0, sigma: 1.0, rho: -0.6, totalTime: 5 } }
    ],
    equationsLatex: [
      'dS(t) = \\mu S(t) dt + \\sqrt{V(t)} S(t) dW_1(t)',
      'dV(t) = k(\\theta - V(t)) dt + \\sigma \\sqrt{V(t)} dW_2(t)',
      'dW_1(t) dW_2(t) = \\rho dt'
    ],
    explainer: `
### Quantitative Finance
Developed by Steven Heston in 1993, this model resolves the Black-Scholes limitation by treating volatility as a mean-reverting Cox-Ingersoll-Ross (CIR) stochastic process:
- $S(t)$: Stock price.
- $V(t)$: Instantaneous variance.
- $k$: Mean-reversion speed pulling $V$ back to long-term average $\\theta$.
- $\\rho < 0$: The **leverage effect**—when stock prices drop, market fear and volatility spike!
`,
    drift: (state, t, params) => ({
      S: params.mu * state.S,
      V: params.k * (params.theta - state.V)
    }),
    diffusion: (state, t, params) => ({
      S: Math.sqrt(Math.max(0.001, state.V)) * state.S,
      V: params.sigma * Math.sqrt(Math.max(0.001, state.V))
    })
  },

  {
    id: 'stochastic_competition',
    chapterId: 'ch6',
    category: 'sde',
    nonNegative: true,
    name: 'Two-Species Stochastic Competition (Gause Model)',
    tagline: 'Noise-induced coexistence and competitive reversal under environmental Brownian fluctuations',
    bookRef: 'Chapter 6, Section 6.2.4, Pages 363–365',
    variables: [
      { key: 'N1', name: 'Species 1 (N₁(t))', color: '#3b82f6', unit: 'density' },
      { key: 'N2', name: 'Species 2 (N₂(t))', color: '#f59e0b', unit: 'density' }
    ],
    parameters: [
      { key: 'N1_0', name: 'Species 1 Initial', default: 50.0, min: 10, max: 100, step: 5, desc: 'Initial density' },
      { key: 'N2_0', name: 'Species 2 Initial', default: 50.0, min: 10, max: 100, step: 5, desc: 'Initial density' },
      { key: 'r1', name: 'Growth 1 (r₁)', default: 0.22, min: 0.05, max: 1.0, step: 0.02, desc: 'Growth rate 1' },
      { key: 'r2', name: 'Growth 2 (r₂)', default: 0.06, min: 0.01, max: 0.5, step: 0.01, desc: 'Growth rate 2' },
      { key: 'K1', name: 'Carrying Cap 1 (K₁)', default: 13.0, min: 5, max: 30, step: 1, desc: 'Capacity 1' },
      { key: 'K2', name: 'Carrying Cap 2 (K₂)', default: 5.8, min: 2, max: 20, step: 1, desc: 'Capacity 2' },
      { key: 'alpha12', name: 'Competition α₁₂', default: 0.15, min: 0.05, max: 2.0, step: 0.05, desc: 'Competition coefficient' },
      { key: 'alpha21', name: 'Competition α₂₁', default: 0.44, min: 0.05, max: 2.0, step: 0.05, desc: 'Competition coefficient' },
      { key: 'sigma1', name: 'Noise 1 (σ₁)', default: 0.7, min: 0.0, max: 5.0, step: 0.1, desc: 'Noise intensity on Species 1' },
      { key: 'sigma2', name: 'Noise 2 (σ₂)', default: 0.7, min: 0.0, max: 5.0, step: 0.1, desc: 'Noise intensity on Species 2' },
      { key: 'totalTime', name: 'Time', default: 50, min: 10, max: 100, step: 5, desc: 'Generations' }
    ],
    presets: [
      { name: 'Figure 6.4(a): Deterministic Species 1 Wins (σ₁=0, σ₂=0)', params: { N1_0: 50, N2_0: 50, r1: 0.22, r2: 0.06, K1: 13, K2: 5.8, alpha12: 0.15, alpha21: 0.44, sigma1: 0, sigma2: 0, totalTime: 50 } },
      { name: 'Figure 6.4(b): Low Noise Species 1 Wins (σ₁=0.7, σ₂=0.7)', params: { N1_0: 50, N2_0: 50, r1: 0.22, r2: 0.06, K1: 13, K2: 5.8, alpha12: 0.15, alpha21: 0.44, sigma1: 0.7, sigma2: 0.7, totalTime: 50 } },
      { name: 'Figure 6.4(c): Noise-Induced Coexistence! (σ₁=2.7, σ₂=0.7)', params: { N1_0: 50, N2_0: 50, r1: 0.22, r2: 0.06, K1: 13, K2: 5.8, alpha12: 0.15, alpha21: 0.44, sigma1: 2.7, sigma2: 0.7, totalTime: 50 } },
      { name: 'Figure 6.4(d): Reversal! Species 2 Wins (σ₁=3.7, σ₂=0.7)', params: { N1_0: 50, N2_0: 50, r1: 0.22, r2: 0.06, K1: 13, K2: 5.8, alpha12: 0.15, alpha21: 0.44, sigma1: 3.7, sigma2: 0.7, totalTime: 50 } }
    ],
    equationsLatex: [
      'dN_1 = r_1 N_1 \\left(1 - \\frac{N_1}{K_1} - \\alpha_{12}\\frac{N_2}{K_1}\\right) dt + \\sigma_1 dW_1',
      'dN_2 = r_2 N_2 \\left(1 - \\frac{N_2}{K_2} - \\alpha_{21}\\frac{N_1}{K_2}\\right) dt + \\sigma_2 dW_2'
    ],
    explainer: `
### Noise-Induced Transitions
A celebrated ecological demonstration in the book:
In deterministic competition, Species 1 always outcompetes and drives Species 2 to extinction.
However, when environmental stochasticity is introduced:
- At $\\sigma_1 = 2.7, \\sigma_2 = 0.7$: Noise keeps the stronger competitor in check, yielding **stable coexistence**!
- At $\\sigma_1 = 3.7, \\sigma_2 = 0.7$: Species 2 unexpectedly conquers the environment, driving Species 1 to extinction!
`,
    drift: (state, t, params) => ({
      N1: params.r1 * state.N1 * (1 - state.N1 / params.K1 - (params.alpha12 * state.N2) / params.K1),
      N2: params.r2 * state.N2 * (1 - state.N2 / params.K2 - (params.alpha21 * state.N1) / params.K2)
    }),
    diffusion: (state, t, params) => ({
      N1: params.sigma1 * (state.N1 / params.K1),
      N2: params.sigma2 * (state.N2 / params.K2)
    })
  },

  {
    id: 'cancer_stochastic_regression',
    chapterId: 'ch6',
    category: 'sde',
    nonNegative: true,
    name: 'Spontaneous Tumor Regression & Stability under Noise',
    tagline: '3D Stochastic predator-prey model of tumor cells, hunting T-cells, and resting macrophages',
    bookRef: 'Chapter 6, Section 6.3, Pages 366–377',
    variables: [
      { key: 'M', name: 'Tumor Cells (M(t))', color: '#ef4444', unit: 'cells' },
      { key: 'N', name: 'Hunting CTLs (N(t))', color: '#10b981', unit: 'cells' },
      { key: 'Z', name: 'Resting Cells (Z(t))', color: '#3b82f6', unit: 'cells' }
    ],
    parameters: [
      { key: 'M_0', name: 'Initial Tumor (M₀)', default: 2.0, min: 0.5, max: 10.0, step: 0.5, desc: 'Initial tumor cell density' },
      { key: 'N_0', name: 'Initial Hunting (N₀)', default: 1.5, min: 0.1, max: 5.0, step: 0.2, desc: 'Active cytotoxic T-cells' },
      { key: 'Z_0', name: 'Initial Resting (Z₀)', default: 0.5, min: 0.1, max: 5.0, step: 0.2, desc: 'Resting immune cells' },
      { key: 'q', name: 'Malignancy Influx (q)', default: 10.0, min: 1.0, max: 20.0, step: 1.0, desc: 'Normal to tumor conversion' },
      { key: 'r', name: 'Tumor Growth (r)', default: 0.9, min: 0.1, max: 2.0, step: 0.1, desc: 'Tumor proliferation' },
      { key: 'alpha', name: 'Predation Rate (α)', default: 0.3, min: 0.05, max: 1.0, step: 0.05, desc: 'Kill rate by hunting cells' },
      { key: 'beta', name: 'Activation Rate (β)', default: 0.1, min: 0.02, max: 0.5, step: 0.02, desc: 'Resting to hunting activation' },
      { key: 'sigma1', name: 'Tumor Noise (σ₁)', default: 3.4, min: 0.1, max: 6.0, step: 0.2, desc: 'White noise intensity' },
      { key: 'totalTime', name: 'Days', default: 50, min: 10, max: 120, step: 5, desc: 'Observation window' }
    ],
    presets: [
      { name: 'Figure 6.6(b): Stochastically Stable (σ₁ = 1.07, 3.4)', params: { M_0: 2.0, N_0: 1.5, Z_0: 0.5, q: 10, r: 0.9, alpha: 0.3, beta: 0.1, sigma1: 1.07, totalTime: 50 } },
      { name: 'Figure 6.6(a): Stochastically Unstable (σ₁ = 4.0)', params: { M_0: 2.0, N_0: 1.5, Z_0: 0.5, q: 10, r: 0.9, alpha: 0.3, beta: 0.1, sigma1: 4.0, totalTime: 50 } }
    ],
    equationsLatex: [
      'dM = \\left[q + rM\\left(1 - \\frac{M}{k_1}\\right) - \\alpha M N\\right] dt + \\sigma_1(M - M^*) d\\xi_1',
      'dN = [\\beta N Z - d_1 N] dt + \\sigma_2(N - N^*) d\\xi_2',
      'dZ = \\left[s Z\\left(1 - \\frac{Z}{k_2}\\right) - \\beta N Z - d_2 Z\\right] dt + \\sigma_3(Z - Z^*) d\\xi_3'
    ],
    explainer: `
### Research Feature: Cancer Self-Remission
Explains the medical phenomenon of spontaneous cancer remission:
- When cytotoxic T-lymphocytes (CTLs) hunt tumor cells, natural metabolic fluctuations act as multiplicative noise around interior equilibrium $E_3$.
- **Theorem 6.3.6.2:** If noise intensities stay below analytical thresholds $(\\sigma_1 < 3.68)$, the system exhibits asymptotic mean square stability $\\implies$ transition from macro-tumor focus to harmless micro-focus!
`,
    drift: (state, t, params) => {
      const k1 = 0.8;
      const k2 = 0.7;
      const s = 0.8;
      const d1 = 0.02;
      const d2 = 0.03;

      const dM = params.q + params.r * state.M * (1 - state.M / k1) - params.alpha * state.M * state.N;
      const dN = params.beta * state.N * state.Z - d1 * state.N;
      const dZ = s * state.Z * (1 - state.Z / k2) - params.beta * state.N * state.Z - d2 * state.Z;
      return { M: dM, N: dN, Z: dZ };
    },
    diffusion: (state, t, params) => ({
      M: params.sigma1 * 0.1 * Math.abs(state.M - 2.64),
      N: 0.005 * Math.abs(state.N - 1.5),
      Z: 0.005 * Math.abs(state.Z - 0.5)
    })
  }
];
