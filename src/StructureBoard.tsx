import { motion, useReducedMotion } from "framer-motion";
import type { Frame } from "./engine";
export function StructureBoard({ id, f }: { id: string; f: Frame }) {
  const tree = id === "dfs" || id === "bfs",
    lifo = id === "dfs" || id === "stack",
    dp = id === "dp";
  const level = (i: number) => Math.floor(Math.log2(i + 1));
  const x = (i: number) => 640 * ((i + 1.5) / 2 ** level(i) - 1),
    y = (i: number) => 28 + level(i) * 62;
  const reduced = useReducedMotion();
  return (
    <div className="board structure">
      {tree ? (
        <svg viewBox="0 0 640 242" role="img" aria-label="Binary tree">
          {f.a.map(
            (_, i) =>
              i > 0 && (
                <line
                  key={i}
                  x1={x(i)}
                  y1={y(i)}
                  x2={x((i - 1) >> 1)}
                  y2={y((i - 1) >> 1)}
                  stroke="var(--soft)"
                />
              ),
          )}
          {f.a.map((v, i) => (
            <g key={i} transform={"translate(" + x(i) + " " + y(i) + ")"}>
              <circle
                r="24"
                fill="var(--sub)"
                stroke={
                  i === f.left
                    ? "var(--blue)"
                    : f.extra?.includes(i)
                      ? "var(--purple)"
                      : "var(--soft)"
                }
                strokeWidth={i === f.left ? 4 : 2}
              />
              <text textAnchor="middle" y="6" fontSize="18" fill="var(--text)">
                {v}
              </text>
            </g>
          ))}
        </svg>
      ) : (
        <>
          <small>Input</small>
          <div>
            {f.a.map((v, i) => (
              <b className={i === f.left ? "blue" : ""} key={i}>
                {v}
              </b>
            ))}
          </div>
        </>
      )}
      <small>
        {dp
          ? "Best total by prefix · blue = two back, purple = skip, green = result"
          : lifo
            ? "Stack · top on the right"
            : "Queue · front on the left"}
      </small>
      <div>
        {dp
          ? f.keys?.map((v, i) => (
              <motion.b
                key={i}
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                className={
                  f.left < 0
                    ? i === f.a.length
                      ? "green"
                      : ""
                    : i === f.left + 1
                      ? "green"
                      : i === f.left
                        ? "purple"
                        : i === f.left - 1
                          ? "blue"
                          : ""
                }
              >
                {v}
              </motion.b>
            ))
          : f.extra?.map((i) => (
              <motion.b
                layout={!reduced}
                key={i}
                initial={{ y: reduced ? 0 : -15 }}
                animate={{ y: 0 }}
                className="purple"
              >
                {f.a[i]}
              </motion.b>
            ))}
        {!dp && !f.extra?.length && "Empty"}
      </div>
      {dp && (
        <p>
          {f.result !== undefined
            ? "Best total = " + f.result
            : "Skip " +
              f.vars.skip +
              " or take " +
              f.vars.take +
              " → " +
              Math.max(Number(f.vars.skip), Number(f.vars.take))}
        </p>
      )}
      {!dp && (
        <p>
          Output <code className="green">{f.vars.output}</code>
        </p>
      )}
    </div>
  );
}
