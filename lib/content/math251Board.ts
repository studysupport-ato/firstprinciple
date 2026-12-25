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
          { id: "math251-w0-intro", name: "Start here", hint: "how strong is your integration?" },
          { id: "math251-w0-sincos", name: "Sine and cosine", hint: "the arrow and its reverse" },
          { id: "math251-w0-tan", name: "Two rows", hint: "tan, sec, cot, cosec" },
          { id: "math251-w0-sqprod", name: "Rows backwards", hint: "their integrals" },
          { id: "math251-w0-powers", name: "Powers", hint: "down-and-off, up-and-under" },
          { id: "math251-w0-oneoverx", name: "1/x", hint: "the gap: ln|x|" },
          { id: "math251-w0-exp", name: "Exponentials", hint: "eˣ and aˣ" },
          { id: "math251-w0-chain", name: "Chain rule", hint: "something inside" },
          { id: "math251-w0-logs", name: "Top over bottom", hint: "ln of the bottom" },
          { id: "math251-w0-squares", name: "Trig squares", hint: "identity swaps" },
          { id: "math251-w0-parts", name: "By parts", hint: "products" },
          { id: "math251-w0-fractions", name: "Split fractions", hint: "cover-up trick" },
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
          { id: "math251-w1-rate", name: "Change", hint: "a derivative in an equation" },
          { id: "math251-w1-variables", name: "Variables", hint: "who depends on whom" },
        ],
      },
      {
        label: "Sorting them",
        tiles: [
          { id: "math251-w1-ode-pde", name: "ODE or PDE", hint: "count the bottoms" },
          { id: "math251-w1-order", name: "Order and degree", hint: "highest derivative" },
          { id: "math251-w1-linear", name: "Linear", hint: "the three rules" },
          { id: "math251-w1-homogeneous", name: "Homogeneous", hint: "two meanings" },
        ],
      },
      {
        label: "Working with them",
        tiles: [
          { id: "math251-w1-forms", name: "Two forms", hint: "standard and differential" },
          { id: "math251-w1-solutions", name: "Solutions", hint: "general, particular, IVP" },
          { id: "math251-w1-forming", name: "Forming", hint: "eliminate constants" },
          { id: "math251-w1-ladder", name: "Spotting", hint: "which type is it?" },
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
