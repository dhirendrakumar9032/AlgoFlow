import fs from "node:fs";
import { build } from "esbuild";
const result = await build({
  entryPoints: ["src/registry.ts"],
  platform: "node",
  format: "esm",
  bundle: true,
  write: false,
});
const { all, categories, patterns } = await import(
  "data:text/javascript;base64," +
    Buffer.from(result.outputFiles[0].text).toString("base64")
);
let curriculum =
  "# AlgoFlow curriculum\n\nStart in the numbered order below. Use the prerequisite links to skip familiar material. Each entry names the primary home of a walkthrough. Related techniques appear across categories without increasing the walkthrough count. The scope includes both shipped and future concepts. Difficulty and time are teaching estimates.\n";
let status =
  "# Verification and implementation tracker\n\n20 December 2026 · " +
  all.length +
  " walkthroughs across " +
  categories.length +
  " categories. Counts include distinct implementations of one problem. A scope entry is a concept, technique or problem, so the scope column is not a problem quota. Matching labels are normalized by case and punctuation. Distinct operations on different containers retain their own context. Topic aliases can share an implementation.\n\n| Category | Scope entries | Implemented | Visualized | Automated checks per walkthrough¹ |\n|---|---:|---:|---:|---:|\n";
for (const c of categories) {
  const items = all.filter((p) => p.category === c.name),
    n = items.length;
  curriculum +=
    "\n## " +
    items[0].group +
    ". " +
    c.name +
    "\n\n" +
    c.goal +
    "\n\nPrerequisites · " +
    (c.requires.join(", ") || "None") +
    "\n\n| Playable lesson | Pattern | Time | Space |\n|---|---|---|---|\n" +
    items
      .map(
        (p) =>
          "| " +
          p.title +
          " | " +
          p.pattern +
          " | " +
          p.time +
          " | " +
          p.space +
          " |",
      )
      .join("\n") +
    "\n\nFull scope · " +
    c.topics.join(" • ") +
    "\n";
  status +=
    "| " +
    c.name +
    " | " +
    c.topics.length +
    " | " +
    n +
    " | " +
    n +
    " | " +
    n +
    " |\n";
}
curriculum +=
  "\n## Pattern recognition\n\n| Pattern | Clue | Check before applying |\n|---|---|---|\n" +
  Object.entries(patterns)
    .map(
      ([name, [signal, limit]]) =>
        "| " + name + " | " + signal + " | " + limit + " |",
    )
    .join("\n") +
  "\n";
status +=
  "\n¹ Last column counts walkthroughs with algorithm tests and component rendering checks. It does not count individual test cases. No category is marked fully complete.\n\n## Release checks\n\n- 196 Vitest checks across six files. Worked examples are checked against the actual algorithm for every lesson. A stock flow test covers hidden code, stepping backward, detail switching, focus mode and loading examples. Another test verifies label geometry across seven widths. The algorithm tests compare snapshots to the displayed implementation and independent examples. Rendering checks mount the first, middle and final steps plus practice in jsdom. Tests also exercise Explorer filtering, input changes, replay, all five sort comparisons and review tracking.\n- TypeScript, ESLint, Vite production compilation and standalone smoke test. The offline artifact inlines Monaco, so Vite reports a large chunk.\n- Browser access to local files was blocked. Check actual animation timing, real clipboard and worker behavior, mobile wrapping, focus, contrast and keyboard shortcuts in a real browser before production deployment.\n\n## Next work\n\n1. Exercise all routes at 360, 768 and 1440 px and validate the editor worker and persistence in a served session.\n2. Add variable-shape tree editing, weighted graph edge labels for dense graphs and a dedicated trie layout for long branches. The current graphs have four vertices, matrices are 3 × 3 and complete trees use level-order input.\n3. Add independent reference tests for more generated inputs, multiple approaches for remaining lessons, and additional wrong-decision simulations. Only sorted Two Sum has a dedicated wrong-pointer simulation.\n4. Follow the phase backlog in IMPLEMENTATION_PLAN.md. Planned concepts are listed as text only. The daily plans reuse live exercises and require self-assessment. There is no company-frequency model or certification of mastery.\n";
fs.writeFileSync("DSA_CURRICULUM.md", curriculum);
fs.writeFileSync("PROGRESS_TRACKER.md", status);
