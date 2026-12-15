const routes = [
  ['M0 14H90L145 69H198', 198, 69],
  ['M0 42H82L135 95H278L310 63H358', 358, 63],
  ['M0 78H66L109 121H222', 222, 121],
  ['M0 121H55', 55, 121],
  ['M0 158H95L111 142H177L211 176H290', 290, 176],
  ['M0 195H113L142 166H162', 162, 166],
  ['M0 222H62L87 197', 87, 197],
] as const;
const dotColumns = [40, 80, 120, 160, 200, 240, 280, 320];
const dotRows = [18, 50, 82, 114, 146, 178, 210];

export default function CircuitDecoration() {
  return (
    <div className="lab-circuit-decoration" aria-hidden="true">
      {['left', 'right'].map(side => (
        <svg key={side} viewBox="0 0 400 230" fill="none" stroke="currentColor" strokeWidth="1.5">
          {routes.map(([path, x, y]) => (
            <g key={path}>
              <path d={path} />
              <circle cx={x} cy={y} r="4" fill="var(--color-bg)" strokeWidth="2" />
            </g>
          ))}
          {dotColumns.map(x => dotRows.map(y => (
            <circle key={`${x}-${y}`} cx={x} cy={y} r="1.4" fill="currentColor" stroke="none" />
          )))}
        </svg>
      ))}
    </div>
  );
}
