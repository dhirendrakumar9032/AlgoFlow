import React, { useState } from "react";
import type { Frame } from "./engine";
import { word } from "./input";
import { motion, useReducedMotion } from "framer-motion";
type Props = { id: string; f: Frame };
export function GridInput({ a, id }: { a: number[]; id: string }) {
  const [cells, set] = useState(a.map(String)),
    n = Math.sqrt(a.length);
  return (
    <div
      className="gridEdit"
      style={{ gridTemplateColumns: "repeat(" + n + ",1fr)" }}
    >
      {cells.map((v, i) => {
        const name = "Row " + Math.floor(i / n) + ", column " + (i % n);
        const change = (value: string) =>
          set(cells.map((x, j) => (j === i ? value : x)));
        return id === "graph" ? (
          <button
            type="button"
            className={"outline " + (v === "1" ? "enabled" : "")}
            aria-label={name}
            aria-pressed={v === "1"}
            key={i}
            onClick={() => change(v === "1" ? "0" : "1")}
          >
            {Math.floor(i / n)} → {i % n}
          </button>
        ) : (
          <input
            key={i}
            aria-label={name}
            type="number"
            value={v}
            onChange={(e) => change(e.target.value)}
            required
            min={id === "dijkstra" ? 0 : -99}
            max={99}
          />
        );
      })}
      <input name="array" type="hidden" value={cells.join(",")} />
    </div>
  );
}
function Network({ f, id }: Props) {
  const rows = f.rows ?? {},
    edges: [number, number, string][] = [];
  let values: (number | string)[] = [],
    fixed = false;
  if (id === "graph" || id === "dijkstra") {
    values = [0, 1, 2, 3];
    fixed = true;
    f.a.forEach((v, i) => {
      if (v)
        edges.push([
          Math.floor(i / 4),
          i % 4,
          id === "dijkstra" ? String(v) : "",
        ]);
    });
  } else if (id === "union") {
    values = [0, 1, 2, 3, 4, 5];
    fixed = true;
    rows.parent?.forEach((v, i) => {
      if (v !== i) edges.push([i, +v, ""]);
    });
  } else if (id === "trie") {
    values = [0];
    rows.edges?.forEach((v) => {
      const [p, k, q] = String(v).split("→");
      values[+q] = +q;
      edges.push([+p, +q, k]);
    });
  } else if (id === "heap") {
    values = rows.heap ?? [];
    values.forEach((_, i) => {
      if (i) edges.push([(i - 1) >> 1, i, ""]);
    });
  } else {
    values = f.a;
    for (const key of ["left", "right"])
      rows[key]?.forEach((v, i) => {
        if (+v >= 0) edges.push([i, +v, key === "left" ? "L" : "R"]);
      });
  }
  const levels: number[] = [],
    coords: number[][] = [];
  const depth = (i: number): number => {
    const from = edges.find(([_, j]) => j === i);
    return from ? 1 + depth(from[0]) : 0;
  };
  values.forEach((_, i) => (levels[i] = fixed ? 0 : depth(i)));
  const max = Math.max(...levels);
  values.forEach((_, i) => {
    const peers = levels.flatMap((v, j) => (v === levels[i] ? [j] : []));
    const angle = (2 * Math.PI * i) / values.length - Math.PI / 2;
    coords[i] = fixed
      ? [255 + 157 * Math.cos(angle), 129 + 96 * Math.sin(angle)]
      : [
          (510 * (1 + peers.indexOf(i))) / (peers.length + 1),
          25 + levels[i] * 64,
        ];
  });
  const uid = React.useId().replace(/:/g, "");
  return (
    <svg
      className="network"
      viewBox={"0 0 510 " + (fixed ? 262 : 55 + 64 * max)}
      role="img"
      aria-label={id + " node diagram"}
    >
      <defs>
        <marker
          id={uid}
          markerWidth="7"
          markerHeight="7"
          refX="6"
          refY="3"
          orient="auto"
        >
          <path d="M0 0 L6 3 L0 6Z" fill="var(--muted)" />
        </marker>
      </defs>
      {edges.map(([u, v, k], i) => {
        const [x, y] = coords[u],
          [b, c] = coords[v],
          len = Math.hypot(b - x, c - y) || 1,
          dx = (b - x) / len,
          dy = (c - y) / len,
          offset = fixed ? 7 : 0;
        return (
          <g key={i}>
            <path
              d={
                u === v
                  ? "M" + (x - 13) + " " + (y - 14) + "c-34 -23 60 -23 26 0"
                  : "M" +
                    (x - dy * offset) +
                    " " +
                    (y + dx * offset) +
                    "L" +
                    (b - dx * 21 - dy * offset) +
                    " " +
                    (c - dy * 21 + dx * offset)
              }
              markerEnd={"url(#" + uid + ")"}
              fill="none"
              stroke={
                f.active?.[0] === u && f.active?.[1] === v
                  ? "var(--mint)"
                  : "var(--muted)"
              }
              strokeWidth="2"
            />
            <text
              x={x + 0.36 * (b - x) - dy * 16}
              y={y + 0.36 * (c - y) + dx * 16}
              fill="var(--yellow)"
            >
              {k}
            </text>
          </g>
        );
      })}
      {values.map((v, i) => (
        <g key={i} transform={"translate(" + coords[i] + ")"}>
          <circle
            r="19"
            strokeWidth="2"
            stroke={
              (id === "trie" ? f.vars.p === i : f.active?.includes(i))
                ? id === "trie" || i === f.active?.[1]
                  ? "var(--purple)"
                  : "var(--blue)"
                : rows.ends?.includes(i)
                  ? "var(--yellow)"
                  : "var(--soft)"
            }
            fill="var(--sub)"
          />
          <text textAnchor="middle" y={5} fill="var(--text)">
            {v}
          </text>
        </g>
      ))}
    </svg>
  );
}
export function Lab({ f, id }: Props) {
  const [scale, zoom] = useState(1),
    reduce = useReducedMotion();
  const network = [
    "heap",
    "dijkstra",
    "graph",
    "bst",
    "union",
    "trie",
  ].includes(id);
  const rows = f.rows ?? {};
  const list = ["middle", "links"].includes(id);
  const sort = ["selection", "insertion", "merge", "quick"].includes(id);
  return (
    <div className="board lab">
      {network && (
        <>
          <div className="zoom">
            <button
              onClick={() => zoom(Math.max(1, scale - 0.5))}
              aria-label="Zoom out"
            >
              −
            </button>
            {scale}×
            <button
              aria-label="Zoom in"
              onClick={() => zoom(Math.min(3, scale + 0.5))}
            >
              +
            </button>
          </div>
          <div className="pan">
            <div style={{ width: scale * 100 + "%" }}>
              <Network id={id} f={f} />
            </div>
          </div>
        </>
      )}
      {!["graph", "matrix", "union", "dijkstra"].includes(id) && (
        <div className="blocks">
          {f.a.map((v, i) => (
            <React.Fragment key={i}>
              <motion.div
                layout={!reduce && sort}
                className={
                  f.result !== undefined
                    ? ""
                    : f.active?.[0] === i
                      ? "blue"
                      : f.active?.includes(i)
                        ? "purple"
                        : ""
                }
              >
                {f.result === undefined && (
                  <span aria-hidden className="contextArrow">
                    {f.active?.includes(i) ? "↓" : " "}
                  </span>
                )}
                {sort && (
                  <motion.i
                    animate={{
                      height:
                        12 +
                        (55 * (v - Math.min(...f.a))) /
                          (Math.max(...f.a) - Math.min(...f.a) || 1),
                    }}
                    transition={{ duration: reduce ? 0 : 0.3 }}
                  />
                )}
                <b>{word(id) ? String.fromCharCode(v).replace(" ", "␣") : v}</b>
                <small>{i}</small>
                {list && (
                  <small>
                    {f.vars.slow === i ? "slow " : ""}
                    {f.vars.fast === i ? "fast" : ""}
                    {f.vars.cur === i ? "cur" : ""}
                    {f.vars.prev === i ? "prev" : ""}
                  </small>
                )}
              </motion.div>
              {list && (
                <span>
                  {rows.next?.[i] === -1
                    ? "∅"
                    : Number(rows.next?.[i]) < i
                      ? "←"
                      : "→"}
                </span>
              )}
            </React.Fragment>
          ))}
        </div>
      )}
      {id === "matrix" && (
        <div className="matrix">
          {rows.grid?.map((x, i) => (
            <b
              key={i}
              className={
                f.active?.includes(i)
                  ? f.active[0] === i
                    ? "blue"
                    : "purple"
                  : ""
              }
            >
              {x}
            </b>
          ))}
        </div>
      )}
      {Object.entries(rows)
        .filter(([k]) => !["grid", "edges"].includes(k))
        .map(([k, vs]) => (
          <div className="rowData" key={k}>
            <small>{id === "buckets" ? "Bucket " + k : k}</small>
            {vs.length
              ? vs.map((v, i) => (
                  <b
                    key={i}
                    className={
                      id === "prefix" && i === vs.length - 1
                        ? "green"
                        : id === "bits" && v === "1"
                          ? "yellow"
                          : ""
                    }
                  >
                    {id === "bits" && <small>{7 - i}</small>}
                    {id === "merge" &&
                      i === 0 &&
                      ["left", "right"].includes(k) &&
                      f.vars.k !== undefined &&
                      f.title !== "Extend the merge" && <small>↓</small>}
                    {v === Infinity ? "∞" : v}
                  </b>
                ))
              : "∅"}
          </div>
        ))}
      {f.result !== undefined && (
        <code className="green">Result = {f.result}</code>
      )}
    </div>
  );
}
export function Growth() {
  const [n, set] = useState(8);
  const funcs = [
    (x: number) => Math.log2(x),
    (x: number) => x,
    (x: number) => x * Math.log2(x),
    (x: number) => x * x,
  ];
  return (
    <section className="growth">
      <h2>Growth lab · n = {n}</h2>
      <input
        aria-label="Input size"
        type="range"
        min={2}
        max={64}
        value={n}
        onChange={(e) => set(+e.target.value)}
      />
      <svg
        viewBox="0 0 400 154"
        role="img"
        aria-label="Operation growth with a linear scale"
      >
        {funcs.map((fn, i) => (
          <path
            key={i}
            fill="none"
            strokeWidth="2.5"
            stroke={
              ["var(--blue)", "var(--mint)", "var(--purple)", "var(--yellow)"][
                i
              ]
            }
            d={Array.from(
              { length: n },
              (_, j) =>
                (j ? "L" : "M") +
                (5 + (j * 390) / (n - 1)) +
                " " +
                (149 - (fn(j + 1) * 142) / (n * n)),
            ).join(" ")}
          />
        ))}
      </svg>
      {["log₂ n", "n", "n log₂ n", "n²"].map((s, i) => (
        <span key={i} className={["blue", "mint", "purple", "yellow"][i]}>
          {s} ≈ {+funcs[i](n).toFixed(1)}　
        </span>
      ))}
      <p>
        These are operation models on a shared scale. O bounds growth above, Ω
        below and Θ on both sides. Count index pairs to see why half a square is
        still quadratic.
      </p>
    </section>
  );
}
