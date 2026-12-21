// @vitest-environment jsdom
import { it, expect } from "vitest";
import { render, cleanup } from "@testing-library/react";
import { teach } from "./teaching";
import { defaults } from "./lessons";
import { TeachingCanvas, markerPosition } from "./TeachingCanvas";
import { parseInput } from "./input";
it("shows the buying and selling days, profit and retained best on the same canvas", () => {
  const steps = teach("stock", defaults("stock"), 0);
  const f = steps.find((f) => f.stage === "record" && f.vars.sell === 5)!;
  const panel = render(
    <TeachingCanvas id="stock" f={f} advanced={false} explain />,
  );
  const words = panel.container.textContent;
  for (const value of [
    "Buy [3] · ₹1",
    "Sell [5] · ₹4",
    "₹4 − ₹1 = ₹3",
    "max(₹6, ₹3) = ₹6",
    "₹6 → ₹3",
  ])
    expect(words).toContain(value);
  expect(
    steps
      .find((f) => f.stage === "check" && f.vars.sell === 5)
      ?.notes.math.at(-1)?.truth,
  ).toBe(false);
  const move = steps.find((f) => f.stage === "move" && f.vars.low === 3)!;
  expect(move.notes.changes[1]).toMatchObject({
    previous: "₹2",
    current: "₹1",
    changed: true,
  });
  expect(move.notes.pointers.map((p) => p.index)).toEqual([3]);
  cleanup();
});
it("handles one day and validates prices across both modes", () => {
  for (const id of ["stock", "stockScan"]) {
    expect(parseInput(id, "7")).toEqual([7]);
    expect(parseInput(id, "-1,3")).toBeNull();
    for (const a of [
      [7],
      [1, 2, 3, 4, 5],
      [6, 5, 2, 1],
      [0, 0],
      [7, 1, 9, 1, 0],
    ]) {
      const result = Math.max(
        0,
        ...a.flatMap((x, i) => a.slice(i + 1).map((y) => y - x)),
      );
      const detailed = teach(id, a, 0),
        fast = teach(id, a, 0, true);
      expect(+detailed.at(-1)!.result!).toBe(result);
      expect(fast.at(-1)?.result).toEqual(detailed.at(-1)?.result);
      for (const f of fast)
        expect(f.notes).toEqual(detailed[f.sourceIndex].notes);
    }
  }
});
import { all } from "./registry";
import { problems } from "./problems";
import { trace } from "./engine";
for (const p of all)
  it("validates every worked example for " + p.id, () => {
    const q = problems[p.id];
    expect(q.examples.length).toBeGreaterThanOrEqual(2);
    for (const e of q.examples) {
      expect(JSON.parse(trace(p.id, e.a, e.t).at(-1)!.result!)).toEqual(
        e.answer,
      );
      expect(e.steps.length).toBeGreaterThanOrEqual(2);
    }
  });
import { sample, showInput } from "./input";
for (const p of all)
  it("narrates " + p.id + " without missing values", () => {
    for (const { a, t } of [
      ...problems[p.id].examples,
      { a: defaults(p.id), t: 2 },
      { a: sample(p.id, true), t: 1 },
      { a: sample(p.id), t: 2 },
    ]) {
      expect(parseInput(p.id, showInput(p.id, a))).toEqual(a);
      const steps = teach(p.id, a, t);
      const fast = teach(p.id, a, t, true);
      expect(steps.at(-1)?.result).toBe(fast.at(-1)?.result);
      for (const { notes } of steps) {
        expect(JSON.stringify(notes)).not.toMatch(/NaN|undefined/);
        expect(notes.math.length).toBeGreaterThan(0);
        expect(notes.reason.length).toBeGreaterThan(0);
      }
    }
  });

it("separates both callouts even on adjacent days at the edges of the board", () => {
  for (const width of [210, 252, 280, 320, 380, 640, 820])
    for (let count = 2; count <= 10; count++)
      for (let i = 0; i < count - 1; i++)
        for (let j = i + 1; j < count; j++) {
          const buy = markerPosition(
            { label: "Buy", index: i, color: "blue" },
            count,
            width,
            i,
          );
          const sell = markerPosition(
            { label: "Sell", index: j, color: "purple" },
            count,
            width,
            i,
          );
          expect(buy.labelX - buy.tagWidth / 2).toBeGreaterThanOrEqual(0);
          expect(sell.labelX + sell.tagWidth / 2).toBeLessThanOrEqual(width);
          expect(sell.labelX - buy.labelX).toBeGreaterThanOrEqual(
            sell.tagWidth + 7.99,
          );
        }
});
