import { useEffect, useRef, useState } from "react";

const HEIGHT = 170;
const PAD = { top: 16, right: 44, bottom: 26, left: 28 };
const day = (date) => new Date(date).toLocaleDateString("en-US", { month: "short", day: "numeric" });

/** Overall score of the last interviews, oldest first. The interview list below it has the same numbers. */
export default function TrendChart({ points }) {
  const box = useRef(null);
  const [width, setWidth] = useState(480);
  const [active, setActive] = useState(null);

  useEffect(() => {
    const observer = new ResizeObserver(([entry]) => setWidth(Math.max(220, entry.contentRect.width)));
    observer.observe(box.current);
    return () => observer.disconnect();
  }, []);

  const plotWidth = width - PAD.left - PAD.right;
  const plotHeight = HEIGHT - PAD.top - PAD.bottom;
  const x = (i) => PAD.left + (points.length > 1 ? (i / (points.length - 1)) * plotWidth : plotWidth / 2);
  const y = (score) => PAD.top + (1 - score / 10) * plotHeight;
  const last = points.length - 1;

  const move = (e) => {
    const position = e.clientX - box.current.getBoundingClientRect().left - PAD.left;
    setActive(Math.max(0, Math.min(last, Math.round((position / plotWidth) * last))));
  };

  return (
    <div className="db-trend" ref={box} onPointerMove={move} onPointerLeave={() => setActive(null)}>
      <svg
        width={width}
        height={HEIGHT}
        role="img"
        aria-label={`Your last ${points.length} interview scores out of 10, oldest first: ${points.map((p) => p.score).join(", ")}`}
      >
        {[0, 5, 10].map((tick) => (
          <g key={tick}>
            <line x1={PAD.left} x2={width - PAD.right} y1={y(tick)} y2={y(tick)} className="db-trend-grid" />
            <text x={PAD.left - 8} y={y(tick) + 4} textAnchor="end">{tick}</text>
          </g>
        ))}
        <text x={x(0)} y={HEIGHT - 6} textAnchor="start">{day(points[0].date)}</text>
        {last > 0 && <text x={x(last)} y={HEIGHT - 6} textAnchor="end">{day(points[last].date)}</text>}
        {active !== null && <line x1={x(active)} x2={x(active)} y1={PAD.top} y2={y(0)} className="db-trend-cross" />}
        <polyline points={points.map((p, i) => `${x(i)},${y(p.score)}`).join(" ")} pathLength="1" className="db-trend-line" />
        {points.map((p, i) => (
          <circle key={p.id} cx={x(i)} cy={y(p.score)} r={i === active ? 6 : 4} className="db-trend-dot" style={{ "--at": last ? i / last : 0 }} />
        ))}
        <text x={x(last) + 10} y={y(points[last].score) + 4} className="db-trend-value">{points[last].score}</text>
      </svg>
      {active !== null && (
        <div className="db-trend-tip" style={{ left: Math.min(width - 110, Math.max(0, x(active) - 55)) }}>
          <strong>{points[active].score}/10</strong> {day(points[active].date)}
        </div>
      )}
    </div>
  );
}
