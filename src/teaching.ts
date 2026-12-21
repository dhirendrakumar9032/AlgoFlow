import { trace, type Frame } from "./engine";
import { trade, word } from "./input";
export type Scalar = string | number;
export type Pointer = {
  index: number;
  label: string;
  color: "blue" | "purple" | "yellow";
  value?: Scalar;
};
export type Change = {
  label: string;
  current: Scalar;
  previous?: Scalar;
  changed: boolean;
  color?: string;
};
export type MathLine = {
  label: string;
  expression: string;
  result?: Scalar;
  truth?: boolean;
};
export type LessonStep = Frame & { sourceIndex: number; notes: Notes };
export type Notes = {
  pointers: Pointer[];
  changes: Change[];
  math: MathLine[];
  reason: string;
  short: string;
  operation: string;
};
export function note(f: Frame): Notes {
  return {
    pointers: [],
    changes: [],
    math: [],
    operation: f.title,
    reason: f.why,
    short: "",
  };
}
export function change(
  n: Notes,
  label: string,
  current: Scalar,
  previous?: Scalar,
  color?: string,
) {
  n.changes.push({
    label,
    current,
    previous,
    changed: previous !== undefined && current !== previous,
    color,
  });
}
export function money(v: Scalar) {
  return (+v < 0 ? "−" : "") + "₹" + Math.abs(+v);
}
function stockNotes(id: string, frames: Frame[], i: number) {
  const f = frames[i],
    a = f.a,
    v = f.vars,
    n = note(f),
    prior = frames[i - 1]?.vars ?? {};
  const best = +v.best,
    low = +v.low,
    sell = +v.sell,
    scan = id === "stockScan";
  const ended = f.result !== undefined;
  const before = +v.previous,
    gain = +v.gain,
    stage = f.stage;
  const previousTrade = frames
    .slice(0, i)
    .reverse()
    .find(
      (x) =>
        x.stage === "record" && (x.vars.sell !== sell || x.vars.low !== low),
    );
  if (ended) {
    const win = frames.find(
      (x) => x.stage === "record" && x.vars.best === best && best > 0,
    );
    n.operation = best ? "Best single trade" : "Skip the trade";
    n.reason = win
      ? "Buy on Day " +
        (+win.vars.low + 1) +
        " and sell on Day " +
        (+win.vars.sell + 1) +
        ". The answer is the profit in rupees. A different pair of days may tie."
      : a.length === 1
        ? "There is no later day to sell. With no trade, profit is ₹0."
        : "No later price beats an earlier purchase. Doing nothing avoids a loss.";
    if (win) {
      n.pointers = [
        {
          index: +win.vars.low,
          label: "Buy",
          color: "blue",
          value: money(win.vars.buy),
        },
        {
          index: +win.vars.sell,
          label: "Sell",
          color: "purple",
          value: money(win.vars.price),
        },
      ];
      n.math.push({
        label: "Best sale − purchase",
        expression: money(win.vars.price) + " − " + money(win.vars.buy),
        result: money(best),
      });
    } else
      n.math.push({
        label: "Profit",
        expression: "No transaction",
        result: "₹0",
      });
    change(n, "Maximum profit", money(best), undefined, "green");
    n.short = n.reason;
    return n;
  }
  if (Number.isFinite(low)) {
    n.pointers.push({
      index: low,
      label: "Buy",
      color: "blue",
      value: money(a[low]),
    });
    if (Number.isFinite(sell))
      n.pointers.push({
        index: sell,
        label: "Sell",
        color: "purple",
        value: money(a[sell]),
      });
  }
  if (!scan) {
    change(n, "Buy index", low, prior.low, "blue");
    change(
      n,
      "Minimum price",
      money(a[low]),
      prior.low !== undefined ? money(a[+prior.low]) : undefined,
      "blue",
    );
  }
  if (Number.isFinite(gain)) {
    change(
      n,
      "Current profit",
      money(gain),
      previousTrade ? money(previousTrade.vars.gain) : undefined,
    );
    n.math.push({
      label: "Sell − buy",
      expression: money(v.price) + " − " + money(v.buy),
      result: money(gain),
    });
  }
  change(
    n,
    "Best profit",
    money(best),
    Number.isFinite(before) ? money(before) : undefined,
    "green",
  );
  if (stage === "sale")
    n.math.push({
      label: "Sale candidate",
      expression: "Day " + (sell + 1) + " · index " + sell,
      result: money(a[sell]),
    });
  if (stage === "buy")
    n.math.push({
      label: "Sell − buy",
      expression: money(a[sell]) + " − " + money(a[low]),
      result: "?",
    });
  if (stage === "test")
    n.math.push({
      label: "Profit > best?",
      expression: money(gain) + " > " + money(before),
      truth: gain > before,
    });
  if (stage === "record")
    n.math.push({
      label: "Maximum profit",
      expression: "max(" + money(before) + ", " + money(gain) + ")",
      result: money(best),
    });
  if (stage === "check")
    n.math.push({
      label: "Cheaper today?",
      expression: money(v.price) + " < " + money(v.buy),
      truth: +v.price < +v.buy,
    });
  if (stage === "move")
    n.math.push({
      label: "New minimum",
      expression: money(a[+prior.low]) + " → " + money(a[low]),
    });
  if (stage === "start")
    n.math.push({
      label: "Starting profit",
      expression: "No trade yet",
      result: "₹0",
    });
  if (!Number.isFinite(gain) && !ended)
    n.changes.splice(Math.max(0, n.changes.length - 1), 0, {
      label: "Current profit",
      current: "—",
      changed: false,
    });
  n.short =
    stage === "record"
      ? best > before
        ? "Update the record."
        : "Keep the previous record."
      : n.reason;
  return n;
}
export function teach(
  id: string,
  a: number[],
  target: number,
  advanced = false,
): LessonStep[] {
  const frames = trace(id, a, target);
  return frames
    .map((f, i) => {
      const notes = trade(id)
        ? stockNotes(id, frames, i)
        : context(id, frames, i, target);
      return {
        ...f,
        ...(trade(id) && f.result !== undefined
          ? { vars: { best: f.vars.best } }
          : {}),
        title: notes.operation,
        why: notes.reason,
        sourceIndex: i,
        notes,
      };
    })
    .filter((f, i) => {
      if (!advanced || i === 0 || f.result !== undefined) return true;
      if (trade(id)) return ["record", "move"].includes(f.stage ?? "");
      if (
        ["pair", "brute"].includes(id) &&
        f.title === "Compare the sum" &&
        Number(f.vars.sum) !== target
      )
        return false;
      if (
        id === "binary" &&
        f.line === 4 &&
        frames[i + 1]?.result === undefined
      )
        return false;
      return true;
    })
    .flatMap((step) => {
      const n = step.notes;
      if (
        advanced ||
        trade(id) ||
        step.result !== undefined ||
        n.math.length < 2 ||
        ["pair", "brute"].includes(id)
      )
        return [step];
      const first = n.math[0];
      const reason =
        first.truth !== undefined
          ? (first.truth ? "The check passes. " : "The check fails. ") +
            n.reason
          : first.label +
            " gives " +
            (first.result ?? first.expression) +
            ". Next, check " +
            n.math[1].label.toLowerCase() +
            ".";
      const before = {
        ...step,
        title: first.label,
        why: reason,
        notes: { ...n, operation: first.label, math: [first], reason },
      };
      return [before, step];
    });
}
const roles: Record<string, string[]> = {
  pair: ["Left", "Right"],
  brute: ["First", "Second"],
  binary: ["Low", "High"],
  bubble: ["Left", "Right"],
  reverse: ["Left", "Right"],
  hash: ["Key", "Partner"],
  window: ["Start", "End"],
  pairs: ["First", "Second"],
  kadane: ["Current"],
  rangeScan: ["Start", "End"],
  prefix: ["Add"],
  compact: ["Read", "Write"],
  greater: ["Waiting", "Current"],
  greaterScan: ["Find for", "Test"],
  unique: ["Start", "End"],
  distinctScan: ["Start", "End"],
  palindrome: ["Left", "Right"],
  middle: ["Slow", "Fast"],
  links: ["Current", "Saved"],
  heap: ["Child", "Parent"],
  quick: ["Scan", "Pivot"],
  merge: ["Start", "Last"],
  insertion: ["Left", "Right"],
  selection: ["Min", "Scan"],
  linear: ["Test"],
  lower: ["Mid"],
  matrix: ["Cell", "Mirror"],
  graph: ["From", "To"],
  dijkstra: ["From", "To"],
  bst: ["Parent", "Insert"],
  trie: ["Letter"],
  union: ["Root A", "Root B"],
  buckets: ["Key"],
  recursive: ["Call"],
  subsets: ["Choice"],
  gcd: ["First", "Second"],
  bits: ["Input"],
  jump: ["Start", "Limit"],
  stack: ["Item"],
  queue: ["Item"],
  bfs: ["Node"],
  dfs: ["Node"],
  dp: ["Day"],
};
const captions: Record<string, string> = {
  i: "Index",
  size: "Size",
  best: "Best",
  lo: "Low",
  hi: "High",
  target: "Target",
  sum: "Sum",
  left: "Left",
  right: "Right",
  total: "Total",
  count: "Count",
  gain: "Profit",
  skip: "Skip",
  take: "Take",
  end: "Ending sum",
  previous: "Last index",
  top: "Top",
  front: "Front",
  rear: "Rear",
  p: "Boundary",
  reach: "Reach",
  need: "Need",
  value: "Value",
  pivot: "Pivot",
  level: "Level",
  r: "Remainder",
  index: "Index",
  j: "Scan",
  low: "Low",
  high: "High",
  mid: "Mid",
  fast: "Fast",
  slow: "Slow",
  cur: "Current",
  prev: "Previous",
  tail: "Saved next",
};
const keys: Record<string, string> = {
  pair: "sum target",
  brute: "sum target",
  hash: "need",
  binary: "low mid high target",
  lower: "lo mid hi",
  window: "size sum best",
  prefix: "total",
  kadane: "end best",
  rangeScan: "total best",
  selection: "min",
  quick: "pivot",
  heap: "j",
  unique: "previous best",
  distinctScan: "best",
  stack: "top size",
  queue: "front size",
  bfs: "front size",
  dfs: "top size",
  dp: "take skip best",
  links: "prev cur tail",
  middle: "slow fast",
  buckets: "index load",
  jump: "reach",
  pairs: "count",
  bits: "count value",
  subsets: "count",
  trie: "p",
  graph: "level",
  dijkstra: "cost",
  gcd: "x y r",
};
function context(id: string, frames: Frame[], i: number, target: number) {
  const f = frames[i],
    p = frames[i - 1],
    prior = p?.vars ?? {},
    n = note(f),
    v = f.vars,
    a = f.a,
    l = f.left,
    r = f.right,
    L = a[l],
    R = a[r],
    m = f.mid ?? Number(v.mid),
    rows = f.rows ?? {},
    old = p?.rows ?? {},
    title = f.title;
  const calc = (label: string, expression: string, result?: Scalar) =>
    n.math.push({ label, expression, result });
  const test = (label: string, expression: string, truth: boolean) =>
    n.math.push({ label, expression, truth });
  const code = (x: number) => String.fromCharCode(x);
  const end = f.result !== undefined;
  const rolesHere = [...(roles[id] ?? ["Current", "Next"])];
  const graph = ["graph", "dijkstra", "union"].includes(id);
  if (
    id === "binary" &&
    f.line !== 4 &&
    f.mid !== undefined &&
    f.result === undefined
  )
    n.short =
      "Discard indices " + (f.line === 6 ? l + "–" + m : m + "–" + r) + ".";
  if (id === "hash" && f.line === 5)
    n.reason = Object.hasOwn(JSON.parse(String(v.map)), v.need)
      ? "A partner is already stored at index " +
        JSON.parse(String(v.map))[String(v.need)] +
        ". Its earlier position keeps the pair distinct."
      : "No earlier entry equals " +
        v.need +
        ". Save this value for a later partner.";
  if (id === "window" && f.line === 5)
    n.reason =
      "Remove " +
      a[l - 1] +
      " at index " +
      (l - 1) +
      " to keep exactly " +
      target +
      " consecutive values.";
  if (
    id === "hash" &&
    f.line === 7 &&
    prior.map !== undefined &&
    Object.hasOwn(JSON.parse(String(prior.map)), L)
  )
    n.reason =
      "We have seen " +
      L +
      " before. Replace its stored index with " +
      l +
      " so a later lookup still finds a distinct partner.";
  if (id === "prefix" && l >= 0)
    n.reason =
      "The first " +
      l +
      " items total " +
      prior.total +
      ". Including " +
      L +
      " gives " +
      v.total +
      " for the first " +
      (l + 1) +
      " items.";
  if (id === "binary" && f.line === 4)
    n.reason =
      "Check index " +
      m +
      " first. Its value is " +
      a[m] +
      ", and the target is " +
      target +
      ".";
  if (id === "kadane" && title === "Keep the record")
    n.reason =
      +v.end > +prior.best
        ? "This run beats " +
          prior.best +
          ", so raise the best total to " +
          v.best +
          "."
        : "The current run does not beat " +
          prior.best +
          ". Keep that earlier total.";
  if (id === "bubble" && f.line === 4)
    n.reason =
      L > R
        ? L +
          " is larger than " +
          R +
          ". They are in the wrong order, so swap them next."
        : L +
          " is no larger than " +
          R +
          ". Keep this pair in its current order.";
  if (id === "dijkstra" && title.startsWith("Try edge"))
    n.reason =
      +v.via < +rows.dist[r]
        ? "This cheaper route goes through vertex " +
          l +
          ". The estimate for " +
          r +
          " will decrease to " +
          v.via +
          "."
        : "There is already a route costing " +
          rows.dist[r] +
          ". The proposed cost does not improve it.";
  if (id === "dp" && f.line === 5)
    n.reason =
      +v.take > +v.skip
        ? "Including this shift gives " +
          v.take +
          ", which beats skipping it. Store " +
          v.best +
          "."
        : "Skipping this shift gives at least as much. Keep " +
          v.skip +
          " without working today.";
  if (id === "lower" && f.result === undefined) change(n, "Target", target);
  if (
    id === "bits" &&
    v.mask === undefined &&
    prior.value !== undefined &&
    f.result === undefined
  )
    change(n, "Bit cleared", Math.log2(+prior.value - Number(v.value)));
  if (id === "bfs" || id === "dfs")
    change(n, "Visited", f.keys?.length ?? 0, p?.keys?.length);
  if (id === "subsets" && rows.path)
    change(n, "Chosen", rows.path.length, old.path?.length);
  if (id === "recursive")
    change(n, "Stack depth", rows.stack?.length ?? 0, old.stack?.length);
  if (id === "quick" && v.p !== undefined && !end)
    change(n, "Partition starts", v.p, prior.p);
  if (id === "trie" && v.p !== undefined && !end)
    n.pointers.push({ label: "Node", index: +v.p, color: "purple" });

  if (id === "links" && title === "Reverse one link") rolesHere[1] = "Previous";
  if (id === "greater" && r === -1) rolesHere[0] = "Current";
  if (id === "merge" && r === -1) rolesHere[0] = "Write";
  if (id === "quick" && r === -1) rolesHere[0] = "Pivot";
  if (id === "quick" && title === "Grow the lower partition")
    rolesHere.splice(0, 2, "Boundary", "Scan");
  if (id === "selection" && title === "Fix one position")
    rolesHere.splice(0, 2, "Place", "From");
  if (id === "bst" && r === -1) rolesHere[0] = "New leaf";
  if (id === "recursive" && v.value !== undefined) rolesHere[0] = "Return";
  if (id === "bfs" || id === "dfs")
    rolesHere[0] = f.line === 7 ? "Child" : f.line === 2 ? "Root" : "Visit";
  if (id === "stack" || id === "queue")
    rolesHere[0] = f.line === 3 ? "In" : "Out";
  if (id === "union" && r === -1) rolesHere[0] = "Vertex";
  if (id === "window") {
    if (f.line === 4) rolesHere[1] = "Incoming";
    if (f.line === 5) rolesHere[0] = "New start";
  }
  const indices = f.active ?? [l, r];
  const values = id === "matrix" ? rows.grid : a;
  if (!end || ["pair", "binary", "brute", "hash", "window"].includes(id)) {
    indices.forEach((j, k) => {
      if (j < 0 || j >= (id === "union" ? 6 : a.length)) return;
      const value = graph
        ? undefined
        : word(id)
          ? code(a[j]).replace(" ", "space")
          : values?.[j];
      n.pointers.push({
        index: j,
        label: rolesHere[k] ?? "Current",
        color: k === 0 ? "blue" : "purple",
        value,
      });
    });
    if (id === "binary" && f.mid !== undefined)
      n.pointers.push({ index: m, label: "Mid", color: "yellow", value: a[m] });
  }
  for (const key of (keys[id] ?? "").split(" ")) {
    if (v[key] === undefined) continue;
    const label =
      id === "trie"
        ? "Node"
        : id === "buckets" && key === "index"
          ? "Bucket"
          : id === "selection"
            ? "Min index"
            : id === "heap"
              ? "Child index"
              : (captions[key] ?? key);
    change(n, label, v[key], prior[key], key === "best" ? "green" : undefined);
  }
  if (id === "hash") change(n, "Target", target);
  if (id === "bfs" || id === "queue")
    change(
      n,
      "Rear",
      a[f.extra?.at(-1) ?? -1] ?? "—",
      p ? (a[p.extra?.at(-1) ?? -1] ?? "—") : undefined,
    );
  if (id === "graph" || id === "dijkstra") {
    const dist = rows.dist ?? [];
    if (id === "graph")
      change(
        n,
        "Discovered",
        dist.flatMap((d, k) => (Number(d) >= 0 ? [k] : [])).join(", "),
      );
    else if (v.v !== undefined)
      change(
        n,
        "Distance to " + v.v,
        String(dist[+v.v]).replace("Infinity", "∞"),
        String(old.dist?.[+v.v]).replace("Infinity", "∞"),
      );
  }
  if (end) {
    n.short =
      "Return " +
      (f.result!.length > 70 ? "the completed collection." : f.result);
    if (f.result!.length <= 85) calc("Return", f.result!);
    else calc("Return", JSON.parse(f.result!).length + " results");
    if (id === "trie" && rows.ends) calc("Final word", "End at node " + v.p);
    if (id === "pair" || id === "brute" || id === "hash")
      n.reason = f.success
        ? L +
          " + " +
          R +
          " = " +
          target +
          ". Return the two positions " +
          l +
          " and " +
          r +
          "."
        : f.why;
    return n;
  }
  const swap = () => calc("Exchange", p.a[l] + " ↔ " + p.a[r], L + " , " + R);
  const max = (label: string, x: Scalar, y: Scalar, z: Scalar) =>
    calc(label, "max(" + x + ", " + y + ")", z);
  switch (id) {
    case "brute":
    case "pair": {
      if (v.sum === "—") {
        calc("Target", "Find a pair totaling " + target);
        break;
      }
      const s = L + R;
      calc("Pair sum", L + " + " + R, s);
      test("Match?", s + " = " + target, s === target);
      if (id === "pair" && [8, 9].includes(f.line)) {
        const up = f.line === 8,
          removed = up ? L : R;
        n.reason =
          s +
          (up ? " < " : " > ") +
          target +
          ". Even the " +
          (up ? "largest" : "smallest") +
          " remaining partner gives too " +
          (up ? "little" : "much") +
          ". Discard index " +
          (up ? l : r) +
          " (" +
          removed +
          ") and move " +
          (up ? "left to " + (l + 1) : "right to " + (r - 1)) +
          ".";
        n.short = "Discard " + removed + " at index " + (up ? l : r) + ".";
      }
      break;
    }
    case "binary":
      if (f.line === 4)
        calc("Middle index", "floor((" + l + " + " + r + ") / 2)", m);
      else {
        test("Below target?", a[m] + " < " + target, a[m] < target);
        calc(
          "Eliminate indices",
          a[m] < target ? l + " through " + m : m + " through " + r,
        );
      }
      break;
    case "linear":
      test("Match?", L + " = " + target, L === target);
      break;
    case "lower":
      if (title === "Split the interval")
        calc("Midpoint", "floor((" + v.lo + " + " + v.hi + ") / 2)", m);
      else test("Move low?", a[m] + " < " + target, a[m] < target);
      break;
    case "window":
      if (f.line === 4)
        calc("Add incoming", (prior.sum ?? 0) + " + " + R, v.sum);
      if (f.line === 5)
        calc(
          "Remove index " + (l - 1),
          prior.sum + " − (" + a[l - 1] + ")",
          v.sum,
        );
      if (f.line === 6) {
        max(
          "Best window",
          prior.best === "—" ? "−∞" : prior.best,
          v.sum,
          v.best,
        );
        n.reason =
          prior.best === "—"
            ? "This is our first complete window of " +
              target +
              " values. Its sum sets the initial record."
            : Number(v.sum) > Number(prior.best)
              ? "This window beats the earlier total of " +
                prior.best +
                ". Save " +
                v.best +
                "."
              : "This sum does not exceed " +
                v.best +
                ". Keep the earlier maximum.";
      }
      change(n, "Width k", target);
      break;
    case "prefix":
      if (l < 0) calc("Before any item", "Prefix[0]", 0);
      else
        calc(
          "Prefix[" + (l + 1) + "]",
          prior.total + " + (" + L + ")",
          v.total,
        );
      break;
    case "kadane":
      if (!p) calc("First value", "End and best", L);
      else if (title === "Keep the record")
        max("Best overall", prior.best, v.end, v.best);
      else {
        calc("Extend", prior.end + " + (" + L + ")", +prior.end + L);
        max("Start vs extend", L, +prior.end + L, v.end);
      }
      break;
    case "rangeScan":
      calc(
        "Current total",
        (l === r ? 0 : prior.total) + " + (" + R + ")",
        v.total,
      );
      max("Best", prior.best ?? a[0], v.total, v.best);
      break;
    case "bubble":
    case "insertion":
    case "reverse":
      if (f.swaps > (p?.swaps ?? 0)) swap();
      else if (id === "reverse")
        calc("Mirror index", a.length + " − 1 − " + l, r);
      else test("Swap?", L + " > " + R, L > R);
      break;
    case "selection":
      if (title === "Fix one position") swap();
      else {
        const before = v.j === +v.i + 1 ? +v.i : +prior.min;
        test("New minimum?", R + " < " + a[before], R < a[before]);
      }
      break;
    case "quick":
      if (title === "Choose the final key")
        calc("Pivot", "Value at index " + l, L);
      else if (title === "Fix the pivot")
        calc("Final position", "Pivot " + v.pivot + " → index " + l);
      else if (title === "Grow the lower partition") swap();
      else test("Move left?", L + " < " + v.pivot, L < +v.pivot);
      break;
    case "merge": {
      const left = rows.left ?? [],
        right = rows.right ?? [];
      if (title === "Split the range")
        calc("Split at", "floor((" + v.lo + " + " + v.hi + ") / 2)", v.mid);
      else if (title === "Extend the merge")
        calc("Write", "Output[" + l + "]", L);
      else if (left.length && right.length)
        test("Take left?", left[0] + " ≤ " + right[0], +left[0] <= +right[0]);
      else calc("One buffer empty", "Next value", left[0] ?? right[0]);
      break;
    }
    case "compact":
      if (title === "Place at the write index")
        calc("Write", "Index " + r + " receives", R);
      else test("Keep?", L + " ≠ 0", L !== 0);
      break;
    case "hash": {
      const map = JSON.parse(String(v.map));
      calc("Missing partner", target + " − (" + L + ")", v.need);
      if (f.line === 5)
        test("Already stored?", v.need + " in map", Object.hasOwn(map, v.need));
      else calc("Save key → index", L + " → " + l);
      break;
    }
    case "buckets":
      calc("Bucket", "((" + v.key + " % 4) + 4) % 4", v.index);
      calc("Chain length", "Bucket " + v.index, rows[String(v.index)].length);
      break;
    case "palindrome":
      test("Equal letters?", code(L) + " = " + code(R), L === R);
      break;
    case "unique":
      if (v.previous !== undefined) {
        const before = Number(prior.left ?? 0);
        max("Left boundary", before, +v.previous + 1, v.left);
        n.operation =
          +v.left > before
            ? "Move past the duplicate"
            : "Keep the left boundary";
        n.reason =
          +v.previous === -1
            ? "This is the first " +
              code(R) +
              ". No earlier copy needs to leave."
            : +v.previous < before
              ? "The earlier " +
                code(R) +
                " is already outside this window. Do not move backward."
              : "Exclude the previous " +
                code(R) +
                " at index " +
                v.previous +
                " so each remaining letter occurs once.";
      } else {
        calc("Length", r + " − " + l + " + 1", r - l + 1);
        max("Best length", prior.best, r - l + 1, v.best);
      }
      break;
    case "distinctScan":
      if (title === "Measure distinct letters")
        max("Longest", prior.best, r - l + 1, v.best);
      else
        test("Seen before?", code(R) + " in set", title === "Duplicate found");
      break;
    case "links":
      if (title === "Save the suffix")
        calc("Save next", "next[" + l + "]", v.tail === -1 ? "null" : v.tail);
      else calc("Rewire", "next[" + l + "] · " + v.tail + " → " + v.prev);
      break;
    case "middle":
      calc("Slow · 1 link", (prior.slow ?? 0) + " → " + l);
      calc(
        "Fast · 2 links",
        (prior.fast ?? 0) + " → " + (r === -1 ? "null" : r),
      );
      break;
    case "greater":
      if (r >= 0) test("Resolve?", R + " > " + L, R > L);
      else calc("Push index", String(l), "value " + L);
      break;
    case "greaterScan":
      test("Larger?", R + " > " + L, R > L);
      break;
    case "heap":
      if (title === "Rise one level") swap();
      else {
        calc("Parent index", "floor((" + l + " − 1) / 2)", r);
        test("Move child up?", L + " < " + R, L < R);
      }
      break;
    case "jump":
      if (title === "Extend the frontier")
        max("Farthest", prior.reach, l + L, v.reach);
      else test("Reachable?", l + " ≤ " + v.reach, l <= +v.reach);
      break;
    case "bits":
      if (v.mask !== undefined) calc("Mask", v.value + " − 1", v.mask);
      else if (p)
        calc("Bitwise AND", prior.value + " & " + prior.mask, v.value);
      else calc("Set bits", "No ones remain", 0);
      break;
    case "gcd":
      if (v.r !== undefined) calc("Remainder", v.x + " % " + v.y, v.r);
      else calc("Second number", "Already zero");
      break;
    case "recursive":
      if (v.value !== undefined)
        calc(
          "Return sum(" + l + ")",
          L + " + (" + (+v.value - L) + ")",
          v.value,
        );
      else if (v.result === 0 || l === a.length)
        calc("Empty suffix", "sum(" + a.length + ")", 0);
      else
        calc("Pending call", "sum(" + l + ")", L + " + sum(" + (l + 1) + ")");
      break;
    case "subsets":
      calc(
        title === "Record subset" ? "Save a copy" : "Chosen path",
        "[" + (rows.path ?? []).join(", ") + "]",
      );
      calc(
        "Undecided",
        a.slice(+v.i + (title === "Record subset" ? 0 : 1)).join(", ") ||
          "None",
      );
      break;
    case "matrix":
      calc(
        "Mirror cells",
        "(" + v.r + ", " + v.c + ") ↔ (" + v.c + ", " + v.r + ")",
      );
      break;
    case "graph":
      if (r < 0) calc("Current level", "distance[" + l + "]", v.level);
      else if (title.startsWith("Check"))
        test("Unvisited?", "distance[" + r + "] = −1", rows.dist[r] === -1);
      else calc("Distance to " + r, rows.dist[l] + " + 1", rows.dist[r]);
      break;
    case "dijkstra":
      if (r < 0) calc("Smallest unsettled", "distance[" + l + "]", v.cost);
      else {
        const via = +v.via,
          prev = title === "Lower the estimate" ? old.dist[r] : rows.dist[r];
        calc(
          "Cost via " + l,
          rows.dist[l] + " + " + (v.weight ?? prior.weight),
          via,
        );
        test(
          "Improve?",
          via + " < " + (prev === Infinity ? "∞" : prev),
          via < +prev,
        );
      }
      break;
    case "bst":
      if (r >= 0) test("Go left?", R + " < " + L, R < L);
      else calc("New link", "Parent " + v.p + " → node " + l);
      break;
    case "trie":
      calc(
        "Trie path",
        title === "Finish a word"
          ? "Restart at root"
          : code(L) + " → node " + v.p,
      );
      break;
    case "union":
      if (r >= 0) test("Already connected?", l + " = " + r, l === r);
      else calc("Shorten path", "parent[" + l + "]", rows.parent[l]);
      break;
    case "pairs":
      calc("New pair", "(" + l + ", " + r + ") → total", v.count);
      break;
    case "intervals":
      if (v.start !== undefined) {
        const previous = old.merged?.at(-1);
        if (previous)
          test(
            "Overlap?",
            v.start + " ≤ " + String(previous).split("…")[1],
            title === "Combine overlapping ranges",
          );
        calc("Current coverage", String(rows.merged.at(-1)));
      } else calc("Intervals", "Sorted by start", v.count);
      break;
    case "dp":
      calc("Take day " + (l + 1), L + " + " + (f.keys?.[l - 1] ?? 0), v.take);
      if (f.line === 5) max("Best so far", v.skip, v.take, v.best);
      break;
    case "stack":
    case "queue":
      calc(
        f.line === 3 ? "Add " + L : "Remove " + L,
        "Size " + (prior.size ?? 0) + " → " + v.size,
      );
      break;
    case "bfs":
    case "dfs": {
      const path = [l];
      while (path[0] > 0) path.unshift(Math.floor((path[0] - 1) / 2));
      calc(
        id === "dfs" ? "Branch indices" : "Level " + (path.length - 1),
        path.join(" → "),
      );
      if (l > 0) calc("Parent → child", a[path.at(-2)!] + " → " + L);
      break;
    }
  }
  if (!n.math.length) {
    for (const [name, value] of Object.entries(v))
      change(n, name, value, prior[name]);
    calc("Decision", title);
  }
  if (id === "heap" && title === "Check the parent")
    n.reason =
      L < R
        ? "The child costs less than its parent, so move it up."
        : "The parent is already no larger than the child. Stop here.";
  if (id === "selection" && title === "Find the minimum")
    n.reason =
      (n.math[0].truth
        ? "This is the smallest value in the scan so far."
        : "The previous minimum is still small enough.") +
      " Keep index " +
      v.min +
      " as the candidate.";
  if (id === "intervals" && v.start !== undefined && !old.merged?.length)
    n.reason = "This is the first interval. Start a new covered range.";
  if (!n.short) n.short = n.reason.split(/(?<=\.) /)[0];
  return n;
}
