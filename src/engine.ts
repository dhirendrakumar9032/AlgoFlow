import { additions, labTrace } from "./catalog";
import { structures, structureTrace } from "./structures";
export type Frame = {
  stage?: string;
  a: number[];
  active?: number[];
  rows?: Record<string, (string | number)[]>;
  left: number;
  right: number;
  mid?: number;
  line: number;
  title: string;
  why: string;
  vars: Record<string, string | number>;
  result?: string;
  success?: boolean;
  comparisons: number;
  swaps: number;
  extra?: number[];
  keys?: number[];
  sorted?: number;
};
export function trace(id: string, input: number[], target: number) {
  if (id in additions) return labTrace(id, input, target);
  if (id in structures) return structureTrace(id, input);
  const a = input.slice(),
    steps: Frame[] = [];
  let left = 0,
    right = a.length - 1,
    comparisons = 0,
    swaps = 0;
  const emit = (
    line: number,
    title: string,
    why: string,
    vars: Frame["vars"],
    more: Partial<Frame> = {},
  ) =>
    steps.push({
      a: a.slice(),
      left,
      right,
      line,
      title,
      why,
      vars,
      comparisons,
      swaps,
      ...more,
    });
  if (id === "pair" || id === "brute") {
    const brute = id === "brute";
    if (brute) right = 1;
    const values = () => ({ left, right, sum: a[left] + a[right], target });
    emit(
      3,
      "Initialize pointers",
      brute
        ? "Start with the first two positions. Test every distinct pair until one works."
        : "Place left at the smallest value and right at the largest. The sorted order lets us rule out one end at a time.",
      { left, right, sum: "—", target },
    );
    while (left < right && right < a.length) {
      const sum = a[left] + a[right],
        v = values();
      comparisons++;
      emit(
        brute ? 4 : 6,
        "Compare the sum",
        a[left] +
          " + " +
          a[right] +
          " = " +
          sum +
          ". " +
          (sum === target
            ? "That matches the target."
            : sum > target
              ? "The sum is too large."
              : "The sum is too small."),
        v,
      );
      if (sum === target) {
        emit(
          brute ? 5 : 7,
          "Pair found",
          "Return indices " +
            left +
            " and " +
            right +
            ". These are distinct positions, even if the values are equal.",
          v,
          { success: true, result: "[" + left + ", " + right + "]" },
        );
        return steps;
      }
      const up = sum < target;
      emit(
        brute ? (right === a.length - 1 ? 2 : 3) : up ? 8 : 9,
        brute
          ? "Try the next pair"
          : up
            ? "Move left forward"
            : "Move right back",
        brute
          ? right === a.length - 1
            ? "All partners for this left index are exhausted. Advance left and restart right."
            : "Keep left and advance right to test the next partner."
          : up
            ? "Even the largest partner is too small with " +
              a[left] +
              ". Moving left forward is the only way to increase the sum."
            : "Even the smallest partner is too large with " +
              a[right] +
              ". Move right back to find a smaller value.",
        v,
      );
      if (brute) {
        if (++right === a.length) {
          left++;
          right = left + 1;
        }
      } else if (up) left++;
      else right--;
    }
    emit(
      brute ? 8 : 11,
      "No pair found",
      "All distinct pairs have been ruled out.",
      { target },
      { result: "[]", left: -1, right: -1 },
    );
  } else if (id === "binary") {
    while (left <= right) {
      const mid = Math.floor((left + right) / 2),
        v = { low: left, mid, high: right, target };
      emit(
        4,
        "Find the middle",
        "Round down (" +
          left +
          " + " +
          right +
          ") / 2 to get index " +
          mid +
          ".",
        v,
        { mid },
      );
      comparisons++;
      if (a[mid] === target) {
        emit(5, "Target found", "Return the middle index " + mid + ".", v, {
          mid,
          success: true,
          result: String(mid),
        });
        return steps;
      }
      const up = a[mid] < target;
      emit(
        up ? 6 : 7,
        up ? "Discard the left half" : "Discard the right half",
        a[mid] +
          (up
            ? " is too small. Everything to its left is also too small."
            : " is too large. Everything to its right is also too large."),
        v,
        { mid },
      );
      if (up) left = mid + 1;
      else right = mid - 1;
    }
    emit(
      9,
      "Target missing",
      "The search interval is empty.",
      { target },
      { result: "-1", left: -1, right: -1 },
    );
  } else if (id === "window") {
    let sum = 0,
      best = -Infinity,
      start = 0;
    for (right = 0; right < a.length; right++) {
      sum += a[right];
      emit(
        4,
        "Add " + a[right],
        "Include the incoming value in the running total.",
        { sum, size: right - left + 1, best: best === -Infinity ? "—" : best },
      );
      if (right >= target) {
        sum -= a[left++];
        emit(
          5,
          "Remove " + a[left - 1],
          "Subtract the outgoing value to restore the chosen width.",
          { sum, size: target, best },
        );
      }
      if (right >= target - 1) {
        comparisons++;
        if (sum > best) {
          best = sum;
          start = left;
        }
        emit(
          6,
          "Check the window",
          "Compare this full window with the best sum seen so far.",
          { sum, size: target, best },
        );
      }
    }
    left = start;
    right = start + target - 1;
    emit(
      8,
      "Maximum sum",
      "This window has the largest total.",
      { best, size: target },
      { result: String(best), success: true },
    );
  } else if (id === "bubble") {
    const keys = a.map((_, i) => i);
    for (let end = a.length - 1; end > 0; end--) {
      for (left = 0; left < end; left++) {
        right = left + 1;
        comparisons++;
        const over = a[left] > a[right];
        emit(
          4,
          "Compare neighbors",
          over
            ? "The larger value belongs on the right. Swap these two boxes."
            : "Already in order. Keep both values in place.",
          { left, right, end },
          { keys: [...keys], sorted: end + 1 },
        );
        if (over) {
          [a[left], a[right]] = [a[right], a[left]];
          [keys[left], keys[right]] = [keys[right], keys[left]];
          swaps++;
          emit(
            5,
            "Swap neighbors",
            "The larger value moves closer to its final position.",
            { left, right, end },
            { keys: [...keys], sorted: end + 1 },
          );
        }
      }
    }
    emit(
      9,
      "Sorted",
      "Each pass fixed the largest remaining value at the end.",
      { swaps },
      {
        success: true,
        keys,
        result: JSON.stringify(a),
        sorted: 0,
        left: -1,
        right: -1,
      },
    );
  } else if (id === "hash") {
    right = -1;
    const seen = new Map<number, number>();
    for (left = 0; left < a.length; left++) {
      const need = target - a[left],
        v = () => ({
          index: left,
          need,
          map: JSON.stringify(Object.fromEntries(seen)),
        });
      comparisons++;
      emit(
        5,
        "Look for " + need,
        "Subtract " +
          a[left] +
          " from " +
          target +
          ". Check whether the missing partner is already stored.",
        v(),
      );
      if (seen.has(need)) {
        right = left;
        left = seen.get(need)!;
        emit(
          6,
          "Pair found",
          "The stored index is different from the current one.",
          { left, right, target },
          { success: true, result: JSON.stringify([left, right]) },
        );
        return steps;
      }
      seen.set(a[left], left);
      emit(
        7,
        "Remember this index",
        "Store the value as a key so later elements can find it.",
        v(),
      );
    }
    emit(
      9,
      "No pair found",
      "No complement appeared.",
      { target },
      { left: -1, result: "[]" },
    );
  } else if (id === "reverse") {
    const keys = a.map((_, i) => i);
    while (left < right) {
      comparisons++;
      emit(
        3,
        "Mirror the ends",
        "Swap the two remaining outer values.",
        { left, right },
        { keys: [...keys] },
      );
      [a[left], a[right]] = [a[right], a[left]];
      [keys[left], keys[right]] = [keys[right], keys[left]];
      swaps++;
      emit(
        4,
        "Swap complete",
        "These positions are final. Move both pointers inward.",
        { left, right },
        { keys: [...keys] },
      );
      left++;
      right--;
    }
    emit(
      7,
      "Reversed",
      "Every mirrored pair has traded places.",
      { swaps },
      { success: true, result: JSON.stringify(a), keys, left: -1, right: -1 },
    );
  }
  return steps;
}
