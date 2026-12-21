import React from "react";
import { Check, Lightbulb } from "lucide-react";
import { motion, useReducedMotion } from "framer-motion";
import { LessonStep, Pointer, MathLine, Change } from "./teaching";
import { trade } from "./input";
export function markerPosition(
  p: Pointer,
  count: number,
  width: number,
  buyAt?: number,
) {
  const sell = p.color === "purple";
  const x = ((p.index + 0.5) * width) / count,
    tagWidth = Math.min(128, (width - 8) / 2),
    half = tagWidth / 2;
  const buyCenter = Math.min(
    width - 3 * half - 8,
    Math.max(half, (((buyAt ?? 0) + 0.5) * width) / count),
  );
  const labelX = sell
    ? Math.min(width - half, Math.max(buyCenter + tagWidth + 8, x))
    : buyCenter;
  return { labelX, tagWidth, x };
}
function AnimatedPointer({
  pointer: p,
  count,
  width,
  buyAt,
}: {
  pointer: Pointer;
  count: number;
  width: number;
  buyAt?: number;
}) {
  const reduce = useReducedMotion();
  const { labelX, tagWidth, x } = markerPosition(p, count, width, buyAt);
  const transition = {
    duration: reduce ? 0 : 0.32,
    ease: "easeInOut" as const,
  };
  return (
    <div className={"markerLayer " + p.color}>
      <motion.span
        className="tag"
        style={{ width: tagWidth }}
        initial={false}
        animate={{ left: labelX }}
        transition={transition}
      >
        {p.label} [{p.index}] · {p.value}
      </motion.span>
      <svg width={width} height="42" aria-hidden="true">
        <motion.line
          initial={false}
          animate={{ x1: labelX, y1: 0, x2: x, y2: 26 }}
          transition={transition}
          stroke="currentColor"
          strokeWidth="1.7"
        />
        <motion.g initial={false} animate={{ x }} transition={transition}>
          <path
            d="M0 25V39 M-5 33L0 39L5 33"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </motion.g>
      </svg>
    </div>
  );
}
function Prices({ f }: { f: LessonStep }) {
  const markers = f.notes.pointers,
    ref = React.useRef<HTMLDivElement>(null);
  const [width, size] = React.useState(500);
  React.useLayoutEffect(() => {
    const el = ref.current!;
    if (el.clientWidth) size(el.clientWidth);
    if (typeof ResizeObserver === "undefined") return;
    const observer = new ResizeObserver((entries) => {
      if (entries[0].contentRect.width > 0) size(entries[0].contentRect.width);
    });
    observer.observe(el);
    return () => observer.disconnect();
  }, []);
  return (
    <div className="prices" ref={ref}>
      {markers.map((p) => (
        <AnimatedPointer
          key={p.label}
          pointer={p}
          count={f.a.length}
          width={width}
          buyAt={markers[0]?.index}
        />
      ))}
      {f.a.map((price, i) => (
        <div key={i} className={markers.find((p) => p.index === i)?.color}>
          <b>{price}</b>
          <small>{i}</small>
        </div>
      ))}
    </div>
  );
}
function VariableTransition({
  value: v,
  advanced,
}: {
  value: Change;
  advanced: boolean;
}) {
  return (
    <div className={"metric " + (v.color ?? "")}>
      <span>{v.label}</span>
      <strong key={String(v.current)} className={v.changed ? "changed" : ""}>
        {!advanced && v.changed && <small>{v.previous} → </small>}
        {v.current}
      </strong>
    </div>
  );
}
function LiveCalculation({ line }: { line: MathLine }) {
  const sale =
    line.label === "Sell − buy" || line.label === "Best sale − purchase";
  const parts = line.expression.split(" − ");
  return (
    <div className="equation">
      <span>{line.label}</span>
      <code>
        {sale ? (
          <>
            <span className="purple">{parts[0]}</span> −{" "}
            <span className="blue">{parts[1]}</span>
          </>
        ) : (
          line.expression
        )}
        {line.result !== undefined && (
          <>
            {" "}
            = <b>{line.result}</b>
          </>
        )}
        {line.truth !== undefined && (
          <strong className={line.truth ? "green" : "yellow"}>
            {" "}
            → {line.truth ? "TRUE" : "FALSE"}
          </strong>
        )}
      </code>
    </div>
  );
}
export function TeachingCanvas({
  id,
  f,
  advanced,
  explain,
  children,
}: {
  id: string;
  f: LessonStep;
  advanced: boolean;
  explain: boolean;
  children?: React.ReactNode;
}) {
  const n = f.notes;
  return (
    <section
      data-lesson={id}
      className={"teach " + (advanced ? "compact" : "detailed")}
      aria-label="Teaching canvas"
    >
      <div className="lessonHead">
        <strong>{n.operation}</strong>
        {f.result !== undefined && <Check className="green" />}
      </div>
      {n.changes.length > 0 && (
        <div className="metrics">
          {n.changes.map((v) => (
            <VariableTransition key={v.label} value={v} advanced={advanced} />
          ))}
        </div>
      )}
      {!trade(id) && n.pointers.length > 0 && (
        <div className="roleKeys">
          {n.pointers.map((p, i) => (
            <span key={i} className={p.color}>
              {p.label} [{p.index}]
              {p.value !== undefined ? " = " + p.value : ""}
            </span>
          ))}
        </div>
      )}
      {trade(id) ? <Prices f={f} /> : children}
      <div className="logic" key={f.sourceIndex + "-" + f.title}>
        {n.math.map((line, i) => (
          <LiveCalculation key={i} line={line} />
        ))}
      </div>
      {explain && (
        <div className="verdict" aria-live="polite">
          <Lightbulb />
          <span>
            {advanced && n.short ? n.short : n.reason}
            {!advanced && id === "pair" && [8, 9].includes(f.line) && (
              <small className="discarded">
                Ruled out ·{" "}
                {f.a
                  .slice(f.left, f.right + 1)
                  .map((_, j) => j + f.left)
                  .filter((j) => j !== (f.line === 8 ? f.left : f.right))
                  .map(
                    (j) =>
                      "(" +
                      f.a[f.line === 8 ? f.left : f.right] +
                      ", " +
                      f.a[j] +
                      ")",
                  )
                  .join(" ")}
              </small>
            )}
          </span>
        </div>
      )}
    </section>
  );
}
