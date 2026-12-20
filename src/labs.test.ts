import { it, expect } from "vitest";
import { additions } from "./catalog";
import { registry, categories, all } from "./registry";
import { trace } from "./engine";
import { parseInput, showInput, sample } from "./input";
import { defaults } from "./lessons";
for (const id in additions)
  it(id + " runs the visible code on validated examples", () => {
    const p = registry[id],
      fn = Function("return " + p.code)();
    for (const a of [defaults(id), sample(id, true), sample(id)]) {
      expect(parseInput(id, showInput(id, a))).toEqual(a);
      const frames = trace(id, a, 3);
      expect(frames.length).toBeGreaterThan(1);
      expect(JSON.parse(frames.at(-1)!.result!)).toEqual(fn([...a], 3));
      expect(trace(id, a, 3)).toEqual(frames);
      for (const f of frames)
        expect(p.code.split("\n")[f.line - 1]?.trim()).toBeTruthy();
    }
  });
it("every group is reachable", () =>
  categories.forEach((c) =>
    expect(all.some((p) => p.category === c.name)).toBe(true),
  ));
it("rejects malformed inputs", () => {
  for (const [id, s] of [
    ["graph", "1,0"],
    ["trie", "no"],
    ["lower", "2,1"],
    ["union", "0,6"],
    ["matrix", "1,2"],
    ["bits", "256"],
    ["jump", "-1,2"],
    ["subsets", "1 2 3 4 5 6"],
  ])
    expect(parseInput(id, s)).toBeNull();
});
it("matches known answers without using the code listing", () => {
  const cases: Record<string, unknown> = {
    stockScan: 6,
    rangeScan: 36,
    greaterScan: [8, 8, -1, 7, -1, 6, 6, -1],
    distinctScan: 2,
    merge: [1, 2, 3, 4, 5, 6, 7, 8],
    quick: [1, 2, 3, 4, 5, 6, 7, 8],
    intervals: [
      [1, 6],
      [8, 11],
    ],
    dijkstra: [0, 4, 2, 5],
    pairs: 28,
    prefix: [0, 1, 3, 7],
    kadane: 6,
    stock: 6,
    compact: [3, 2, 4, 1, 0, 0, 0],
    insertion: [1, 2, 3, 4, 5, 6, 7, 8],
    selection: [1, 2, 3, 4, 5, 6, 7, 8],
    linear: 6,
    lower: 2,
    palindrome: true,
    unique: 2,
    buckets: [
      [8, 4],
      [5, 1],
      [2, 6],
      [7, 3],
    ],
    middle: 4,
    links: [-1, 0, 1, 2, 3, 4, 5, 6],
    greater: [8, 8, -1, 7, -1, 6, 6, -1],
    heap: [1, 2, 3, 5, 7, 8, 4, 6],
    jump: true,
    bits: 4,
    gcd: 6,
    recursive: 36,
    subsets: [[1, 2, 3], [1, 2], [1, 3], [1], [2, 3], [2], [3], []],
    matrix: [1, 4, 7, 2, 5, 8, 3, 6, 9],
    graph: [0, 1, 1, 2],
    bst: [
      [1, 3, 4, -1, 7, 6, -1, -1],
      [2, 5, -1, -1, -1, -1, -1, -1],
    ],
    trie: [3, 4],
    union: [2, 2, 4, 4, 4, 5],
  };
  for (const [id, want] of Object.entries(cases))
    expect(
      JSON.parse(
        trace(id, id === "prefix" ? [1, 2, 4] : defaults(id), 3).at(-1)!
          .result!,
      ),
      id,
    ).toEqual(want);
});
