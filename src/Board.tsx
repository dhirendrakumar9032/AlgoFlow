import React from "react";
import { motion, useReducedMotion } from "framer-motion";
import { ArrowDown, Check, Copy, CodeXml, Activity } from "lucide-react";
import type { Frame } from "./engine";
import { lessons } from "./lessons";

export function Board({
  f,
  id,
  target,
}: {
  f: Frame;
  id: string;
  target: number;
}) {
  const n = f.a.length,
    pair = id === "pair" || id === "brute",
    binary = id === "binary";
  const reduced = useReducedMotion(),
    tween = { duration: reduced ? 0 : 0.35 };
  const names = binary
    ? ["low", "high"]
    : id === "hash"
      ? ["key", "pair"]
      : ["left", "right"];
  const sum = f.a[f.left] + f.a[f.right];
  return (
    <div className="board">
      <div className="array" style={{ width: "min(100%, " + n * 86 + "px)" }}>
        {[f.left, f.right].map(
          (p, j) =>
            p >= 0 &&
            (j === 0 || f.left !== f.right) && (
              <motion.div
                key={j}
                className={
                  "pointer " +
                  (j ? "purple" : "blue") +
                  (j === 1 && p - f.left === 1 ? " adjacent" : "")
                }
                initial={false}
                animate={{ left: ((p + 0.5) * 100) / n + "%" }}
                transition={tween}
              >
                <span>
                  {f.left === f.right
                    ? j
                      ? ""
                      : binary
                        ? "low/high"
                        : "both"
                    : names[j]}
                </span>
                {(!binary || j === 0 || f.left !== f.right) && (
                  <ArrowDown size={26} />
                )}
              </motion.div>
            ),
        )}
        {id === "window" && (
          <motion.div
            className="window"
            initial={false}
            animate={{
              left: (f.left * 100) / n + "%",
              width: ((f.right - f.left + 1) * 100) / n + "%",
            }}
            transition={tween}
          />
        )}
        {f.a.map((_, i) => {
          const inactive =
            (id === "pair" || binary || (id === "reverse" && !f.success)) &&
            (i < f.left || i > f.right);
          return (
            <div key={i} className={"slot " + (inactive ? "dim" : "")}>
              <small>
                {i}
                {i === f.mid ? " mid" : ""}
              </small>
            </div>
          );
        })}
        {f.a.map((v, i) => {
          const inactive =
            (id === "pair" || binary || (id === "reverse" && !f.success)) &&
            (i < f.left || i > f.right);
          const color =
            (f.success &&
              (id === "reverse" ||
                (id === "window" && i >= f.left && i <= f.right) ||
                (binary && i === f.mid) ||
                (!binary && (i === f.left || i === f.right)))) ||
            i >= (f.sorted ?? n)
              ? "green"
              : i === f.mid
                ? "yellow"
                : i === f.left
                  ? "blue"
                  : i === f.right
                    ? "purple"
                    : "";
          return (
            <motion.div
              key={"k" + (f.keys?.[i] ?? i)}
              initial={false}
              animate={{ left: (i * 100) / n + "%" }}
              transition={tween}
              className={"cell " + color + (inactive ? " dim" : "")}
              style={{ width: 100 / n + "%" }}
            >
              <div>
                {id === "bubble" && (
                  <i
                    style={{
                      height:
                        10 +
                        (50 * (v - Math.min(...f.a))) /
                          (Math.max(...f.a) - Math.min(...f.a) || 1),
                    }}
                  />
                )}
                {v}
              </div>
            </motion.div>
          );
        })}
      </div>
      {id === "hash" && f.vars.map !== undefined && (
        <div className="rowData mt-10">
          <small>Value → index</small>
          {Object.entries(JSON.parse(String(f.vars.map))).map(([x, y]) => (
            <b key={x}>
              {x} → {String(y)}
            </b>
          ))}
        </div>
      )}
      <div className="formula">
        {f.result !== undefined ? (
          <strong className={f.success ? "green" : ""}>
            Result = {f.result}
          </strong>
        ) : pair ? (
          <>
            <b className="blue">{f.a[f.left]}</b> +{" "}
            <b className="purple">{f.a[f.right]}</b> ={" "}
            <b className="yellow">{sum}</b>
            <em />
            Target <b>{target}</b>
          </>
        ) : (
          Object.entries(f.vars)
            .filter(([k]) => k !== "map")
            .map(([k, v]) => (
              <span key={k}>
                {k} <b>{v}</b>
              </span>
            ))
        )}
      </div>
    </div>
  );
}

const variants: Record<string, string> = {
  Python: `def two_sum(nums, target):
    left = 0
    right = len(nums) - 1

    while left < right:
        total = nums[left] + nums[right]
        if total == target: return [left, right]
        if total < target: left += 1
        else: right -= 1

    return []`,
  Java: `static int[] twoSum(int[] nums, int target) {
  int left = 0;
  int right = nums.length - 1;

  while (left < right) {
    int sum = nums[left] + nums[right];
    if (sum == target) return new int[]{left, right};
    if (sum < target) left++;
    else right--;
  }
  return new int[0];
}`,
  "C++": `std::vector<int> twoSum(const std::vector<int>& nums, int target) {
  int left = 0;
  int right = int(nums.size()) - 1;

  while (left < right) {
    int sum = nums[left] + nums[right];
    if (sum == target) return {left, right};
    if (sum < target) left++;
    else right--;
  }
  return {};
}`,
  TypeScript: lessons.pair[10]
    .replace("nums, target", "nums: number[], target: number")
    .replace(") {", "): number[] {"),
};
export function Code({ id, f }: { id: string; f: Frame }) {
  const [lang, set] = React.useState("JavaScript"),
    [copied, copy] = React.useState(false);
  const [visible, toggle] = React.useState(true);
  const pane = React.useRef<HTMLPreElement>(null);
  React.useEffect(() => {
    const node = pane.current,
      row = node?.querySelector<HTMLElement>(".executing");
    if (node && row) {
      const y =
        row.getBoundingClientRect().top - node.getBoundingClientRect().top;
      if (y < 0 || y + row.offsetHeight > node.clientHeight)
        node.scrollTop += y - node.clientHeight / 2;
    }
  }, [f.line]);
  const code = variants[lang] || lessons[id][10];
  return (
    <aside className="panel code">
      <div className="bar">
        <CodeXml className="mint" />
        <strong>Code</strong>
        <div className="grow" />
        {id === "pair" ? (
          <select
            aria-label="Language"
            value={lang}
            onChange={(e) => set(e.target.value)}
          >
            {["JavaScript", ...Object.keys(variants)].map((x) => (
              <option key={x}>{x}</option>
            ))}
          </select>
        ) : (
          <small>JavaScript</small>
        )}
        <button
          title="Copy code"
          onClick={async () => {
            try {
              await navigator.clipboard.writeText(code);
              copy(true);
              setTimeout(() => copy(false), 1600);
            } catch {
              window.prompt("Copy code", code);
            }
          }}
        >
          {copied ? <Check /> : <Copy />}
        </button>
      </div>
      <pre ref={pane}>
        {code.split("\n").map((l, i) => (
          <div key={i} className={i + 1 === f.line ? "executing" : ""}>
            <small>{i + 1}</small>
            {l
              .split(
                /(\b(?:function|while|if|else|let|const|return|for|new|int|def|static|number)\b|\b\d+\b|\b\w+(?=\())/g,
              )
              .map((s, j) => (
                <span
                  key={j}
                  className={
                    j % 2
                      ? /^\d/.test(s)
                        ? "yellow"
                        : /^(function|while|if|else|let|const|return|for|new|int|def|static|number)$/.test(
                              s,
                            )
                          ? "purple"
                          : "blue"
                      : ""
                  }
                >
                  {s}
                </span>
              ))}
          </div>
        ))}
      </pre>
      <div className="bar borderTop">
        <Activity className="mint" />
        <strong>Live variables</strong>
        <button className="ml-auto" onClick={() => toggle(!visible)}>
          {visible ? "Hide" : "Show"}
        </button>
      </div>
      <div className="vars" style={{ display: visible ? "grid" : "none" }}>
        {Object.entries(f.vars).map(([k, v]) => (
          <div
            key={k}
            className={
              k === "left"
                ? "blue"
                : k === "right"
                  ? "purple"
                  : k === "sum"
                    ? "yellow"
                    : ""
            }
          >
            {k}
            <b>{v}</b>
          </div>
        ))}
      </div>
      <div className="complexity">
        <span>
          Time <b>{lessons[id][3]}</b>
        </span>
        <span>
          Space <b>{lessons[id][4]}</b>
        </span>
      </div>
    </aside>
  );
}
