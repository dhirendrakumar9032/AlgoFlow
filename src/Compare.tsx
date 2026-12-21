import { useEffect, useMemo, useState } from "react";
import { teach } from "./teaching";
import { TeachingCanvas } from "./TeachingCanvas";
import { isNonDecreasing } from "./input";
import { registry, approaches, sorts } from "./registry";
import { sorted } from "./lessons";
import { Board } from "./Board";
import { Lab } from "./Lab";
import { additions } from "./catalog";
const PAUSED = -2;
const PLAY_ALL = -1;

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
  const ordered = isNonDecreasing(a);
  const methods = useMemo(
    () =>
      approaches(id)
        .filter((k) => !sorted(k) || ordered)
        .map((k) => ({ k, steps: teach(k, a, target, true) })),
    [id, a, target, ordered],
  );
  const [indices, seek] = useState(methods.map(() => 0)),
    [running, play] = useState<number>(PAUSED);
  const end = methods.every(({ steps }, i) => indices[i] === steps.length - 1);
  useEffect(() => {
    if (running === PAUSED) return;
    if (
      end ||
      (running >= 0 && indices[running] === methods[running].steps.length - 1)
    ) {
      play(PAUSED);
      return;
    }
    const timer = setTimeout(
      () =>
        seek(
          indices.map((v, i) =>
            running === PLAY_ALL || i === running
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
            play(running === PLAY_ALL ? PAUSED : PLAY_ALL);
          }}
        >
          {running === PLAY_ALL
            ? "Pause"
            : end
              ? "Replay all"
              : "Play together"}
        </button>
        <button
          className="outline"
          onClick={() => {
            play(PAUSED);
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
              <TeachingCanvas id={k} f={f} advanced explain>
                {k in additions ? (
                  <Lab f={f} id={k} />
                ) : (
                  <Board id={k} target={target} f={f} />
                )}
              </TeachingCanvas>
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
                  play(PAUSED);
                  seek(indices.map((v, j) => (j === i ? +e.target.value : v)));
                }}
              />
              <button
                className="outline"
                onClick={() => {
                  if (indices[i] === steps.length - 1)
                    seek(indices.map((v, j) => (j === i ? 0 : v)));
                  play(running === i ? PAUSED : i);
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
