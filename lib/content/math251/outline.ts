/**
 * MATH 251 (Differential Equations) outline.
 *
 * One entry per Day. `skeleton.ts` turns each entry into a Lesson with the same
 * steps as the MATH 151 lessons. Anything the lecturer still has to write starts
 * with "TO FILL:". Examples use letters instead of numbers so that they apply to
 * every engineering programme; `appliesTo` lists where the same equation turns up.
 */
export interface DayOutline {
  slug: string;
  title: string;
  description: string;
  objectives: string[];
  /** Points to explain in step 1. */
  cover: string[];
  /** Display maths for step 2, one entry per line so that it fits on a phone. */
  form: string[];
  /** Solution procedure for step 3. */
  method: string[];
  example: { title: string; prompt: string; answer: string };
  appliesTo: string;
  /** What the concept check should test. */
  check: string;
}

export interface WeekOutline {
  chapterId: string;
  title: string;
  description: string;
  days: DayOutline[];
}

const r = String.raw;

export const math251Outline: WeekOutline[] = [
  {
    chapterId: "classification-of-equations",
    title: "Classification of Differential Equations",
    description: "ODE or PDE, order and degree, linearity, and homogeneity.",
    days: [
      {
        slug: "ode-vs-pde",
        title: "ODEs and PDEs",
        description: "Tell ordinary and partial differential equations apart by their independent variables.",
        objectives: ["Define a differential equation.", "Identify the dependent and independent variables.", "Decide whether an equation is an ODE or a PDE."],
        cover: ["What a differential equation is", "Dependent and independent variables", "Ordinary and partial derivatives"],
        form: [r`\underbrace{F\left(t, y, \frac{dy}{dt}, \dots\right) = 0}_{\text{ODE}}`, r`\underbrace{F\left(x, t, u, \frac{\partial u}{\partial x}, \frac{\partial u}{\partial t}, \dots\right) = 0}_{\text{PDE}}`],
        method: ["Find the quantity being differentiated.", "Count the independent variables it is differentiated with respect to.", "One variable means ODE; two or more mean PDE."],
        example: {
          title: "Sorting four models",
          prompt: r`Classify each as an ODE or a PDE: (i) $m\frac{d^2y}{dt^2} + c\frac{dy}{dt} + ky = F(t)$, (ii) $\frac{\partial u}{\partial t} = \alpha\frac{\partial^2 u}{\partial x^2}$, (iii) $\frac{dN}{dt} = -\lambda N$, (iv) $\frac{\partial^2 u}{\partial x^2} + \frac{\partial^2 u}{\partial y^2} = 0$.`,
          answer: "(i) ODE, (ii) PDE, (iii) ODE, (iv) PDE.",
        },
        appliesTo: "vibration and circuits (i), heat and mass diffusion (ii), decay and first-order reactions (iii), steady-state fields (iv)",
        check: "choosing the PDE from a list of four equations",
      },
      {
        slug: "order-and-degree",
        title: "Order and Degree",
        description: "Read the order and degree of an equation, clearing radicals and fractions first.",
        objectives: ["State the order of a differential equation.", "Clear radicals and fractions from the derivatives.", "State the degree when it is defined."],
        cover: ["Order as the highest derivative", "Degree as the power of that derivative", "When the degree is not defined"],
        form: [r`\left(\frac{d^n y}{dx^n}\right)^{m} + \dots = 0 \quad\Rightarrow\quad \text{order } n,\ \text{degree } m`],
        method: ["Find the highest derivative. Its order is the order of the equation.", "Make the equation a polynomial in its derivatives.", "Read the power of the highest derivative. That is the degree."],
        example: {
          title: "Clearing a radical first",
          prompt: r`State the order and degree of (i) $\left(\frac{d^2y}{dx^2}\right)^3 + \left(\frac{dy}{dx}\right)^4 + y = 0$ and (ii) $\frac{d^2y}{dx^2} = k\sqrt{1 + \left(\frac{dy}{dx}\right)^2}$, where $k \neq 0$.`,
          answer: "(i) order 2, degree 3. (ii) order 2, degree 2, after squaring both sides.",
        },
        appliesTo: "hanging cables (ii), beam bending, and any model where the number of initial conditions must match the order",
        check: "the degree of an equation that contains a radical",
      },
      {
        slug: "linearity",
        title: "Linear and Nonlinear Equations",
        description: "Test whether the unknown function and its derivatives appear linearly.",
        objectives: ["State the general linear form.", "Spot the terms that make an equation nonlinear.", "Explain why linearity matters for choosing a method."],
        cover: ["What linear means for $y$ and its derivatives", "Coefficients may depend on the independent variable", "Superposition"],
        form: [r`a_n(x)\frac{d^n y}{dx^n} + \dots + a_1(x)\frac{dy}{dx} + a_0(x)\,y = g(x)`],
        method: ["Check that $y$ and its derivatives appear only to the first power.", "Check that they are not multiplied together.", "Check that none sits inside another function, such as $\\sin y$ or $e^y$."],
        example: {
          title: "Linear or not?",
          prompt: r`Classify each as linear or nonlinear: (i) $a(t)y'' + b(t)y' + c(t)y = g(t)$, (ii) $\theta'' + k\sin\theta = 0$, (iii) $y' = ry\left(1 - \frac{y}{M}\right)$.`,
          answer: r`(i) linear, (ii) nonlinear because of $\sin\theta$, (iii) nonlinear because of $y^2$.`,
        },
        appliesTo: "forced vibration and circuits (i), pendulum motion (ii), growth with a limit (iii)",
        check: "naming the term that makes an equation nonlinear",
      },
      {
        slug: "homogeneity",
        title: "Homogeneous and Non-homogeneous Equations",
        description: "Separate the two meanings of the word homogeneous before the solution methods begin.",
        objectives: ["Identify homogeneous and non-homogeneous linear equations.", "Recognise a first-order equation of homogeneous type.", "Classify an equation fully."],
        cover: ["Linear equations: is the right-hand side zero?", "First-order equations: does $y/x$ appear alone?", "Forcing terms"],
        form: [r`L[y] = 0 \ \text{(homogeneous)}`, r`L[y] = g(x) \neq 0 \ \text{(non-homogeneous)}`, r`\frac{dy}{dx} = F\left(\frac{y}{x}\right)`],
        method: ["If the equation is linear, move every term in $y$ to the left.", "Zero on the right means homogeneous; anything else means non-homogeneous.", "If it is first order, also test whether it can be written in terms of $y/x$."],
        example: {
          title: "Two meanings, one word",
          prompt: r`Classify (i) $y'' + py' + qy = 0$, (ii) $y'' + py' + qy = g(t)$ with $g \neq 0$, (iii) $\frac{dy}{dx} = \frac{x^2 + y^2}{xy}$.`,
          answer: r`(i) linear homogeneous, (ii) linear non-homogeneous, (iii) homogeneous type, since it equals $\frac{x}{y} + \frac{y}{x}$.`,
        },
        appliesTo: "free response against forced response in any structure, circuit, or process",
        check: "full classification of one equation: type, order, degree, linearity, homogeneity",
      },
    ],
  },
  {
    chapterId: "first-order-equations",
    title: "First-Order Differential Equations",
    description: "Separable, homogeneous, linear, Bernoulli, exact, and non-exact equations.",
    days: [
      {
        slug: "separable",
        title: "Separable Equations",
        description: "Move each variable to its own side and integrate.",
        objectives: ["Recognise a separable equation.", "Separate and integrate both sides.", "Use an initial condition to find the constant."],
        cover: ["What separable means", "Constant of integration", "Solutions lost when dividing"],
        form: [r`\frac{dy}{dx} = g(x)\,h(y) \quad\Rightarrow\quad \int \frac{dy}{h(y)} = \int g(x)\,dx`],
        method: ["Write the right-hand side as a product $g(x)h(y)$.", "Separate the variables.", "Integrate both sides and add one constant.", "Apply the initial condition."],
        example: {
          title: "Approach to a steady value",
          prompt: r`Solve $\frac{dy}{dt} = -k(y - y_e)$ with $y(0) = y_0$, where $k > 0$ and $y_e$ are constants.`,
          answer: r`$y(t) = y_e + (y_0 - y_e)e^{-kt}$`,
        },
        appliesTo: "cooling of a body, charging a capacitor, mixing in a tank, and drug clearance",
        check: "choosing the correctly separated form of an equation",
      },
      {
        slug: "homogeneous-substitution",
        title: "Homogeneous Equations and y = vx",
        description: "Turn a homogeneous first-order equation into a separable one with y = vx.",
        objectives: ["Test a first-order equation for homogeneity.", "Substitute $y = vx$.", "Return to the original variables."],
        cover: ["Homogeneous functions of the same degree", "Why $y = vx$ works", "The product rule for $dy/dx$"],
        form: [r`y = vx`, r`\frac{dy}{dx} = v + x\frac{dv}{dx}`, r`x\frac{dv}{dx} = F(v) - v`],
        method: ["Write the equation as $dy/dx = F(y/x)$.", "Substitute $y = vx$ and $dy/dx = v + x\\,dv/dx$.", "Separate $v$ and $x$, then integrate.", "Replace $v$ with $y/x$."],
        example: {
          title: "A ratio-dependent slope",
          prompt: r`Solve $\frac{dy}{dx} = \frac{x^2 + y^2}{xy}$.`,
          answer: r`$y^2 = 2x^2\left(\ln|x| + C\right)$`,
        },
        appliesTo: "curves whose slope depends only on direction from the origin, such as reflector shapes and flow lines",
        check: "the separable equation obtained after substituting $y = vx$",
      },
      {
        slug: "integrating-factor",
        title: "Linear Equations and the Integrating Factor",
        description: "Multiply by an integrating factor so that the left side becomes one derivative.",
        objectives: ["Write an equation in standard linear form.", "Find the integrating factor.", "Separate the transient part from the steady part."],
        cover: ["Standard form", "Where the integrating factor comes from", "Transient and steady response"],
        form: [r`\frac{dy}{dx} + P(x)\,y = Q(x)`, r`\mu = e^{\int P\,dx}`, r`\mu y = \int \mu Q\,dx + C`],
        method: ["Divide so that the coefficient of $dy/dx$ is 1.", "Compute $\\mu = e^{\\int P\\,dx}$.", "Multiply through and write the left side as $(\\mu y)'$.", "Integrate and solve for $y$."],
        example: {
          title: "First-order system with a decaying input",
          prompt: r`Solve $\frac{dy}{dt} + ay = be^{-ct}$ with $y(0) = y_0$, where $a \neq c$.`,
          answer: r`$y(t) = \frac{b}{a - c}e^{-ct} + \left(y_0 - \frac{b}{a - c}\right)e^{-at}$`,
        },
        appliesTo: "R-L and R-C circuits, tanks with changing inflow, heating with a fading source, and pollutant levels",
        check: "the integrating factor of an equation not yet in standard form",
      },
      {
        slug: "bernoulli",
        title: "Bernoulli Equations",
        description: "Use a substitution to make a Bernoulli equation linear.",
        objectives: ["Recognise the Bernoulli form.", "Choose the substitution $v = y^{1-n}$.", "Solve the linear equation that results."],
        cover: ["The Bernoulli form", "Why $n = 0$ and $n = 1$ are already linear", "The substitution"],
        form: [r`\frac{dy}{dx} + P(x)\,y = Q(x)\,y^n`, r`v = y^{1-n}`, r`\frac{dv}{dx} + (1-n)P\,v = (1-n)Q`],
        method: ["Identify $P$, $Q$, and $n$.", "Divide by $y^n$ and substitute $v = y^{1-n}$.", "Solve the linear equation for $v$.", "Return to $y$."],
        example: {
          title: "Growth with a limit",
          prompt: r`Solve $\frac{dy}{dt} = ry - sy^2$ with $y(0) = y_0 > 0$, where $r, s > 0$.`,
          answer: r`$y(t) = \frac{r y_0}{s y_0 + (r - s y_0)e^{-rt}}$, which approaches $\frac{r}{s}$.`,
        },
        appliesTo: "population and biomass growth, autocatalytic reactions, technology adoption, and motion with drag",
        check: "the substitution needed for a given value of $n$",
      },
      {
        slug: "exact",
        title: "Exact Equations",
        description: "Test for exactness and recover the potential function.",
        objectives: ["Apply the exactness test.", "Find the potential function.", "Write the implicit solution."],
        cover: ["Total differentials", "The exactness test", "Potential functions"],
        form: [r`M\,dx + N\,dy = 0`, r`\frac{\partial M}{\partial y} = \frac{\partial N}{\partial x}`, r`F(x, y) = C`],
        method: ["Identify $M$ and $N$ and check $M_y = N_x$.", "Integrate $M$ with respect to $x$ and add $h(y)$.", "Differentiate with respect to $y$ and compare with $N$ to find $h$.", "Write $F(x, y) = C$."],
        example: {
          title: "Recovering a potential",
          prompt: r`Solve $(2axy + b)\,dx + (ax^2 + 2cy)\,dy = 0$, where $a, b, c$ are constants.`,
          answer: r`$ax^2y + bx + cy^2 = C$`,
        },
        appliesTo: "conservative force fields, electric potential, stream functions, and thermodynamic state functions",
        check: "deciding which of four equations is exact",
      },
      {
        slug: "non-exact",
        title: "Non-exact Equations",
        description: "Find an integrating factor that makes the equation exact.",
        objectives: ["Show that an equation is not exact.", "Find an integrating factor in $x$ or in $y$ alone.", "Solve the exact equation that results."],
        cover: ["Why some equations fail the test", "Integrating factor in $x$ only", "Integrating factor in $y$ only"],
        form: [r`\mu(x) = \exp\int \frac{M_y - N_x}{N}\,dx`, r`\text{or}`, r`\mu(y) = \exp\int \frac{N_x - M_y}{M}\,dy`],
        method: ["Compute $M_y - N_x$.", "Divide by $N$. If only $x$ remains, use $\\mu(x)$.", "Otherwise divide $N_x - M_y$ by $M$. If only $y$ remains, use $\\mu(y)$.", "Multiply through, recheck exactness, and solve."],
        example: {
          title: "Making an equation exact",
          prompt: r`Solve $(3xy + y^2)\,dx + (x^2 + xy)\,dy = 0$.`,
          answer: r`$\mu = x$, and $x^3y + \frac{1}{2}x^2y^2 = C$`,
        },
        appliesTo: "turning a path-dependent quantity into a state function, as entropy does for heat in thermodynamics",
        check: "the integrating factor of a given non-exact equation",
      },
    ],
  },
  {
    chapterId: "higher-order-linear-equations",
    title: "Higher-Order Linear Differential Equations",
    description: "The auxiliary equation, initial value problems, undetermined coefficients, and variation of parameters.",
    days: [
      {
        slug: "auxiliary-real-roots",
        title: "The Auxiliary Equation: Real Distinct Roots",
        description: "Replace the differential equation with a polynomial and solve for real, different roots.",
        objectives: ["Form the auxiliary equation.", "Write the general solution for real distinct roots.", "Extend the pattern to higher order."],
        cover: ["Trying $y = e^{mt}$", "The auxiliary equation", "Linear independence of the solutions"],
        form: [r`ay'' + by' + cy = 0 \ \Rightarrow\ am^2 + bm + c = 0`, r`y = C_1e^{m_1t} + C_2e^{m_2t}`],
        method: ["Substitute $y = e^{mt}$ to get the auxiliary equation.", "Find the roots.", "Write one exponential for each distinct root."],
        example: {
          title: "Two different rates",
          prompt: r`Solve $y'' - (\alpha + \beta)y' + \alpha\beta y = 0$, where $\alpha \neq \beta$ are real.`,
          answer: r`$y = C_1e^{\alpha t} + C_2e^{\beta t}$`,
        },
        appliesTo: "overdamped vibration, overdamped R-L-C circuits, and processes with a fast and a slow rate",
        check: "the general solution for a given pair of roots",
      },
      {
        slug: "auxiliary-repeated-roots",
        title: "The Auxiliary Equation: Repeated Roots",
        description: "Build the missing second solution when the roots are equal.",
        objectives: ["Recognise a repeated root.", "Explain where the extra factor $t$ comes from.", "Write the general solution."],
        cover: ["Why one exponential is not enough", "Reduction of order", "Critical damping"],
        form: [r`b^2 - 4ac = 0 \ \Rightarrow\ y = (C_1 + C_2t)e^{mt}`],
        method: ["Solve the auxiliary equation and note the multiplicity.", "Multiply by $t$ for each repetition.", "Add the solutions."],
        example: {
          title: "The critical case",
          prompt: r`Solve $y'' + 2ay' + a^2y = 0$, where $a$ is a constant.`,
          answer: r`$y = (C_1 + C_2t)e^{-at}$`,
        },
        appliesTo: "critically damped dampers, instruments, circuits, and control loops",
        check: "the general solution for a repeated root",
      },
      {
        slug: "auxiliary-complex-roots",
        title: "The Auxiliary Equation: Complex Roots",
        description: "Turn complex roots into real sines and cosines.",
        objectives: ["Find complex conjugate roots.", "Use Euler's formula to write a real solution.", "Read the decay rate and frequency from the roots."],
        cover: ["Complex conjugate roots", "Euler's formula", "Decay rate and frequency"],
        form: [r`m = \alpha \pm i\beta \ \Rightarrow\ y = e^{\alpha t}\left(C_1\cos\beta t + C_2\sin\beta t\right)`],
        method: ["Solve the auxiliary equation.", "Read off $\\alpha$ and $\\beta$.", "Write the solution with an exponential, a cosine, and a sine."],
        example: {
          title: "Damped oscillation",
          prompt: r`Solve $y'' + 2\zeta\omega y' + \omega^2y = 0$, where $0 < \zeta < 1$ and $\omega > 0$.`,
          answer: r`$y = e^{-\zeta\omega t}\left(C_1\cos\omega_dt + C_2\sin\omega_dt\right)$, where $\omega_d = \omega\sqrt{1 - \zeta^2}$.`,
        },
        appliesTo: "structures, vehicle suspension, R-L-C circuits, and feedback control",
        check: "matching roots to an oscillating or decaying response",
      },
      {
        slug: "initial-value-problems",
        title: "Initial Value Problems",
        description: "Use starting conditions to pick one solution from the general family.",
        objectives: ["State how many conditions an equation needs.", "Apply conditions to $y$ and $y'$.", "Interpret the constants found."],
        cover: ["One condition per order", "Differentiating before substituting", "Initial and boundary conditions"],
        form: [r`y'' + py' + qy = g(t)`, r`y(t_0) = y_0, \quad y'(t_0) = v_0`],
        method: ["Find the general solution.", "Differentiate it.", "Substitute the conditions and solve for the constants."],
        example: {
          title: "Undamped free motion",
          prompt: r`Solve $y'' + \omega^2y = 0$ with $y(0) = y_0$ and $y'(0) = v_0$, where $\omega > 0$.`,
          answer: r`$y = y_0\cos\omega t + \frac{v_0}{\omega}\sin\omega t$`,
        },
        appliesTo: "a mass released from a known position and speed, or a circuit with known starting charge and current",
        check: "the constants for a given pair of initial conditions",
      },
      {
        slug: "undetermined-coefficients",
        title: "Undetermined Coefficients",
        description: "Guess the shape of a particular solution from the shape of the forcing term.",
        objectives: ["Split a solution into complementary and particular parts.", "Choose a trial solution.", "Modify the trial when it repeats the complementary solution."],
        cover: ["Complementary and particular solutions", "Table of trial solutions", "The modification rule and resonance"],
        form: [r`y = y_c + y_p`, r`g(t) \in \left\{P_n(t),\ e^{at},\ \cos bt,\ \sin bt,\ \text{sums and products}\right\}`],
        method: ["Find $y_c$.", "Choose a trial $y_p$ from the form of $g(t)$.", "Multiply by $t$ if the trial repeats part of $y_c$.", "Substitute and match coefficients."],
        example: {
          title: "Periodic forcing away from resonance",
          prompt: r`Find a particular solution of $y'' + \omega^2y = F\cos\gamma t$, where $\gamma \neq \pm\omega$.`,
          answer: r`$y_p = \frac{F}{\omega^2 - \gamma^2}\cos\gamma t$`,
        },
        appliesTo: "machines on foundations, wind and traffic loading, and a.c. circuits",
        check: "the correct trial solution when the forcing repeats $y_c$",
      },
      {
        slug: "variation-of-parameters",
        title: "Variation of Parameters and the Wronskian",
        description: "Find a particular solution when guessing the form does not work.",
        objectives: ["Compute the Wronskian.", "Use it to test linear independence.", "Apply the variation of parameters formula."],
        cover: ["The Wronskian", "Linear independence", "When undetermined coefficients fails"],
        form: [r`W = \begin{vmatrix} y_1 & y_2 \\ y_1' & y_2' \end{vmatrix}`, r`y_p = -y_1\int \frac{y_2\,g}{W}\,dt + y_2\int \frac{y_1\,g}{W}\,dt`],
        method: ["Divide so that the coefficient of $y''$ is 1.", "Find $y_1$ and $y_2$ from the homogeneous equation.", "Compute $W$ and check that it is not zero.", "Integrate and assemble $y_p$."],
        example: {
          title: "A forcing term outside the table",
          prompt: r`Find a particular solution of $y'' + \omega^2y = \sec\omega t$ for $|\omega t| < \frac{\pi}{2}$, where $\omega > 0$.`,
          answer: r`$W = \omega$, and $y_p = \frac{1}{\omega^2}\cos\omega t\,\ln(\cos\omega t) + \frac{t}{\omega}\sin\omega t$`,
        },
        appliesTo: "any linear system with an irregular input, including measured or piecewise loads",
        check: "the Wronskian of two given functions",
      },
    ],
  },
  {
    chapterId: "systems-of-first-order-equations",
    title: "Systems of First-Order Differential Equations",
    description: "Matrix form, homogeneous and non-homogeneous systems, hemodialysis, and predator-prey.",
    days: [
      {
        slug: "matrix-form",
        title: "Systems in Matrix Form",
        description: "Write coupled equations, and higher-order equations, as one matrix equation.",
        objectives: ["Write a system as $\\mathbf{x}' = A\\mathbf{x} + \\mathbf{g}$.", "Convert a higher-order equation into a first-order system.", "Identify the state variables."],
        cover: ["Coupled quantities", "State variables", "Matrix notation"],
        form: [r`\mathbf{x}'(t) = A\,\mathbf{x}(t) + \mathbf{g}(t)`, r`\mathbf{x}(t_0) = \mathbf{x}_0`],
        method: ["Name one state variable for each unknown.", "Write one first-order equation for each state variable.", "Collect the coefficients into $A$ and the inputs into $\\mathbf{g}$."],
        example: {
          title: "From second order to a system",
          prompt: r`Write $y'' + ay' + by = f(t)$ in matrix form using $x_1 = y$ and $x_2 = y'$.`,
          answer: r`$\begin{pmatrix} x_1 \\ x_2 \end{pmatrix}' = \begin{pmatrix} 0 & 1 \\ -b & -a \end{pmatrix}\begin{pmatrix} x_1 \\ x_2 \end{pmatrix} + \begin{pmatrix} 0 \\ f(t) \end{pmatrix}$`,
        },
        appliesTo: "multi-storey frames, multi-loop circuits, connected tanks, and state-space control",
        check: "the coefficient matrix of a given pair of equations",
      },
      {
        slug: "homogeneous-systems",
        title: "Homogeneous Systems",
        description: "Solve x' = Ax with eigenvalues and eigenvectors.",
        objectives: ["Find the eigenvalues and eigenvectors of $A$.", "Write the general solution.", "Describe the long-term behaviour from the eigenvalues."],
        cover: ["Trying $\\mathbf{x} = \\mathbf{v}e^{\\lambda t}$", "Real, repeated, and complex eigenvalues", "Stability"],
        form: [r`\det(A - \lambda I) = 0`, r`\mathbf{x} = C_1\mathbf{v}_1e^{\lambda_1t} + C_2\mathbf{v}_2e^{\lambda_2t}`],
        method: ["Solve $\\det(A - \\lambda I) = 0$.", "Find an eigenvector for each eigenvalue.", "Combine them into the general solution.", "Apply initial conditions."],
        example: {
          title: "Two identical coupled units",
          prompt: r`Solve $\mathbf{x}' = \begin{pmatrix} -a & b \\ b & -a \end{pmatrix}\mathbf{x}$, where $a > b > 0$.`,
          answer: r`$\mathbf{x} = C_1\begin{pmatrix} 1 \\ 1 \end{pmatrix}e^{-(a - b)t} + C_2\begin{pmatrix} 1 \\ -1 \end{pmatrix}e^{-(a + b)t}$`,
        },
        appliesTo: "two rooms exchanging heat, two connected tanks, and two coupled circuits",
        check: "stability read from the signs of the eigenvalues",
      },
      {
        slug: "non-homogeneous-systems",
        title: "Non-homogeneous Systems",
        description: "Add a particular solution for the external input.",
        objectives: ["Split the solution into homogeneous and particular parts.", "Find the steady state for a constant input.", "Use variation of parameters for a general input."],
        cover: ["Constant input and steady state", "The fundamental matrix", "Variation of parameters for systems"],
        form: [r`\mathbf{x} = \mathbf{x}_h + \mathbf{x}_p`, r`\mathbf{x}_p = \Phi(t)\int \Phi^{-1}(t)\,\mathbf{g}(t)\,dt`],
        method: ["Solve $\\mathbf{x}' = A\\mathbf{x}$ first.", "For a constant $\\mathbf{g}$ and invertible $A$, use $\\mathbf{x}_p = -A^{-1}\\mathbf{g}$.", "For other inputs, use the fundamental matrix.", "Add the parts and apply initial conditions."],
        example: {
          title: "Constant input to one unit",
          prompt: r`Find the steady state of $\mathbf{x}' = \begin{pmatrix} -a & b \\ b & -a \end{pmatrix}\mathbf{x} + \begin{pmatrix} q \\ 0 \end{pmatrix}$, where $a > b > 0$ and $q$ is constant.`,
          answer: r`$\mathbf{x}_p = \frac{q}{a^2 - b^2}\begin{pmatrix} a \\ b \end{pmatrix}$`,
        },
        appliesTo: "a heater in one of two rooms, inflow to one of two tanks, and a source in one circuit loop",
        check: "the steady state of a system with constant input",
      },
      {
        slug: "hemodialysis",
        title: "Application: Hemodialysis",
        description: "Model the removal of waste from the body as exchange between two compartments.",
        objectives: ["Build a two-compartment model from a mass balance.", "Write the model in matrix form.", "Use the eigenvalues to explain why the waste always clears."],
        cover: ["Blood and tissue as two compartments", "Rate in minus rate out", "The clearance rate of the dialyser"],
        form: [r`\begin{aligned} x_1' &= -(k_{12} + k_e)x_1 + k_{21}x_2 \\ x_2' &= k_{12}x_1 - k_{21}x_2 \end{aligned}`],
        method: ["Draw the compartments and the flows.", "Write rate in minus rate out for each one.", "Put the model in matrix form.", "Find the eigenvalues and interpret them."],
        example: {
          title: "Does the waste always clear?",
          prompt: r`Here $x_1$ and $x_2$ are the amounts of waste in blood and tissue, $k_{12}$ and $k_{21}$ are transfer rates, and $k_e$ is the dialyser clearance rate, all positive. Show that both eigenvalues are real and negative.`,
          answer: r`The trace is $-(k_{12} + k_{21} + k_e) < 0$, the determinant is $k_{21}k_e > 0$, and the discriminant is $(k_{12} + k_e - k_{21})^2 + 4k_{12}k_{21} > 0$, so both eigenvalues are real and negative.`,
        },
        appliesTo: "any two-compartment exchange, including pollutant in a lake and its sediment, heat in a wall and a room, and solute in two tanks",
        check: "the meaning of the clearance rate in the model",
      },
      {
        slug: "predator-prey",
        title: "Application: Predator and Prey",
        description: "Study two interacting quantities with a nonlinear system.",
        objectives: ["Explain each term of the model.", "Find the equilibrium points.", "Linearise and describe the motion near equilibrium."],
        cover: ["Growth, loss, and interaction terms", "Equilibrium points", "Linearising with the Jacobian"],
        form: [r`\frac{dx}{dt} = ax - bxy`, r`\frac{dy}{dt} = -cy + dxy`, r`(a, b, c, d > 0)`],
        method: ["Set both derivatives to zero to find the equilibria.", "Compute the Jacobian at each one.", "Use the eigenvalues to describe the nearby motion.", "Sketch the phase plane."],
        example: {
          title: "Equilibria and cycles",
          prompt: r`Find the equilibrium points of the model and the eigenvalues at the one where both quantities are present.`,
          answer: r`$(0, 0)$ and $\left(\frac{c}{d}, \frac{a}{b}\right)$. At the second point $\lambda = \pm i\sqrt{ac}$, so the linearised motion is a cycle.`,
        },
        appliesTo: "fisheries and pest control, competing processes, and chemical reactions that oscillate",
        check: "the equilibrium point where both quantities are present",
      },
    ],
  },
  {
    chapterId: "laplace-transforms",
    title: "Laplace Transforms",
    description: "Definition, properties, inverse transforms, initial value problems, and step inputs.",
    days: [
      {
        slug: "laplace-definition",
        title: "Definition and Standard Transforms",
        description: "Define the Laplace transform and build the standard table.",
        objectives: ["State the definition.", "Derive simple transforms from the definition.", "Use the standard table and linearity."],
        cover: ["The defining integral", "Region of convergence", "Table of standard transforms"],
        form: [r`\mathcal{L}\{f(t)\} = F(s) = \int_0^\infty e^{-st}f(t)\,dt`],
        method: ["Write the defining integral.", "Integrate up to a finite limit.", "Take the limit and state the condition on $s$."],
        example: {
          title: "Transform of an exponential",
          prompt: r`Find $\mathcal{L}\{e^{at}\}$ from the definition, where $a$ is a real constant.`,
          answer: r`$\frac{1}{s - a}$, for $s > a$`,
        },
        appliesTo: "every linear model with constant coefficients, whatever the discipline",
        check: "one transform using the table and linearity",
      },
      {
        slug: "laplace-properties",
        title: "Shifting and Derivative Properties",
        description: "Extend the table with the first shifting theorem and the transform of a derivative.",
        objectives: ["Apply the first shifting theorem.", "Transform first and second derivatives.", "Explain how initial conditions enter."],
        cover: ["First shifting theorem", "Transform of $f'$ and $f''$", "Multiplication by $t$"],
        form: [r`\mathcal{L}\{e^{at}f(t)\} = F(s - a)`, r`\mathcal{L}\{f'\} = sF(s) - f(0)`, r`\mathcal{L}\{f''\} = s^2F(s) - sf(0) - f'(0)`],
        method: ["Identify the basic function in the table.", "Write its transform.", "Apply the property that matches the extra factor."],
        example: {
          title: "A decaying oscillation",
          prompt: r`Find $\mathcal{L}\{e^{-at}\cos\omega t\}$.`,
          answer: r`$\frac{s + a}{(s + a)^2 + \omega^2}$`,
        },
        appliesTo: "damped signals in structures, circuits, acoustics, and control",
        check: "one use of the first shifting theorem",
      },
      {
        slug: "inverse-laplace",
        title: "Inverse Transforms and Partial Fractions",
        description: "Return from s to t by splitting a fraction into table entries.",
        objectives: ["Split a rational function into partial fractions.", "Complete the square when needed.", "Read the inverse from the table."],
        cover: ["Linearity of the inverse", "Partial fractions", "Completing the square"],
        form: [r`f(t) = \mathcal{L}^{-1}\{F(s)\}`, r`F(s) = \frac{P(s)}{Q(s)} = \sum_i \frac{A_i}{s - s_i} \quad \text{(distinct roots)}`],
        method: ["Factor the denominator.", "Write the partial fractions and find the constants.", "Invert each term using the table."],
        example: {
          title: "Two real poles",
          prompt: r`Find $\mathcal{L}^{-1}\left\{\frac{1}{(s + a)(s + b)}\right\}$, where $a \neq b$.`,
          answer: r`$\frac{e^{-at} - e^{-bt}}{b - a}$`,
        },
        appliesTo: "two processes in series, such as two tanks, two filters, or absorption followed by clearance",
        check: "the partial fraction form for a given denominator",
      },
      {
        slug: "laplace-ivp",
        title: "Solving Initial Value Problems with Laplace",
        description: "Turn a differential equation into algebra, solve, and transform back.",
        objectives: ["Transform a whole equation with its initial conditions.", "Solve for $Y(s)$.", "Invert to get $y(t)$."],
        cover: ["Differential equation to algebra and back", "Initial conditions built in", "Comparison with the earlier methods"],
        form: [r`y'' + py' + qy = g(t) \ \Rightarrow\ Y(s) = \frac{G(s) + (s + p)y(0) + y'(0)}{s^2 + ps + q}`],
        method: ["Transform both sides.", "Substitute the initial conditions.", "Solve for $Y(s)$.", "Invert."],
        example: {
          title: "Constant input, any starting value",
          prompt: r`Use Laplace transforms to solve $y' + ay = b$ with $y(0) = y_0$, where $a \neq 0$.`,
          answer: r`$y(t) = \frac{b}{a} + \left(y_0 - \frac{b}{a}\right)e^{-at}$`,
        },
        appliesTo: "motor start-up, tank filling, heating, and circuit switching",
        check: "the expression for $Y(s)$ before inverting",
      },
      {
        slug: "step-functions",
        title: "Step Functions and Switched Inputs",
        description: "Model inputs that switch on or off with the unit step function.",
        objectives: ["Write a switched input with unit steps.", "Apply the second shifting theorem.", "Solve an equation with a delayed input."],
        cover: ["The unit step function", "Second shifting theorem", "Writing piecewise inputs with steps"],
        form: [r`\mathcal{L}\{f(t - T)\,u(t - T)\} = e^{-sT}F(s)`, r`T \geq 0`],
        method: ["Write the input with unit steps.", "Transform and solve for $Y(s)$.", "Invert the part without $e^{-sT}$.", "Shift the result by $T$."],
        example: {
          title: "An input switched on late",
          prompt: r`Solve $y' + ay = b\,u(t - T)$ with $y(0) = 0$, where $a \neq 0$ and $T > 0$.`,
          answer: r`$y(t) = \frac{b}{a}\left(1 - e^{-a(t - T)}\right)u(t - T)$`,
        },
        appliesTo: "a switch closing, a valve opening, a load applied suddenly, and a timed dose",
        check: "writing a piecewise input with unit steps",
      },
    ],
  },
];
