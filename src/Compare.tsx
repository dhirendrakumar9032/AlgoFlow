import React, { useEffect, useMemo, useState } from "react";
import { trace } from "./engine";
import { registry, approaches, sorts } from "./registry";
import { sorted } from "./lessons";
import { Board } from "./Board";
import { Lab } from "./Lab";
import { additions } from "./catalog";
export default function Compare({
  id,
  a,
  target,
  speed,
}: {
  id: string;
  a: number[];
  target: number;
  speed: number;
}) {
  const methods = useMemo(
    () =>
      approaches(id)
        .filter((k) => !sorted(k) || a.every((x, i) => !i || x >= a[i - 1]))
        .map((k) => ({ k, steps: trace(k, a, target) })),
    [id, a, target],
  );
  const [indices, seek] = useState(methods.map(() => 0)),
    [running, play] = useState(-2);
  const end = methods.every(({ steps }, i) => indices[i] === steps.length - 1);
  useEffect(() => {
    if (running === -2) return;
    if (
      end ||
      (running >= 0 && indices[running] === methods[running].steps.length - 1)
    ) {
      play(-2);
      return;
    }
    const timer = setTimeout(
      () =>
        seek(
          indices.map((v, i) =>
            running === -1 || i === running
              ? Math.min(v + 1, methods[i].steps.length - 1)
              : v,
          ),
        ),
      1400 / speed,
    );
    return () => clearTimeout(timer);
  }, [indices, running, speed, methods, end]);
  return (
    <>
      <div className="filters">
        <button
          className="primary"
          onClick={() => {
            if (end) seek(indices.map(() => 0));
            play(running === -1 ? -2 : -1);
          }}
        >
          {running === -1 ? "Pause" : end ? "Replay all" : "Play together"}
        </button>
        <button
          className="outline"
          onClick={() => {
            play(-2);
            seek(indices.map(() => 0));
          }}
        >
          Restart
        </button>
      </div>
      <p>
        One visualization step per tick. Compare counts at the end. Space shows
        the auxiliary bound, excluding the playback history.
      </p>
      <div className="comparison">
        {methods.map(({ k, steps }, i) => {
          const f = steps[indices[i]],
            p = registry[k];
          return (
            <div key={k} className="panel">
              <h3>{sorts.includes(id) ? p.title : p.topic}</h3>
              {k in additions ? (
                <Lab f={f} id={k} />
              ) : (
                <Board id={k} target={target} f={f} />
              )}
              <p>{f.title}</p>
              <small>
                {indices[i] + 1}/{steps.length} steps · {f.comparisons} checks ·{" "}
                {f.swaps} swaps
              </small>
              <p>
                {p.time} time · {p.space} space
              </p>
              <input
                aria-label={k + " step"}
                type="range"
                value={indices[i]}
                max={steps.length - 1}
                onChange={(e) => {
                  play(-2);
                  seek(indices.map((v, j) => (j === i ? +e.target.value : v)));
                }}
              />
              <button
                className="outline"
                onClick={() => {
                  if (indices[i] === steps.length - 1)
                    seek(indices.map((v, j) => (j === i ? 0 : v)));
                  play(running === i ? -2 : i);
                }}
              >
                {running === i ? "Pause" : "Play solo"}
              </button>
            </div>
          );
        })}
      </div>
    </>
  );
}
export function Counterexample({ a, target }: { a: number[]; target: number }) {
  const [wrong, tryWrong] = useState(false);
  const [i, set] = useState(0);
  const frames = trace("pair", a, target).filter((f) => f.line === 6),
    f = frames[Math.min(i, frames.length - 1)],
    up = Number(f.vars.sum) < target;
  const l = f.left + (up ? 0 : 1),
    r = f.right - (up ? 1 : 0);
  const lost = a.flatMap((x, j) =>
    a.flatMap((y, k) =>
      j >= f.left &&
      k <= f.right &&
      k > j &&
      x + y === target &&
      (j < l || k > r)
        ? ["(" + x + ", " + y + ")"]
        : [],
    ),
  );
  return (
    <div className="quiz">
      <h2>What if you move the other pointer?</h2>
      <input
        type="range"
        aria-label="Comparison"
        min={0}
        max={frames.length - 1}
        value={Math.min(i, frames.length - 1)}
        onChange={(e) => {
          set(+e.target.value);
          tryWrong(false);
        }}
      />
      <p>
        {a[f.left]} + {a[f.right]} = {f.vars.sum} · target {target}
      </p>
      {f.vars.sum === target ? (
        <p>This is a match. Return the pair.</p>
      ) : (
        <>
          <button className="outline" onClick={() => tryWrong(!wrong)}>
            {wrong
              ? "Restore"
              : "Try moving " + (up ? "right" : "left") + " instead"}
          </button>
          {wrong && (
            <>
              <div className="blocks">
                {a.map((v, j) => (
                  <b key={j} className={j < l || j > r ? "dim" : "blue"}>
                    {v}
                  </b>
                ))}
              </div>
              <p>
                {lost.length
                  ? "Lost valid pairs " + lost.join(", ")
                  : "No valid pair lost on this particular input. The move still lacks a guarantee."}{" "}
                {up
                  ? "A smaller right value cannot improve an already small sum."
                  : "A larger left value cannot improve an already large sum."}
              </p>
            </>
          )}
        </>
      )}
    </div>
  );
}
