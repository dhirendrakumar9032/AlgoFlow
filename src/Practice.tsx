import { record } from "./activity";
import { sample, word, label } from "./input";
import { additions } from "./catalog";
import React, { useState, useEffect, useRef } from "react";
import type { Frame } from "./engine";
import { lessons } from "./lessons";
import { trace } from "./engine";
function Editor({ source }: { source: React.MutableRefObject<string> }) {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    let closed = false,
      dispose = () => {};
    Promise.all([
      import("monaco-editor/esm/vs/editor/editor.api.js"),
      import(
        "monaco-editor/esm/vs/basic-languages/javascript/javascript.contribution.js"
      ),
    ]).then(([m]) => {
      if (closed) return;
      const editor = m.editor.create(ref.current!, {
        value: source.current,
        language: "javascript",
        theme: "vs-dark",
        automaticLayout: true,
        minimap: { enabled: false },
        fontSize: 13,
        scrollBeyondLastLine: false,
      });
      editor.onDidChangeModelContent(
        () => (source.current = editor.getValue()),
      );
      dispose = () => {
        editor.getModel()?.dispose();
        editor.dispose();
      };
    });
    return () => {
      closed = true;
      dispose();
    };
  }, []);
  return <div ref={ref} style={{ height: 245 }} />;
}
export function Practice({
  id,
  steps,
  pos,
  a,
  target,
  advance,
}: {
  advance: () => void;
  id: string;
  steps: Frame[];
  pos: number;
  a: number[];
  target: number;
}) {
  const [blank, setBlank] = useState("");
  const quiz: Record<string, [string, string]> = {
    pair: ["while (left ___ right)", "<"],
    brute: ["let right = left + ___", "1"],
    binary: ["if (nums[mid] < target) low = mid ___ 1", "+"],
    window: ["sum -= nums[i ___ k]", "-"],
    hash: ["const need = target ___ nums[i]", "-"],
    bubble: ["if (nums[i] ___ nums[i+1])", ">"],
    reverse: ["l++; r___", "--"],
    stack: ["work.___()", "pop"],
    queue: ["work.___()", "shift"],
    dfs: ["work.___()", "pop"],
    bfs: ["work.___()", "shift"],
    dp: ["Math.___(dp[i], take)", "max"],
  };
  const tokens =
    /\b(?:Math\.(?:max|min|floor|abs|sqrt)|push|pop|slice|has|get|set|length|Infinity|sort)\b/;
  const exampleLine =
    lessons[id][10].split("\n").find((l) => tokens.test(l)) ?? "return a;";
  const key = exampleLine.match(tokens)?.[0] ?? "return";
  const [snippet, missing] = quiz[id] ?? [exampleLine.replace(key, "___"), key];
  const [responded, mark] = useState(false);
  const next = steps[pos === steps.length - 1 ? 1 : pos + 1];
  const variable = Object.keys(next.vars).find(
    (k) => typeof next.vars[k] === "number",
  );
  const [guess, guessSet] = useState("");
  const [response, set] = useState(""),
    [edit, toggle] = useState(false);
  const index = pos === steps.length - 1 ? 0 : pos,
    answer = steps[index + 1].title;
  const choices = [
    ...new Set([
      answer,
      ...steps.map((s) => s.title),
      "Stop immediately",
      "Restart",
    ]),
  ]
    .slice(0, 3)
    .sort();
  const source = useRef(
    "function solve(nums, target) {\n  // Return the answer here\n}",
  );
  const worker = useRef<Worker>();
  useEffect(() => () => worker.current?.terminate(), []);
  function run() {
    const cases =
      id in additions
        ? [a, sample(id, true), sample(id)].map((nums) => ({ nums, t: target }))
        : [
            a,
            [1, 1, 2, 2, 3, 4, 5, 6, 7, 8],
            [-5, -4, -3, -2, -1, 0, 1, 2, 3, 4],
          ].map((nums, i) => ({
            nums,
            t: id === "window" ? target : i === 1 ? 2 : i === 2 ? 99 : target,
          }));
    const url = URL.createObjectURL(
      new Blob(
        [
          '"use strict"; self.onmessage=({data})=>{try{' +
            source.current +
            "\n;postMessage(data.map(({nums,t})=>solve(nums,t)))}catch(e){postMessage(String(e))}}",
        ],
        { type: "text/javascript" },
      ),
    );
    worker.current?.terminate();
    const w = (worker.current = new Worker(url));
    URL.revokeObjectURL(url);
    const finish = (s: string) => {
      clearTimeout(timer);
      w.terminate();
      if (worker.current === w) set(s);
    };
    const timer = setTimeout(() => finish("Time limit reached."), 1800);
    w.onerror = (e) => finish(e.message || "Check the syntax.");
    w.onmessage = ({ data }) => {
      if (!Array.isArray(data)) return finish(String(data));
      for (const [i, { nums, t }] of cases.entries()) {
        const want = trace(id, nums, t).at(-1)!.result!,
          got = data[i];
        if (
          ["pair", "brute", "hash"].includes(id) &&
          Array.isArray(got) &&
          got.length === 2 &&
          got[0] !== got[1] &&
          got.every(
            (v: number) => Number.isInteger(v) && v >= 0 && v < nums.length,
          ) &&
          nums[got[0]] + nums[got[1]] === t
        )
          continue;
        if (id === "binary" && Number.isInteger(got) && nums[got] === t)
          continue;
        if (JSON.stringify(got) !== JSON.stringify(JSON.parse(want)))
          return finish(
            "Check [" +
              nums +
              "] with parameter " +
              t +
              ". Expected " +
              want +
              ", received " +
              JSON.stringify(got),
          );
      }
      record(id, "solved");
      finish("All three examples passed.");
    };
    w.postMessage(cases);
  }
  return edit ? (
    <>
      <p>
        Write solve in JavaScript.{" "}
        {word(id) ? "Input is an array of character codes." : ""}{" "}
        {lessons[id][2]}{" "}
        {id in additions
          ? "Use the return format shown in the example"
          : ["pair", "hash", "brute"].includes(id)
            ? "two indices or []"
            : id === "window"
              ? "the maximum sum. The second parameter is k"
              : id === "binary"
                ? "the index or −1"
                : id === "dp"
                  ? "the maximum total"
                  : ["queue", "stack", "dfs", "bfs"].includes(id)
                    ? "the output array"
                    : "the modified array"}
        . Only run code you trust.
      </p>
      <p>
        {label(id)}. Example ·{" "}
        <code>
          solve([{a.join(", ")}], {target}) → {steps.at(-1)?.result}
        </code>
      </p>
      <Editor source={source} />
      <button className="primary mt-3" onClick={run}>
        Run tests
      </button>
      <p>{response}</p>
    </>
  ) : (
    <>
      <h2>Predict the next step</h2>
      <p>
        Step {index + 1} · {steps[index].title}
      </p>
      {choices.map((s) => (
        <button
          key={s}
          className="lesson"
          onClick={() => {
            if (!responded) record(id, answer === s ? "correct" : "wrong");
            mark(true);
            set((answer === s ? "Correct! " : "Try again. ") + next.why);
          }}
        >
          {s}
        </button>
      ))}
      <p>{response}</p>
      {variable && (
        <label>
          Next value of {variable}
          <input
            type="number"
            value={guess}
            onChange={(e) => guessSet(e.target.value)}
          />
          {guess !== "" &&
            (Number(guess) === next.vars[variable] ? "Correct" : next.why)}
        </label>
      )}
      {responded && (
        <button className="outline" onClick={advance}>
          Show next step
        </button>
      )}
      {
        <details>
          <summary>Fill in the missing code</summary>
          <p>
            <code>{snippet}</code>
          </p>
          <input
            aria-label="Missing code"
            placeholder="Replace ___"
            value={blank}
            onChange={(e) => setBlank(e.target.value)}
          />
          {blank && (
            <p>{blank.trim() === missing ? "Correct!" : lessons[id][7]}</p>
          )}
        </details>
      }
      <details>
        <summary>Interview question</summary>
        {lessons[id][9]}
      </details>
      <button
        className="primary mt-4"
        onClick={() => {
          set("");
          toggle(true);
        }}
      >
        Solve in JavaScript
      </button>
    </>
  );
}
