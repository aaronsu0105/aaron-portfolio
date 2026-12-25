import styles from "./MurmurHow.module.css";

const CX = 60;
const ring = (y: number, rx: number, ry: number) =>
  `M${CX - rx} ${y}a${rx} ${ry} 0 0 0 ${2 * rx} 0a${rx} ${ry} 0 0 0 ${-2 * rx} 0Z`;
/** The space between two rings: straight sides, round below. */
const wall = (top: number, foot: number, rx: number, ry: number) =>
  `M${CX - rx} ${top}V${foot}a${rx} ${ry} 0 0 0 ${2 * rx} 0V${top}a${rx} ${ry} 0 0 1 ${-2 * rx} 0Z`;

/** The sealed jar from Murmur's Model lab. Twelve blank discs, one for each month nobody has looked at. */
export function MurmurJar({ id }: { id: string }) {
  const paint = (name: string) => `url(#${id}${name})`;
  return (
    <svg viewBox="0 0 120 186" className={styles.jar} aria-hidden="true">
      <defs>
        <linearGradient id={`${id}metal`} x1="0" x2="1">
          <stop className={styles.deep} />
          <stop offset=".2" className={styles.light} />
          <stop offset=".42" className={styles.face} />
          <stop offset=".8" className={styles.deep} />
          <stop offset="1" className={styles.face} />
        </linearGradient>
        <linearGradient id={`${id}wall`} x1="0" x2="1">
          <stop className={styles.deep} stopOpacity=".55" />
          <stop offset=".12" className={styles.light} stopOpacity=".7" />
          <stop offset=".3" className={styles.light} stopOpacity=".1" />
          <stop offset=".75" className={styles.face} stopOpacity=".16" />
          <stop offset=".94" className={styles.light} stopOpacity=".55" />
          <stop offset="1" className={styles.deep} stopOpacity=".6" />
        </linearGradient>
        <radialGradient id={`${id}ground`}>
          <stop className={styles.deep} stopOpacity=".42" />
          <stop offset="1" className={styles.deep} stopOpacity="0" />
        </radialGradient>
      </defs>
      <ellipse cx={CX} cy="172" rx="58" ry="12" fill={paint("ground")} />
      <path d={wall(156, 166, 46, 12)} fill={paint("metal")} />
      <path d={ring(156, 46, 12)} className={styles.lid} />
      {Array.from({ length: 12 }, (_, i) => {
        const y = 154 - i * 9;
        return (
          <g key={i}>
            <path d={wall(y - 4, y, 35, 9)} className={styles.disc} />
            <path d={ring(y - 4, 35, 9)} className={styles.discTop} />
          </g>
        );
      })}
      <path d={wall(36, 158, 42, 11)} fill={paint("wall")} />
      <path d="M27 58V150" className={styles.gleam} />
      <path d="M97 64V132" className={styles.gleam} strokeWidth="1.4" />
      <path d={wall(22, 38, 46, 12)} fill={paint("metal")} />
      <path d={ring(22, 46, 12)} className={styles.lid} />
      <path d={wall(15, 19, 20, 5)} fill={paint("metal")} />
      <path d={ring(15, 20, 5)} className={styles.lid} />
      <path d="M46 34q14 2 28 0V104l-14 -8l-14 8Z" className={styles.seal} />
      <g transform="translate(60 68)" className={styles.lock}>
        <path d="M-6 -3v-5a6 6 0 0 1 12 0v5" />
        <rect x="-9.5" y="-3.5" width="19" height="15" rx="4.5" />
        <path d="M0 2.500v3.500" />
      </g>
    </svg>
  );
}
