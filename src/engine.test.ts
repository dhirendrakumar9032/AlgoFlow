import { it, expect } from "vitest";
import { trace } from "./engine";
import { legacy } from "./catalog";
import { lessons } from "./lessons";
for (const id in legacy)
  it(id + " matches the displayed implementation", () => {
    const solve = Function("return " + lessons[id][10])();
    for (let i = 0; i < 120; i++) {
      const nums = Array.from(
        { length: 2 + (i % 9) },
        (_, j) => (((i + 7) * (j + 11)) % 13) - 6,
      );
      if (["pair", "binary"].includes(id)) nums.sort((a, b) => a - b);
      const t = id === "window" ? 1 + (i % nums.length) : (i % 23) - 11;
      const steps = trace(id, nums, t);
      expect(JSON.parse(steps.at(-1)!.result!)).toEqual(solve([...nums], t));
      if (["pair", "hash", "brute"].includes(id))
        expect(!!steps.at(-1)?.success).toBe(
          nums.some((x, j) => nums.slice(j + 1).includes(t - x)),
        );
      if (id === "window")
        expect(+steps.at(-1)!.result!).toBe(
          Math.max(
            ...nums
              .slice(t - 1)
              .map((_, j) => nums.slice(j, j + t).reduce((x, y) => x + y, 0)),
          ),
        );
      if (id === "bubble")
        expect(steps.at(-1)?.a).toEqual([...nums].sort((a, b) => a - b));
    }
  });
it("discards the correct ends", () =>
  expect(
    trace("pair", [1, 2, 4, 6, 8, 10], 10)
      .filter((s) => s.line === 6)
      .map((s) => [s.left, s.right]),
  ).toEqual([
    [0, 5],
    [0, 4],
    [1, 4],
  ]));
