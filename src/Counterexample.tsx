import { useMemo, useState } from "react";
import { trace } from "./engine";

export function Counterexample({ a, target }: { a: number[]; target: number }) {
  const [wrong, tryWrong] = useState(false);
  const [i, set] = useState(0);
  const frames = useMemo(
      () => trace("pair", a, target).filter((f) => f.line === 6),
      [a, target],
    ),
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
