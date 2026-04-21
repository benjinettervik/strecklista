interface Props {
  count: number;
}

/**
 * Renders a classic "strecklista" tally:
 *   IIII (four vertical lines) with a diagonal slash for every 5th mark.
 *
 * Each group of five (and any remainder) is rendered as its own inline SVG
 * so that the surrounding container is free to wrap onto multiple lines
 * when horizontal space is tight, instead of forcing a horizontal scroll.
 */
export default function TallyMarks({ count }: Props) {
  if (count <= 0) return null;

  const fullGroups = Math.floor(count / 5);
  const remainder = count % 5;

  const groups: { marks: number; withSlash: boolean; key: string }[] = [];
  for (let g = 0; g < fullGroups; g++) {
    groups.push({ marks: 4, withSlash: true, key: `g-${g}` });
  }
  if (remainder > 0) {
    groups.push({ marks: remainder, withSlash: false, key: `r` });
  }

  return (
    <span className="inline-flex flex-wrap items-center gap-x-2 gap-y-1 align-middle text-choir-red">
      {groups.map((g) => (
        <TallyGroup key={g.key} marks={g.marks} withSlash={g.withSlash} />
      ))}
      <span className="text-text-faint text-xs tabular-nums">({count})</span>
      <span className="sr-only">{count} stycken</span>
    </span>
  );
}

function TallyGroup({ marks, withSlash }: { marks: number; withSlash: boolean }) {
  const vGap = 6;
  const height = 22;
  const top = 2;
  const bot = height - 2;
  const pad = 3;

  const visible = Math.min(marks, 4);
  const width = (visible - 1) * vGap + pad * 2;

  const lines: React.ReactNode[] = [];
  for (let i = 0; i < visible; i++) {
    const x = pad + i * vGap;
    lines.push(
      <line
        key={`v-${i}`}
        x1={x}
        y1={top}
        x2={x}
        y2={bot}
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
      />,
    );
  }
  if (withSlash) {
    lines.push(
      <line
        key="slash"
        x1={pad - 2}
        y1={bot - 1}
        x2={pad + 3 * vGap + 2}
        y2={top + 1}
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
      />,
    );
  }

  return (
    <svg
      width={width}
      height={height}
      viewBox={`0 0 ${width} ${height}`}
      xmlns="http://www.w3.org/2000/svg"
      className="shrink-0"
      aria-hidden="true"
    >
      {lines}
    </svg>
  );
}
