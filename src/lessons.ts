import { additions } from "./catalog";
import { structures } from "./structures";
export const lessons: Record<string, string[]> = {
  ...structures,
  ...additions,
  pair: [
    "Two Pointers",
    "Two Sum II",
    "Find two numbers in a sorted array that add up to the target.",
    "O(n)",
    "O(1)",
    "Imagine choosing two books within an exact budget from a shelf ordered by price. Start with the cheapest and most expensive.",
    "Which pair gives the largest possible sum with the first value?",
    "If that sum is too small, no partner can rescue the first value. The same reasoning works in reverse for the last value.",
    "Using the same index twice. Stop when the pointers meet.",
    "Why does the proof break if the input is unsorted?",
    `function twoSum(nums, target) {
  let left = 0;
  let right = nums.length - 1;

  while (left < right) {
    const sum = nums[left] + nums[right];
    if (sum === target) return [left, right];
    if (sum < target) left++;
    else right--;
  }
  return [];
}`,
  ],
  brute: [
    "Brute Force",
    "Two Sum II",
    "Find two numbers that add up to the target.",
    "O(n²)",
    "O(1)",
    "Try every pair of books on the shelf. A pair only needs to be checked once.",
    "How can we avoid checking a reversed pair?",
    "Start the inner loop one position after the outer loop. That still leaves n(n − 1)/2 pairs in the worst case.",
    "Starting right at zero repeats pairs and can reuse a position.",
    "Which checks could sorted order save?",
    `function twoSum(nums, target) {
  for (let left = 0; left < nums.length; left++) {
    for (let right = left + 1; right < nums.length; right++) {
      const sum = nums[left] + nums[right];
      if (sum === target) return [left, right];
    }
  }
  return [];
}`,
  ],
  binary: [
    "Binary Search",
    "Find a Target",
    "Locate a target value in a sorted array. Return −1 if it is absent.",
    "O(log n)",
    "O(1)",
    "Open a dictionary in the middle. The alphabetical order tells you which half can contain your word.",
    "What does the middle tell you about its neighbors?",
    "Keep the target inside the remaining interval. Each comparison removes at least half of the candidates.",
    "Keeping mid as a boundary can produce an infinite loop.",
    "How would you find the first duplicate?",
    `function search(nums, target) {
  let low = 0, high = nums.length - 1;
  while (low <= high) {
    const mid = Math.floor((low + high) / 2);
    if (nums[mid] === target) return mid;
    if (nums[mid] < target) low = mid + 1;
    else high = mid - 1;
  }
  return -1;
}`,
  ],
  window: [
    "Sliding Window",
    "Maximum Window Sum",
    "Find the largest sum of k consecutive values.",
    "O(n)",
    "O(1)",
    "Imagine tracking your best three days of sales in a row. Adjacent windows share almost all their days.",
    "Which days differ between two neighboring windows?",
    "Add one incoming day and subtract one outgoing day. Each value enters and leaves at most once.",
    "Starting the maximum at zero fails for all-negative inputs.",
    "How would you return the starting index too?",
    `function maxSum(nums, k) {
  let sum = 0, best = -Infinity;
  for (let i = 0; i < nums.length; i++) {
    sum += nums[i];
    if (i >= k) sum -= nums[i - k];
    if (i >= k - 1) best = Math.max(best, sum);
  }
  return best;
}`,
  ],
  bubble: [
    "Sorting",
    "Bubble Sort",
    "Sort the array by swapping adjacent values that are out of order.",
    "O(n²)",
    "O(1)",
    "People line up by height. Each neighboring pair switches if the taller person is first.",
    "Where does the tallest person end up after one pass?",
    "After every pass the largest remaining value is fixed, so the next pass is shorter.",
    "Checking beyond the last unsorted pair wastes work.",
    "How could you detect an already sorted array?",
    `function sort(nums) {
  for (let end = nums.length - 1; end > 0; end--) {
    for (let i = 0; i < end; i++) {
      if (nums[i] > nums[i + 1]) {
        [nums[i], nums[i+1]] = [nums[i+1], nums[i]];
      }
    }
  }
  return nums;
}`,
  ],
  hash: [
    "Hash Map",
    "Two Sum",
    "Find a pair of indices in any array using a map.",
    "O(n) average",
    "O(n)",
    "Keep a notebook of prices and their shelf positions. For each book, look up the exact amount left in your budget.",
    "What value would complete the pair?",
    "Look up the complement before storing the current value. A map makes each lookup constant time on average.",
    "Storing before lookup can match the current item with itself.",
    "What changes if you need every pair?",
    `function twoSum(nums, target) {
  const seen = new Map();
  for (let i = 0; i < nums.length; i++) {
    const need = target - nums[i];
    if (seen.has(need))
      return [seen.get(need), i];
    seen.set(nums[i], i);
  }
  return [];
}`,
  ],
  reverse: [
    "Two Pointers",
    "Reverse an Array",
    "Reverse the array in place using two inward-moving pointers.",
    "O(n)",
    "O(1)",
    "Reverse a row of cards by trading the outermost cards first.",
    "Which position mirrors index i?",
    "Each swap fixes two positions. An odd middle element stays put.",
    "Moving just one pointer overwrites the order.",
    "Can you reverse just a subarray?",
    `function reverse(nums) {
  let l = 0, r = nums.length - 1;
  while (l < r) {
    [nums[l], nums[r]] = [nums[r], nums[l]];
    l++; r--;
  }
  return nums;
}`,
  ],
};
export const roadmap =
  "Programming fundamentals|Time and space complexity|Arrays|Strings|Hash Map|Two Pointers|Sliding Window|Prefix sum|Binary Search|Sorting|Linked lists|Stack|Queue|Recursion|Backtracking|Trees|Binary search trees|Heap and priority queue|Greedy algorithms|Graphs|Dynamic programming|Tries|Bit manipulation|Disjoint set|Segment trees".split(
    "|",
  );
export const sorted = (id: string) => ["pair", "binary", "lower"].includes(id);
export const needsTarget = (id: string) =>
  id in additions
    ? ["linear", "lower"].includes(id)
    : !(id in structures) && !["reverse", "bubble"].includes(id);
export const samples: Record<string, number[]> = {
  distinctScan: [..."abbaac"].map((c) => c.charCodeAt(0)),
  intervals: [1, 3, 2, 6, 8, 10, 9, 11],
  dijkstra: [0, 8, 2, 0, 0, 0, 0, 1, 0, 2, 0, 9, 0, 0, 0, 0],
  compact: [0, 3, 0, 2, 4, 0, 1],
  palindrome: [..."racecar"].map((c) => c.charCodeAt(0)),
  unique: [..."abbaac"].map((c) => c.charCodeAt(0)),
  trie: [..."car cat"].map((c) => c.charCodeAt(0)),
  bits: [45],
  gcd: [48, 18],
  subsets: [1, 2, 3],
  matrix: [1, 2, 3, 4, 5, 6, 7, 8, 9],
  graph: [0, 1, 1, 0, 0, 0, 0, 1, 0, 0, 0, 1, 0, 0, 0, 0],
  union: [0, 1, 1, 2, 3, 4, 0, 4],
  jump: [2, 3, 0, 0, 1],
  kadane: [-2, 1, -3, 4, -1, 2, 1, -5, 4],
};
export const defaults = (id: string) =>
  samples[id] ??
  (sorted(id) ? [1, 2, 4, 6, 8, 10, 12, 15] : [5, 2, 8, 1, 7, 4, 3, 6]);
export function example(id: string, a: number[], t: number) {
  return (
    "[" +
    a.join(", ") +
    "]" +
    (needsTarget(id)
      ? ", " + (id === "window" ? "k" : "target") + " = " + t
      : "")
  );
}
