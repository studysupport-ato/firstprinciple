/**
 * Drawings for the differential equations topic cards, picked by words in the topic
 * title. Purely decorative. Returns null when no drawing fits the title.
 */

const GOLD = "#E9BC3A";
const FRAME = "h-full w-full opacity-60";

// Slopes of y' = k(L - y), and the solution that starts below L.
const SLOPE_MARKS =
  "M24.5 11.5L35.5 16.5M46.5 11.5L57.5 16.5M68.5 11.5L79.5 16.5M90.5 11.5L101.5 16.5M112.5 11.5L123.5 16.5M134.5 11.5L145.5 16.5M24.0 30.0L36.0 30.0M46.0 30.0L58.0 30.0M68.0 30.0L80.0 30.0M90.0 30.0L102.0 30.0M112.0 30.0L124.0 30.0M134.0 30.0L146.0 30.0M24.5 48.5L35.5 43.5M46.5 48.5L57.5 43.5M68.5 48.5L79.5 43.5M90.5 48.5L101.5 43.5M112.5 48.5L123.5 43.5M134.5 48.5L145.5 43.5M25.6 66.0L34.4 58.0M47.6 66.0L56.4 58.0M69.6 66.0L78.4 58.0M91.6 66.0L100.4 58.0M113.6 66.0L122.4 58.0M135.6 66.0L144.4 58.0M26.5 82.8L33.5 73.2M48.5 82.8L55.5 73.2M70.5 82.8L77.5 73.2M92.5 82.8L99.5 73.2M114.5 82.8L121.5 73.2M136.5 82.8L143.5 73.2";
const SLOPE_SOLUTION =
  "M20.0 85.0 L26.0 76.3 L32.0 69.0 L38.0 62.9 L44.0 57.7 L50.0 53.3 L56.0 49.7 L62.0 46.6 L68.0 44.0 L74.0 41.8 L80.0 39.9 L86.0 38.3 L92.0 37.0 L98.0 35.9 L104.0 35.0 L110.0 34.2 L116.0 33.5 L122.0 33.0 L128.0 32.5 L134.0 32.1 L140.0 31.8 L146.0 31.5";

// e^(-at) cos(bt) between its two envelopes.
const DAMPED_WAVE =
  "M14.0 10.0 L16.0 12.8 L18.0 18.2 L20.0 25.6 L22.0 34.4 L24.0 43.8 L26.0 53.0 L28.0 61.4 L30.0 68.5 L32.0 73.6 L34.0 76.7 L36.0 77.6 L38.0 76.4 L40.0 73.2 L42.0 68.5 L44.0 62.8 L46.0 56.4 L48.0 50.0 L50.0 44.0 L52.0 38.8 L54.0 34.8 L56.0 32.2 L58.0 31.1 L60.0 31.5 L62.0 33.2 L64.0 36.1 L66.0 39.9 L68.0 44.1 L70.0 48.5 L72.0 52.8 L74.0 56.6 L76.0 59.6 L78.0 61.7 L80.0 62.8 L82.0 62.9 L84.0 62.0 L86.0 60.2 L88.0 57.9 L90.0 55.0 L92.0 52.0 L94.0 49.0 L96.0 46.3 L98.0 44.1 L100.0 42.4 L102.0 41.4 L104.0 41.1 L106.0 41.5 L108.0 42.5 L110.0 44.0 L112.0 45.9 L114.0 47.9 L116.0 50.0 L118.0 51.9 L120.0 53.6 L122.0 54.9 L124.0 55.7 L126.0 56.1 L128.0 56.0 L130.0 55.4 L132.0 54.5 L134.0 53.3 L136.0 51.9 L138.0 50.5 L140.0 49.1 L142.0 47.9 L144.0 46.9 L146.0 46.2";
const ENVELOPE_TOP = "M14.0 10.0 L26.0 17.3 L38.0 23.2 L50.0 28.0 L62.0 32.0 L74.0 35.3 L86.0 38.0 L98.0 40.1 L110.0 41.9 L122.0 43.4 L134.0 44.6 L146.0 45.6";
const ENVELOPE_BOTTOM = "M14.0 90.0 L26.0 82.7 L38.0 76.8 L50.0 72.0 L62.0 68.0 L74.0 64.7 L86.0 62.0 L98.0 59.9 L110.0 58.1 L122.0 56.6 L134.0 55.4 L146.0 54.4";

// Closed predator-prey orbits around the equilibrium.
const ORBIT_INNER =
  "M60.0 69.2 L61.2 69.1 L62.5 69.0 L63.7 68.9 L65.0 68.7 L66.3 68.4 L67.6 68.1 L68.9 67.7 L70.2 67.3 L71.4 66.7 L72.5 66.1 L73.6 65.4 L74.6 64.7 L75.4 63.8 L76.2 62.9 L76.7 61.9 L77.1 60.8 L77.4 59.7 L77.4 58.5 L77.2 57.3 L76.8 56.0 L76.2 54.7 L75.3 53.5 L74.3 52.2 L73.2 51.0 L71.8 49.9 L70.4 48.9 L68.8 48.0 L67.2 47.3 L65.5 46.6 L63.9 46.2 L62.2 45.9 L60.6 45.7 L59.0 45.8 L57.5 45.9 L56.2 46.2 L54.8 46.7 L53.6 47.3 L52.5 47.9 L51.5 48.7 L50.6 49.5 L49.8 50.4 L49.2 51.3 L48.5 52.2 L48.0 53.2 L47.6 54.2 L47.3 55.2 L47.0 56.2 L46.8 57.2 L46.7 58.1 L46.7 59.0 L46.7 59.9 L46.8 60.8 L47.0 61.6 L47.2 62.4 L47.5 63.2 L47.9 63.9 L48.3 64.6 L48.8 65.2 L49.4 65.8 L50.0 66.3 L50.6 66.8 L51.4 67.2 L52.1 67.6 L53.0 68.0 L53.9 68.3 L54.8 68.6 L55.8 68.8 L56.9 69.0 L58.0 69.1 L59.1 69.1 Z";
const ORBIT_OUTER =
  "M60.0 82.2 L62.8 82.2 L65.9 82.1 L69.1 82.0 L72.6 81.9 L76.3 81.6 L80.2 81.4 L84.4 81.0 L88.8 80.6 L93.3 80.0 L98.0 79.3 L102.9 78.4 L107.8 77.3 L112.6 76.0 L117.2 74.3 L121.6 72.2 L125.3 69.7 L128.3 66.5 L130.2 62.7 L130.7 58.1 L129.5 52.6 L126.4 46.5 L121.4 39.7 L114.5 32.5 L106.3 25.5 L97.2 19.0 L87.8 13.4 L78.8 9.2 L70.4 6.5 L63.0 5.2 L56.7 5.2 L51.4 6.4 L47.1 8.5 L43.5 11.2 L40.6 14.4 L38.3 17.9 L36.4 21.6 L34.9 25.3 L33.7 29.0 L32.7 32.6 L31.9 36.1 L31.3 39.5 L30.8 42.7 L30.4 45.8 L30.1 48.6 L29.9 51.3 L29.7 53.9 L29.6 56.2 L29.6 58.4 L29.6 60.5 L29.7 62.4 L29.8 64.2 L29.9 65.8 L30.1 67.3 L30.3 68.7 L30.6 70.0 L30.9 71.2 L31.3 72.4 L31.7 73.4 L32.2 74.3 L32.7 75.2 L33.2 76.0 L33.9 76.7 L34.5 77.4 L35.3 78.0 L36.1 78.5 L37.0 79.1 L38.0 79.5 L39.0 79.9 L40.2 80.3 L41.4 80.7 L42.8 81.0 L44.3 81.2 L45.9 81.5 L47.6 81.7 L49.5 81.8 L51.5 82.0 L53.7 82.1 L56.1 82.2 L58.6 82.2 Z";

const DECAY = "M100.0 34.0 L104.0 44.2 L108.0 52.1 L112.0 58.3 L116.0 63.1 L120.0 66.8 L124.0 69.7 L128.0 72.0 L132.0 73.8 L136.0 75.2 L140.0 76.2 L144.0 77.1 L148.0 77.7";

export function hasDifferentialEquationDiagram(title: string) {
  return /differential|laplace/i.test(title);
}

export function DifferentialEquationDiagram({ title }: { title: string }) {
  const t = title.toLowerCase();
  if (!hasDifferentialEquationDiagram(t)) return null;

  // Laplace transforms: a step in time becomes a smooth curve in s
  if (t.includes("laplace")) {
    return (
      <svg viewBox="0 0 160 100" fill="none" className={FRAME}>
        <path d="M8 80H64M14 88V20M94 80H152M100 88V20" stroke={GOLD} strokeWidth="1.2" />
        <path d="M14 80H30V40H60" stroke={GOLD} strokeWidth="1.8" />
        <path d="M68 50H86" stroke={GOLD} strokeWidth="1.4" />
        <polygon points="84,46 91,50 84,54" fill={GOLD} />
        <path d={DECAY} stroke={GOLD} strokeWidth="1.8" />
      </svg>
    );
  }

  // Systems: predator-prey orbits. Checked before "first-order", which its title also contains.
  if (t.includes("system")) {
    return (
      <svg viewBox="0 0 160 100" fill="none" className={FRAME}>
        <path d="M14 92H152M20 98V4" stroke={GOLD} strokeWidth="1.2" />
        <path d={ORBIT_OUTER} stroke={GOLD} strokeWidth="1.6" />
        <path d={ORBIT_INNER} stroke={GOLD} strokeWidth="1.2" />
        <circle cx="60" cy="59" r="3" fill={GOLD} />
        <polygon points="76,77.5 84,81 76,85.5" fill={GOLD} />
      </svg>
    );
  }

  // Higher-order: a damped oscillation inside its envelope
  if (t.includes("higher") || t.includes("second")) {
    return (
      <svg viewBox="0 0 160 100" fill="none" className={FRAME}>
        <path d="M8 50H152M14 96V4" stroke={GOLD} strokeWidth="1.2" />
        <path d={ENVELOPE_TOP} stroke={GOLD} strokeWidth="0.9" strokeDasharray="4 3" />
        <path d={ENVELOPE_BOTTOM} stroke={GOLD} strokeWidth="0.9" strokeDasharray="4 3" />
        <path d={DAMPED_WAVE} stroke={GOLD} strokeWidth="1.8" />
      </svg>
    );
  }

  // First-order: a direction field with one solution curve
  if (t.includes("first")) {
    return (
      <svg viewBox="0 0 160 100" fill="none" className={FRAME}>
        <path d="M14 92H152M20 98V4" stroke={GOLD} strokeWidth="1.2" />
        <path d={SLOPE_MARKS} stroke={GOLD} strokeWidth="0.9" />
        <path d={SLOPE_SOLUTION} stroke={GOLD} strokeWidth="2" />
      </svg>
    );
  }

  // Classification, and any other differential equations topic: a sorting tree
  return (
    <svg viewBox="0 0 160 100" fill="none" className={FRAME}>
      <path d="M80 22V36M44 50V36H116V50M26 78V66H62V78M44 62V66M98 78V66H134V78M116 62V66" stroke={GOLD} strokeWidth="1.2" />
      <rect x="64" y="8" width="32" height="14" rx="3" fill={GOLD} />
      <rect x="31" y="50" width="26" height="12" rx="3" stroke={GOLD} strokeWidth="1.4" />
      <rect x="103" y="50" width="26" height="12" rx="3" stroke={GOLD} strokeWidth="1.4" />
      {[26, 62, 98, 134].map((cx) => (
        <circle key={cx} cx={cx} cy="83" r="5" stroke={GOLD} strokeWidth="1.4" />
      ))}
    </svg>
  );
}
