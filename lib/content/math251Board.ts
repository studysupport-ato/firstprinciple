// MATH 251 course board: lessons grouped by family (heading) and by equation type (row).
// Each tile is a day id with a short name and a one-line hint. Ids not yet published show as "Coming soon".
export type BoardTile = { id?: string; name: string; hint: string };
export type BoardRow = { label: string; tiles: BoardTile[] };
export type BoardFamily = { heading: string; week: string; rows: BoardRow[] };

const soon = (name: string, hint: string): BoardTile => ({ name, hint });

export const MATH251_BOARD: BoardFamily[] = [
  {
    heading: "Toolkit",
    week: "Week 0",
    rows: [
      {
        label: "Integration top-up",
        tiles: [
          { id: "math251-w0-intro", name: "Week 0 overview", hint: "the integrals you need" },
          { id: "math251-w0-sincos", name: "sin and cos", hint: "differentiate and integrate" },
          { id: "math251-w0-tan", name: "tan, sec, cot, cosec", hint: "their derivatives" },
          { id: "math251-w0-sqprod", name: "Integrals from the table", hint: "the derivative table backwards" },
          { id: "math251-w0-powers", name: "Power rule", hint: "xⁿ" },
          { id: "math251-w0-oneoverx", name: "1/x", hint: "gives ln|x|" },
          { id: "math251-w0-exp", name: "Exponentials", hint: "eˣ, eᵃˣ and aˣ" },
          { id: "math251-w0-chain", name: "Chain rule", hint: "a function inside another" },
          { id: "math251-w0-usub", name: "u-substitution", hint: "integrate a function inside another" },
          { id: "math251-w0-logs", name: "f′(x)/f(x)", hint: "ln of the bottom" },
          { id: "math251-w0-logs-trig", name: "tan, cot, sec, cosec", hint: "their integrals" },
          { id: "math251-w0-squares", name: "sin², cos², tan²", hint: "identity swaps" },
          { id: "math251-w0-parts", name: "By parts", hint: "with LIATE" },
          { id: "math251-w0-parts-table", name: "Tabular method", hint: "the D/I table" },
          { id: "math251-w0-fractions", name: "Partial fractions", hint: "split, then logs" },
          { id: "math251-w0-implicit", name: "Implicit and partial", hint: "for exact equations" },
        ],
      },
    ],
  },
  {
    heading: "Basics",
    week: "Week 1",
    rows: [
      {
        label: "What a DE is",
        tiles: [
          { id: "math251-w1-rate", name: "What a DE is", hint: "a derivative in an equation" },
          { id: "math251-w1-variables", name: "Variables", hint: "dependent and independent" },
        ],
      },
      {
        label: "Sorting them",
        tiles: [
          { id: "math251-w1-ode-pde", name: "ODEs and PDEs", hint: "count the bottoms" },
          { id: "math251-w1-order", name: "Order and degree", hint: "highest derivative" },
          { id: "math251-w1-linear", name: "Linear or not", hint: "the linearity test" },
        ],
      },
      {
        label: "Working with them",
        tiles: [
          { id: "math251-w1-forms", name: "Two forms", hint: "standard and differential" },
          { id: "math251-w1-solutions", name: "Solutions", hint: "general, particular, IVP, BVP" },
          { id: "math251-w1-forming", name: "Forming", hint: "eliminate constants" },
          { id: "math251-w1-ladder", name: "Which method?", hint: "spot the DE type" },
        ],
      },
    ],
  },
  {
    heading: "First order",
    week: "Week 2",
    rows: [
      { label: "Separable", tiles: [{ id: "math251-separable", name: "Separable", hint: "split and integrate" }] },
      { label: "Homogeneous", tiles: [{ id: "math251-homogeneous-substitution", name: "Homogeneous", hint: "put y = vx" }] },
      { label: "Reducible", tiles: [soon("Reducible", "shift the origin")] },
      { label: "Linear", tiles: [{ id: "math251-integrating-factor", name: "Linear", hint: "integrating factor" }] },
      { label: "Bernoulli", tiles: [{ id: "math251-bernoulli", name: "Bernoulli", hint: "z = y^(1−n)" }] },
      { label: "Riccati", tiles: [soon("Riccati", "y = y₁ + 1/v")] },
      { label: "Exact", tiles: [{ id: "math251-exact", name: "Exact", hint: "integrate back to F" }] },
      { label: "Not exact", tiles: [{ id: "math251-non-exact", name: "Not exact", hint: "find the factor" }] },
    ],
  },
  {
    heading: "Higher order: homogeneous",
    week: "Week 3",
    rows: [
      { label: "Distinct roots", tiles: [{ id: "math251-auxiliary-real-roots", name: "Distinct roots", hint: "two exponentials" }] },
      { label: "Repeated root", tiles: [{ id: "math251-auxiliary-repeated-roots", name: "Repeated root", hint: "add an x" }] },
      { label: "Complex roots", tiles: [{ id: "math251-auxiliary-complex-roots", name: "Complex roots", hint: "waves in an envelope" }] },
      { label: "Initial values", tiles: [{ id: "math251-initial-value-problems", name: "Initial values", hint: "find the constants" }] },
    ],
  },
  {
    heading: "Higher order: non-homogeneous",
    week: "Week 3",
    rows: [
      { label: "D-operator", tiles: [soon("D-operator", "1/f(D) acting on g")] },
      { label: "Undetermined coefficients", tiles: [{ id: "math251-undetermined-coefficients", name: "Undetermined coefficients", hint: "match the push" }] },
      { label: "Variation of parameters", tiles: [{ id: "math251-variation-of-parameters", name: "Variation of parameters", hint: "with the Wronskian" }] },
      { label: "Application", tiles: [{ id: "math251-rlc", name: "RLC circuit", hint: "the RLC circuit: charge that swings" }] },
    ],
  },
  {
    heading: "Systems",
    week: "Week 4",
    rows: [
      {
        label: "Solving",
        tiles: [
          { id: "math251-matrix-form", name: "Matrix form", hint: "X′ = AX" },
          { id: "math251-homogeneous-systems", name: "Homogeneous", hint: "eigenvalues" },
          { id: "math251-non-homogeneous-systems", name: "Non-homogeneous", hint: "add the push" },
        ],
      },
      {
        label: "Applications",
        tiles: [
          { id: "math251-hemodialysis", name: "Hemodialysis", hint: "cleaning the blood" },
          { id: "math251-predator-prey", name: "Predator and prey", hint: "two populations" },
        ],
      },
    ],
  },
  {
    heading: "Laplace",
    week: "Week 5",
    rows: [
      {
        label: "Transforms",
        tiles: [
          { id: "math251-laplace-definition", name: "The table", hint: "standard transforms" },
          { id: "math251-laplace-properties", name: "Properties", hint: "shifting and derivatives" },
          { id: "math251-inverse-laplace", name: "Going back", hint: "inverse, partial fractions" },
        ],
      },
      {
        label: "Solving",
        tiles: [
          { id: "math251-laplace-ivp", name: "Initial values", hint: "algebra, then back" },
          { id: "math251-step-functions", name: "Step functions", hint: "switched inputs" },
        ],
      },
    ],
  },
];

export const COURSE_BOARDS: Record<string, BoardFamily[]> = { "math-251": MATH251_BOARD };
