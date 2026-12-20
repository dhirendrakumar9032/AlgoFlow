import type { Frame } from "./engine";
export const structures: Record<string, string[]> = {};
for (const id of ["stack", "queue", "dfs", "bfs"]) {
  const tree = id.length === 3,
    lifo = id === "stack" || id === "dfs";
  const verb = lifo ? "pop" : "shift",
    order = lifo ? "last" : "first";
  structures[id] = [
    tree ? "Trees" : lifo ? "Stack" : "Queue",
    tree
      ? lifo
        ? "Preorder DFS"
        : "Level Order BFS"
      : lifo
        ? "Stack Operations"
        : "Queue Operations",
    tree
      ? "Visit each node of a complete binary tree in " +
        (lifo ? "preorder." : "level order.")
      : "Insert the values in order, then remove them one by one.",
    lifo ? "O(n)" : "O(n²) with shift",
    id === "dfs" ? "O(log n)" : "O(n)",
    tree
      ? lifo
        ? "Explore a folder completely before opening its sibling."
        : "Read a seating chart row by row."
      : lifo
        ? "Stack plates on a counter. The newest plate comes off first."
        : "People join a line at the back and leave at the front.",
    tree
      ? "Which child should enter the worklist first?"
      : "Which value is next to leave?",
    tree
      ? lifo
        ? "Push the right child first. The left child then comes off the stack first."
        : "Queue left before right. Older nodes leave before newly discovered children. A queue with a head index makes traversal linear."
      : lifo
        ? "Removing the newest value reverses the input. Each push and pop takes amortized constant time."
        : "Removing the oldest value preserves order. JavaScript shift can reindex all remaining elements. A head index avoids this work.",
    tree
      ? "Children are at 2i + 1 and 2i + 2 for zero-based indexing."
      : "Removing from the wrong end changes the processing order.",
    tree
      ? "What changes for a tree with missing children?"
      : "How would you support a peek operation?",
    tree
      ? `function traverse(nums) {
  const work = [0], out = [];
  while (work.length) {
    const i = work.${verb}();
    out.push(nums[i]);
    for (const j of [${lifo ? "2*i+2, 2*i+1" : "2*i+1, 2*i+2"}]) {
      if (j < nums.length) work.push(j);
    }
  }
  return out;
}`
      : `function process(nums) {
  const work = [], out = [];
  for (const value of nums) work.push(value);
  while (work.length) {
    out.push(work.${verb}());
  }
  return out;
}`,
  ];
}
structures.dp = [
  "Dynamic programming",
  "Maximum Non-Adjacent Sum",
  "Maximize the total without choosing two neighboring values. Choosing nothing is allowed.",
  "O(n)",
  "O(n)",
  "Choose paid shifts with a rest day after every shift.",
  "If you take today, which previous day is still safe?",
  "For every prefix, keep the better of skipping today and adding today to the best total two days back. Each state uses only its two predecessors.",
  "Adding the previous best to today might include yesterday.",
  "How could you reduce the table to two variables?",
  `function earn(nums) {
  const dp = [0];
  for (let i = 0; i < nums.length; i++) {
    const take = nums[i] + (dp[i-1] ?? 0);
    dp.push(Math.max(dp[i], take));
  }
  return dp[nums.length];
}`,
];
export function structureTrace(id: string, a: number[]) {
  const tree = id === "dfs" || id === "bfs",
    lifo = id === "stack" || id === "dfs";
  const work: number[] = [],
    out: number[] = [],
    frames: Frame[] = [];
  function emit(
    line: number,
    left: number,
    title: string,
    why: string,
    vars: Frame["vars"],
    result?: string,
  ) {
    frames.push({
      a,
      left,
      right: -1,
      title,
      why,
      line,
      vars,
      comparisons: id === "dp" ? out.length - 1 : 0,
      swaps: 0,
      extra: [...work],
      keys: [...out],
      result,
      success: result !== undefined,
    });
  }
  if (id === "dp") {
    out.push(0);
    for (let i = 0; i < a.length; i++) {
      const take = a[i] + (out[i - 1] ?? 0),
        skip = out[i];
      emit(
        4,
        i,
        "Take or skip?",
        "Taking " +
          a[i] +
          " leaves the previous position unavailable. Add the best total from before that position.",
        { take, skip },
      );
      out.push(Math.max(skip, take));
      emit(
        5,
        i,
        take > skip ? "Take this value" : "Skip this value",
        "Store the larger total for the first " + (i + 1) + " positions.",
        { take, skip, best: out[i + 1] },
      );
    }
    emit(
      7,
      -1,
      "Best total",
      "The final cell covers every position.",
      { best: out[a.length] },
      String(out[a.length]),
    );
    return frames;
  }
  const vars = () => ({
    size: work.length,
    [lifo ? "top" : "front"]: a[lifo ? work.at(-1)! : work[0]] ?? "—",
    output: "[" + out.join(", ") + "]",
  });
  if (tree) {
    work.push(0);
    emit(
      2,
      0,
      "Start at the root",
      "The root is the first node waiting to be visited.",
      vars(),
    );
  } else
    a.forEach((v, i) => {
      work.push(i);
      emit(
        3,
        i,
        (lifo ? "Push " : "Enqueue ") + v,
        lifo
          ? "Add this item to the top of the stack."
          : "Add this item to the back of the line.",
        vars(),
      );
    });
  while (work.length) {
    const i = (lifo ? work.pop() : work.shift())!;
    if (tree)
      emit(
        4,
        i,
        "Choose the next node",
        lifo
          ? "Take the newest pending node from the stack."
          : "Take the oldest pending node from the queue.",
        vars(),
      );
    out.push(a[i]);
    emit(
      5,
      i,
      (tree ? "Visit " : lifo ? "Pop " : "Dequeue ") + a[i],
      tree
        ? "Append the node value to the traversal order."
        : lifo
          ? "The most recently added item comes out first."
          : "The item waiting longest comes out first.",
      vars(),
    );
    if (tree)
      for (const j of lifo ? [2 * i + 2, 2 * i + 1] : [2 * i + 1, 2 * i + 2])
        if (j < a.length) {
          work.push(j);
          emit(7, j, "Add child " + a[j], structures[id][7], vars());
        }
  }
  emit(
    tree ? 10 : 7,
    -1,
    "All items processed",
    "The worklist is empty. Read the output in removal order.",
    vars(),
    JSON.stringify(out),
  );
  return frames;
}
