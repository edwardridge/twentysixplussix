/** Gorse bushes: [x, y, size]. Each is a small clump of yellow flowers. */
const gorse: [number, number, number][] = [
  [70, 262, 1.1], [118, 270, 0.8], [300, 250, 0.9], [352, 262, 1.2], [560, 278, 1],
  [742, 252, 1.2], [790, 246, 0.8], [985, 262, 1], [1120, 250, 1.3], [1172, 258, 0.9], [1370, 262, 1.1],
]

/** Heather and gorse grow on both sides of the border, so the site takes its colours from them. */
export function Hills() {
  return (
    <svg className="hills" viewBox="0 0 1440 320" preserveAspectRatio="xMidYMax slice" aria-hidden="true">
      <circle className="sun" cx="860" cy="92" r="46" />
      <path className="hill-1" d="M0 190 C150 120 260 90 390 130 S610 200 760 140 S1010 60 1150 110 S1360 170 1440 130 V320 H0Z" />
      <path className="hill-2" d="M0 215 C120 225 260 160 420 180 S700 250 880 200 S1220 150 1440 205 V320 H0Z" />
      <path className="hill-3" d="M0 270 C180 235 330 235 520 268 S860 235 1040 250 S1300 230 1440 262 V320 H0Z" />
      {gorse.map(([x, y, size]) => (
        <g className="gorse" key={x} transform={`translate(${x} ${y}) scale(${size})`}>
          <circle cx="-14" cy="3" r="9" />
          <circle cx="0" cy="-4" r="12" />
          <circle cx="14" cy="3" r="10" />
        </g>
      ))}
    </svg>
  )
}
