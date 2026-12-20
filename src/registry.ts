import { meta, syllabus } from "./catalog";
import { lessons, defaults } from "./lessons";
import { sample, label } from "./input";
const goals = [
  "Count work as a function of input size and distinguish a bound from an exact count.",
  "Use direct indexing to maintain a useful fact about a prefix or interval.",
  "Choose a character model, then separate contiguous substrings from subsequences.",
  "Trade space for lookup speed and explain the cost of collisions.",
  "Move two positions only when a discarded candidate cannot change the answer.",
  "Maintain a contiguous range, updating only what enters or leaves.",
  "Choose a search by verifying ordering or a monotone predicate.",
  "Compare movement, stability and the number of comparisons.",
  "Follow successors safely and preserve reachability while rewiring.",
  "Use the newest unresolved item to guide the next operation.",
  "Process arrivals in order and account for the cost of removing the front.",
  "Name the smaller problem, stopping condition and return value.",
  "Branch on a choice and restore state before visiting its sibling.",
  "Match a traversal order to the information needed by each node.",
  "Use the ordering invariant to choose exactly one subtree.",
  "Maintain a priority extreme without ordering the entire collection.",
  "Choose a representation and reason about the frontier and visited state.",
  "Prove that an irreversible choice keeps an optimal solution possible.",
  "Define a state and reuse earlier answers without mixing incompatible choices.",
  "Share paths for equal prefixes and separate complete keys from prefixes.",
  "Model values as bits and explain which positions change.",
  "Use divisibility, remainders and counting identities to reduce work.",
  "Choose a structure by its update and query requirements.",
  "Convert row and column coordinates to indices and bound each visit.",
];
const prerequisites = [
  [],
  [1],
  [2],
  [2],
  [2],
  [2, 4],
  [2],
  [2],
  [2],
  [2],
  [2],
  [1, 2],
  [12],
  [10, 11, 12],
  [14, 7],
  [14, 8],
  [10, 11],
  [2],
  [2, 12],
  [3, 14],
  [1],
  [1],
  [14, 17],
  [2],
];
export const categories = syllabus.map(({ name, topics }, i) => ({
  name,
  topics,
  goal: goals[i],
  requires: prerequisites[i].map((j) => syllabus[j - 1].name),
}));
export const sorts = ["bubble", "selection", "insertion", "merge", "quick"],
  sums = ["brute", "hash", "pair"];
export const families = [
  sums,
  sorts,
  ["linear", "binary"],
  ["stockScan", "stock"],
  ["rangeScan", "kadane"],
  ["greaterScan", "greater"],
  ["distinctScan", "unique"],
];
export const approaches = (id: string) =>
  families.find((group) => group.includes(id)) ?? [id];
export const operations = new Set(
  "pairs prefix buckets middle links heap matrix bst trie stack queue recursive union".split(
    " ",
  ),
);
export const patterns: Record<string, [string, string, string]> = {
  "Two Pointers": [
    "Ordered pairs or mirrored positions",
    "If ordering gives no safe elimination, use a map or check every pair.",
    "pair",
  ],
  "Sliding Window": [
    "A contiguous range with cheap updates",
    "A negative value can decrease a sum on expansion. A positive-only shrinking rule would fail.",
    "unique",
  ],
  "Prefix Sum": [
    "Repeated range totals over static data",
    "Frequent edits require rebuilding the suffix. Consider a Fenwick tree.",
    "prefix",
  ],
  "Hash Map": [
    "An exact complement or repeated key",
    "A map alone cannot efficiently answer nearest-key queries.",
    "hash",
  ],
  "Fast and Slow Pointers": [
    "One successor per node and unknown chain length",
    "A branching graph has no unique next step. Use a visited set.",
    "middle",
  ],
  "Binary Search": [
    "An ordered sequence or a test that changes truth only once",
    "A false, true, false predicate cannot discard one half safely.",
    "lower",
  ],
  "Monotonic Stack": [
    "First greater neighbor or nearest smaller boundary",
    "For a fixed-width maximum, expired indices also need removal from the front.",
    "greater",
  ],
  Heap: [
    "A changing minimum or top k",
    "For a single minimum in a static input, scan once.",
    "heap",
  ],
  BFS: [
    "Fewest moves when every move costs one",
    "An expensive one-edge route can lose to two cheaper edges.",
    "graph",
  ],
  DFS: [
    "Explore a whole branch before its siblings",
    "The first path found may be longer than another path.",
    "dfs",
  ],
  Backtracking: [
    "Generate choices subject to constraints",
    "When only a count matters, repeated suffix states may be cheaper to cache.",
    "subsets",
  ],
  "Dynamic Programming": [
    "Different histories leave the same future choices",
    "If earlier decisions still affect future costs, include them in the state.",
    "dp",
  ],
  Greedy: [
    "One choice dominates the others or can be exchanged safely",
    "With coins 1, 3, 4 and target 6, taking 4 first costs three coins instead of two.",
    "jump",
  ],
  "Union Find": [
    "Connectivity under repeated merges",
    "Arbitrary edge deletion can split components. A merge-only structure cannot undo this.",
    "union",
  ],
  Trie: [
    "Many lookups share initial characters",
    "For exact membership alone, a set is often simpler.",
    "trie",
  ],
  "Merge Intervals": [
    "Overlapping time ranges that can be sorted by start",
    "If touching intervals are distinct, equality must not merge them.",
    "intervals",
  ],
  "Divide and Conquer": [
    "Independent smaller instances with a cheap combination",
    "Overlapping subproblems can multiply work. Cache shared answers.",
    "merge",
  ],
};
export const registry = Object.fromEntries(
  Object.entries(lessons).map(([id, values]) => {
    const [
      topic,
      title,
      description,
      time,
      space,
      analogy,
      question,
      reason,
      pitfall,
      followUp,
      code,
    ] = values;
    const tags = meta(id);
    return [
      id,
      {
        id,
        ...tags,
        title,
        topic,
        description,
        time,
        space,
        analogy,
        question,
        reason,
        pitfall,
        followUp,
        code,
        constraints: label(id),
        examples: [defaults(id), sample(id, true)],
        prerequisites: categories[tags.group - 1].requires,
        approaches: approaches(id),
        minutes: tags.difficulty === "Easy" ? 15 : 25,
      },
    ];
  }),
);
export type Problem = (typeof registry)[string];
export const order = [
  1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15, 16, 17, 18, 19, 20, 21, 22,
  23, 24,
];
export const all = Object.values(registry).sort(
  (a, b) =>
    order.indexOf(a.group) - order.indexOf(b.group) || a.minutes - b.minutes,
);
export const related = (id: string) =>
  all.filter(
    (p) =>
      p.id !== id &&
      (p.group === registry[id].group ||
        p.pattern === registry[id].pattern ||
        approaches(id).includes(p.id) ||
        p.prerequisites.includes(registry[id].category) ||
        registry[id].prerequisites.includes(p.category)),
  );

export const scenarios: Record<string, string> = {
  "Two Pointers":
    "Two shelf prices in ascending order must total exactly ₹500. Can you do this in one pass with constant extra space?",
  "Sliding Window":
    "Find the longest continuous stretch of days with at most two different weather labels.",
  "Prefix Sum":
    "A dashboard asks for thousands of date-range totals over an immutable list of daily sales.",
  "Hash Map":
    "Payments arrive out of order. Find two whose values cover an invoice without sorting the stream.",
  "Fast and Slow Pointers":
    "A linked route has no length field. Find the halfway stop in a single pass.",
  "Binary Search":
    "A release passes tests up to some version, then every later version fails. Locate the first failure.",
  "Monotonic Stack":
    "For every day, find the first later day with a strictly warmer temperature.",
  Heap: "Keep the smallest of the ten highest bids available while new bids arrive.",
  BFS: "Every train ride costs one ticket. How few tickets get you to the destination?",
  DFS: "Explore all descendants of one folder before moving to its sibling.",
  Backtracking:
    "List every valid seating order without putting rivals next to one another.",
  "Dynamic Programming":
    "Choose shifts with no adjacent days. Many choices leave the same remaining schedule.",
  Greedy:
    "At each station you may move forward any distance up to its limit. Can you reach the exit?",
  "Union Find":
    "New cables join computers. After each addition ask if two computers are connected.",
  Trie: "Suggest all contacts beginning with the letters typed so far.",
  "Merge Intervals":
    "Consolidate overlapping reservations into disjoint occupied periods.",
  "Divide and Conquer":
    "Split a large file into equal blocks, sort each recursively, then combine the ordered outputs.",
};
export const crossLinks: Record<number, string[]> = {
  2: [
    "pair",
    "compact",
    "window",
    "linear",
    "binary",
    "bubble",
    "merge",
    "quick",
    "matrix",
    "hash",
  ],
  3: ["unique", "trie"],
  4: ["unique", "distinctScan"],
  5: ["reverse", "palindrome", "middle"],
  6: ["distinctScan"],
  7: ["bst"],
  8: ["heap"],
  9: ["stack", "queue"],
  10: ["dfs", "recursive"],
  11: ["bfs", "graph", "heap"],
  12: ["merge", "quick", "subsets"],
  13: ["recursive"],
  14: ["bst", "heap", "trie"],
  15: ["binary"],
  16: ["selection"],
  17: ["union", "bfs", "dfs"],
  18: ["stock", "intervals"],
  19: ["kadane", "recursive"],
  20: ["unique"],
  23: ["heap", "trie"],
  24: ["graph"],
};
