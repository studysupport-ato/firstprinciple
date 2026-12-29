// MATH 251 course board: lessons grouped by family (heading) and by equation type (row).
// Each tile is a day id with a short name and a one-line hint. Ids not yet published show as "Coming soon".
export type BoardTile = { id?: string; name: string; hint: string };
export type BoardRow = { label: string; tiles: BoardTile[] };
export type BoardFamily = { heading: string; week: string; rows: BoardRow[] };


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
      {
        label: "Integrate and separate",
        tiles: [
          { id: "math251-w2-direct", name: "Direct integration", hint: "dy/dx = f(x)" },
          { id: "math251-w2-sep", name: "Separable", hint: "split and integrate" },
          { id: "math251-w2-sep-ivp", name: "With a starting value", hint: "find C" },
          { id: "math251-w2-sep-app", name: "Growth, decay, cooling", hint: "separable in real life" },
        ],
      },
      {
        label: "Homogeneous",
        tiles: [
          { id: "math251-w2-hom-sub", name: "Where y = vx comes from", hint: "one power everywhere" },
          { id: "math251-w2-hom-solve", name: "Solving", hint: "becomes separable" },
          { id: "math251-w2-reducible", name: "Reducible", hint: "shift the origin" },
        ],
      },
      {
        label: "Linear",
        tiles: [
          { id: "math251-w2-lin-if", name: "The integrating factor", hint: "μ = e^∫P" },
          { id: "math251-w2-lin-solve", name: "The recipe", hint: "d(μy) = μQ" },
          { id: "math251-w2-lin-app", name: "Tank and LR circuit", hint: "linear in real life" },
        ],
      },
      {
        label: "Substitutions",
        tiles: [
          { id: "math251-w2-bern-sub", name: "Bernoulli", hint: "z = y^(1−n)" },
          { id: "math251-w2-bern-solve", name: "Bernoulli examples", hint: "and logistic growth" },
          { id: "math251-w2-riccati", name: "Riccati", hint: "y = y₁ + 1/v" },
        ],
      },
      {
        label: "Exact",
        tiles: [
          { id: "math251-w2-exact-meaning", name: "What exact means", hint: "M = Fx, N = Fy" },
          { id: "math251-w2-exact-solve", name: "Integrating back", hint: "find F = C" },
          { id: "math251-w2-nonexact", name: "Not exact", hint: "find μ(x) or μ(y)" },
        ],
      },
      {
        label: "Putting it together",
        tiles: [
          { id: "math251-w2-mixed", name: "Mixed practice", hint: "spot it, then solve it" },
          { id: "math251-w2-falling", name: "Falling object", hint: "terminal velocity" },
        ],
      },
    ],
  },
  {
    heading: "Higher order: homogeneous",
    week: "Week 3",
    rows: [
      {
        label: "The idea",
        tiles: [
          { id: "math251-w3-intro", name: "Second-order linear", hint: "solutions add up" },
          { id: "math251-w3-aux", name: "Why e^(mx)", hint: "the auxiliary equation" },
        ],
      },
      {
        label: "The roots",
        tiles: [
          { id: "math251-w3-distinct", name: "Distinct roots", hint: "two exponentials" },
          { id: "math251-w3-repeated", name: "Repeated root", hint: "add an x" },
          { id: "math251-w3-complex", name: "Complex roots", hint: "waves in an envelope" },
          { id: "math251-w3-higher", name: "Third order and higher", hint: "more roots, same rules" },
        ],
      },
      {
        label: "Initial values",
        tiles: [
          { id: "math251-w3-ivp", name: "Initial values", hint: "find both constants" },
        ],
      },
    ],
  },
  {
    heading: "Higher order: non-homogeneous",
    week: "Week 3",
    rows: [
      {
        label: "The structure",
        tiles: [
          { id: "math251-w3-nonhom", name: "y = yc + yp", hint: "complementary plus particular" },
        ],
      },
      {
        label: "D-operator",
        tiles: [
          { id: "math251-w3-dop-exp", name: "D-operator: e^(ax)", hint: "put D = a" },
          { id: "math251-w3-dop-trig", name: "D-operator: sin and cos", hint: "D² → −a²" },
          { id: "math251-w3-dop-poly", name: "D-operator: polynomials", hint: "series and the shift rule" },
        ],
      },
      {
        label: "Undetermined coefficients",
        tiles: [
          { id: "math251-w3-uc", name: "Undetermined coefficients", hint: "match the push" },
          { id: "math251-w3-uc-mod", name: "The modification rule", hint: "multiply by x" },
        ],
      },
      {
        label: "Variation of parameters",
        tiles: [
          { id: "math251-w3-wronskian", name: "The Wronskian", hint: "are they independent?" },
          { id: "math251-w3-vop", name: "Variation of parameters", hint: "works for any g" },
        ],
      },
      {
        label: "Applications",
        tiles: [
          { id: "math251-w3-spring", name: "Spring and mass", hint: "swing and die away" },
          { id: "math251-w3-rlc", name: "RLC circuit", hint: "charge that swings" },
          { id: "math251-rlc", name: "RLC simulator", hint: "your interactive circuit" },
        ],
      },
      {
        label: "Putting it together",
        tiles: [
          { id: "math251-w3-mixed", name: "Mixed practice", hint: "pick the method" },
        ],
      },
    ],
  },
  {
    heading: "Systems",
    week: "Week 4",
    rows: [
      {
        label: "Setting up",
        tiles: [
          { id: "math251-w4-matrix", name: "Matrix form", hint: "X′ = AX" },
          { id: "math251-w4-eigen", name: "Eigenvalues", hint: "a top-up" },
        ],
      },
      {
        label: "Solving",
        tiles: [
          { id: "math251-w4-real", name: "Real eigenvalues", hint: "two exponentials" },
          { id: "math251-w4-complex", name: "Complex eigenvalues", hint: "loops and spirals" },
          { id: "math251-w4-repeated", name: "Repeated eigenvalue", hint: "add a t" },
          { id: "math251-w4-nonhom", name: "Non-homogeneous", hint: "add the push" },
        ],
      },
      {
        label: "Applications",
        tiles: [
          { id: "math251-w4-hemo", name: "Hemodialysis", hint: "cleaning the blood" },
          { id: "math251-w4-predprey", name: "Predator and prey", hint: "two populations" },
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
          { id: "math251-w5-def", name: "The definition", hint: "the integral" },
          { id: "math251-w5-table", name: "The table", hint: "and linearity" },
          { id: "math251-w5-shift", name: "First shift", hint: "e^(at) moves s" },
          { id: "math251-w5-deriv", name: "Derivatives", hint: "y′ becomes sY" },
        ],
      },
      {
        label: "Going back",
        tiles: [
          { id: "math251-w5-inverse", name: "The inverse", hint: "complete the square" },
          { id: "math251-w5-pf", name: "Partial fractions", hint: "cover-up" },
        ],
      },
      {
        label: "Solving",
        tiles: [
          { id: "math251-w5-ivp", name: "Initial values", hint: "algebra, then back" },
          { id: "math251-w5-step", name: "Step functions", hint: "the second shift" },
          { id: "math251-w5-switched", name: "Switched inputs", hint: "on and off" },
        ],
      },
    ],
  },
];

export const COURSE_BOARDS: Record<string, BoardFamily[]> = { "math-251": MATH251_BOARD };
