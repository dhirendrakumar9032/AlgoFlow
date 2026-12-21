import { registry, sorts, sums } from "./registry";
import { trade, label, word, showInput } from "./input";
import { needsTarget } from "./lessons";
export type Worked = {
  a: number[];
  t: number;
  steps: string[];
  answer: unknown;
};
export type Statement = {
  summary: string;
  input: string;
  output: string;
  rules: string[];
  examples: Worked[];
  edge: string;
  constraints: string;
  mistake: string;
  questions: string[];
  hint: string;
};
const bank: Record<string, Statement> = {};
function ex(a: number[] | string, answer: unknown, why: string, t = 0): Worked {
  return {
    a: typeof a === "string" ? [...a].map((c) => c.charCodeAt(0)) : a,
    t,
    answer,
    steps: why.split("|"),
  };
}
function add(
  ids: string | string[],
  summary: string,
  input: string,
  output: string,
  rules: string,
  edge: string,
  ...examples: Worked[]
) {
  for (const id of typeof ids === "string" ? [ids] : ids) {
    const p = registry[id];
    bank[id] = {
      summary,
      input,
      output,
      rules: rules.split("|"),
      examples,
      edge,
      constraints:
        label(id) +
        (needsTarget(id) && id !== "window"
          ? " · whole target between −999 and 999"
          : ""),
      mistake: p.pitfall,
      questions: [p.followUp],
      hint: p.question,
    };
  }
}
add(
  ["stock", "stockScan"],
  "Each number is the price of one share on a different day. Buy once and sell on a later day to earn the largest possible profit, or skip the trade and return 0.",
  "Read prices from left to right. Index 0 is Day 1, index 1 is Day 2, and so on. Each price is in rupees.",
  "One number, the greatest possible profit in rupees. Return 0 when waiting or trading cannot make money.",
  "You may buy at most one share once and sell it once.|Buy before selling. Buying and selling on the same day is not allowed.|Profit equals the selling price minus the purchase price.|Do not combine multiple profits or return the day numbers.",
  "One day, equal prices, prices that only rise or fall, a cheapest price on the last day, and ties for the best trade.",
  ex(
    [5, 2, 8, 1, 7, 4, 3, 6],
    6,
    "Buy on Day 2 for ₹2 and sell on Day 3 for ₹8. The profit is ₹8 − ₹2 = ₹6.|Day 4 to Day 5 also earns ₹7 − ₹1 = ₹6. Neither trade can be improved by a later sale.|These are alternatives. Choose one and return 6.",
  ),
  ex(
    [7, 6, 4, 3, 1],
    0,
    "Each possible sale is cheaper than the earlier purchase.|Skip the trade. You lose nothing and return 0.",
  ),
  ex(
    [1, 2, 3, 4, 5],
    4,
    "Pay ₹1 on Day 1 and receive ₹5 on Day 5.|The largest possible difference is ₹5 − ₹1 = ₹4.",
  ),
  ex(
    [9],
    0,
    "Only one day is available.|There is no later selling day, so return 0.",
  ),
);
for (const id of ["stock", "stockScan"]) {
  bank[id].mistake =
    "Why not subtract the smallest price from the largest? With [10, 8, 5, 2], earning ₹8 would require buying on Day 4 and selling on Day 1. Time cannot run backward.";
  bank[id].questions = [
    "Can you do it in one traversal with constant extra space?",
    "What if more than one trade is allowed?",
    "How would a fee or a mandatory rest day change the answer?",
  ];
}
add(
  sums,
  "Pick two different positions whose numbers add up to the target. Return their positions, counting from zero, or an empty list if no pair works.",
  "The numbers are the available amounts. The target is the exact total you need.",
  "Two indices in increasing order, or [].",
  "Use each position only once.|Equal values at different positions are allowed. When several pairs work, any one is enough.",
  "Two equal numbers, negative values, several valid pairs or no match.",
  ex(
    [1, 3, 4, 6, 8, 10],
    [2, 4],
    "The value at index 2 is 4. Index 4 holds 8.|4 + 8 = 12, so return the positions [2, 4].",
    12,
  ),
  ex(
    [3, 3],
    [0, 1],
    "Both values are 3 but occupy different positions.|Their sum is 6, so both can be used.",
    6,
  ),
  ex(
    [1, 4, 9],
    [],
    "1 + 4, 1 + 9 and 4 + 9 give 5, 10 and 13.|None makes 8. Reusing the 4 is forbidden.",
    8,
  ),
);
bank.pair.summary =
  "The numbers are sorted from smallest to largest. " + bank.pair.summary;
bank.pair.rules.push("Keep the given nondecreasing order.");
add(
  "pairs",
  "Imagine everyone in a room shaking hands exactly once with everyone else. Count how many distinct pairs of positions you can form.",
  "Each item represents one person. Identical numbers still represent different people.",
  "The number of pairs.",
  "A position cannot pair with itself.|Reversing a pair does not make a new one.",
  "A two-item list has just one pair, even when the values are identical.",
  ex(
    [2, 3, 5],
    3,
    "Position 0 can meet positions 1 and 2.|Position 1 can also meet 2. That gives three pairs.",
  ),
  ex([4, 4], 1, "The positions are 0 and 1.|They form just one pair."),
);
add(
  "reverse",
  "Turn a row of cards around so the last card is first and the first is last. Return the same array with its order reversed.",
  "The array lists the cards from left to right.",
  "All original values in reverse order.",
  "Rearrange the existing array in place.|Each occurrence stays in the result.",
  "An odd-length row has a stationary middle. Reversing identical values looks unchanged.",
  ex(
    [1, 4, 2],
    [2, 4, 1],
    "The last value 2 goes first.|The middle 4 stays put and 1 goes last.",
  ),
  ex(
    [7, 7],
    [7, 7],
    "The two cards exchange places.|Their faces look identical.",
  ),
);
add(
  "prefix",
  "Imagine a list of daily deposits and withdrawals. Return the account balance before the first day and after each day.",
  "A positive number adds money and a negative one removes it.",
  "A list with one more entry than the input, starting with zero.",
  "Start at zero.|Keep the days in order. Negative balances are allowed.",
  "A zero leaves the balance unchanged. Opposite amounts can cancel.",
  ex(
    [3, -1, 4],
    [0, 3, 2, 6],
    "Begin with 0 and add 3 to reach 3.|Withdraw 1 to leave 2. Adding 4 finishes at 6.",
  ),
  ex(
    [2, -2],
    [0, 2, 0],
    "The first day raises the balance to 2.|The second brings it back to 0.",
  ),
);
add(
  ["kadane", "rangeScan"],
  "Choose a continuous stretch of days with the largest total score. You must choose at least one day, even if every score is negative.",
  "Each array value is one day’s gain or loss.",
  "The greatest sum of a nonempty consecutive block.",
  "Do not skip days inside the chosen block.|Return a total, not the positions.",
  "All losses, a best block of length one, or a best block spanning the entire input.",
  ex(
    [-2, 4, -1, 3, -5],
    6,
    "The middle block [4, −1, 3] gives 4 − 1 + 3 = 6.|Adding either outer loss lowers the total. Skipping −1 is not allowed.",
  ),
  ex(
    [-4, -2, -7],
    -2,
    "All scores are negative.|Choose −2 alone. An empty block is forbidden.",
  ),
);
add(
  "compact",
  "Move every zero to the end of the list. The other numbers must keep their original order.",
  "Zeros represent empty places in the row.",
  "The same list, packed to the left with zeroes on the right.",
  "Work in the original array.|Keep the original length and every occurrence.",
  "All zeroes, no zeroes, or a block of zeroes at the front.",
  ex(
    [0, 3, 0, 1],
    [3, 1, 0, 0],
    "Read the occupied places as 3 followed by 1.|Leave both empty places at the end.",
  ),
  ex(
    [2, 1],
    [2, 1],
    "Both places are occupied.|The required order is unchanged.",
  ),
);
add(
  sorts,
  "Arrange the values from smallest to largest. Every original value must appear as many times as it did before.",
  "Each number is a key to place in order.",
  "The array in nondecreasing order.",
  "Equal neighbors are allowed.|Do not remove repeated values or change their signs.",
  "Already sorted, reverse sorted, repeated keys, negative values.",
  ex(
    [4, 1, 4, -2],
    [-2, 1, 4, 4],
    "The smallest value is −2. Next comes 1.|Both copies of 4 belong at the end.",
  ),
  ex(
    [1, 2, 3],
    [1, 2, 3],
    "No value exceeds the one after it.|The input already meets the goal.",
  ),
);
for (const id of ["binary", "linear"]) {
  add(
    id,
    id === "binary"
      ? "Look for a target in an ordered list. Return any matching position or −1 if it is missing."
      : "Look for a target in a list that may be in any order. Return the first matching position or −1 if it is missing.",
    "The target is the exact value to find. Positions begin at zero.",
    "One zero-based index or −1.",
    id === "binary"
      ? "Values must be in nondecreasing order.|Any matching index is valid."
      : "Keep the input order.|When there are duplicates choose the earliest match.",
    "The target may occur at either end, be repeated or be absent.",
    ex(
      [2, 4, 6],
      1,
      "The first item is at position 0.|The next item equals 4, so its position is 1.",
      4,
    ),
    ex(
      [2, 6],
      -1,
      "The two available numbers are 2 and 6.|Neither is 4. A nearby value is not a match.",
      4,
    ),
  );
}
add(
  "lower",
  "Find the first position whose value is at least the target. If every value is smaller, return the length of the array.",
  "The input is sorted. The target is the minimum acceptable value.",
  "An index from 0 through the array length, including the insertion position after the last item.",
  "A match can be larger than the target.|Choose the first eligible position, including when equal values repeat.",
  "A target below all entries gives 0. A target above all entries gives the length.",
  ex(
    [1, 3, 3, 9],
    1,
    "1 is too small.|Both copies of 3 qualify. The first is at index 1.",
    3,
  ),
  ex(
    [1, 2],
    2,
    "Neither value reaches 5.|The insertion point is after both entries at index 2.",
    5,
  ),
);
add(
  "window",
  "Choose exactly k consecutive days with the largest combined score. Return that total even when it is negative.",
  "The array has one score per day. The window size k tells you how many days to include.",
  "The maximum sum over all blocks of exactly k values.",
  "1 ≤ k ≤ number of days.|Do not skip dates or use a shorter block.",
  "With k = 1 choose the greatest item. With k equal to the length, only one block exists.",
  ex(
    [3, -2, 5, 4],
    9,
    "Two-day totals are 1, 3 and 9.|The last pair, 5 + 4, wins.",
    2,
  ),
  ex(
    [-5, -2, -3],
    -5,
    "Possible totals are −7 and −5.|−5 is larger. You cannot choose zero days.",
    2,
  ),
);
add(
  "palindrome",
  "A palindrome reads the same forward and backward. Decide whether the entire word has this property.",
  "Enter one word in lowercase English letters.",
  "A Boolean value, true for a palindrome and false otherwise.",
  "Use every letter exactly as written.|Count repeated letters separately.",
  "An odd-length word may have a single middle letter. All identical letters qualify.",
  ex(
    "level",
    true,
    "The reverse is level.|Every position agrees with the original.",
  ),
  ex(
    "abca",
    false,
    "The reverse is acba.|The middle letters differ even though the ends match.",
  ),
);
add(
  ["unique", "distinctScan"],
  "Find the longest uninterrupted stretch of text in which no letter repeats. Return its length.",
  "A word is made of lowercase English letters.",
  "A count of letters, not the substring itself.",
  "Only neighboring letters can belong to one stretch.|The same letter may occur again outside the chosen stretch.",
  "A repeated single letter gives 1. A word with all distinct letters uses the entire length.",
  ex(
    "abba",
    2,
    "Both ab and ba contain two distinct letters.|Every three-letter stretch contains b twice.",
  ),
  ex("aaaa", 1, "A single a is valid.|Any longer stretch repeats a."),
);
add(
  "buckets",
  "Place numbers into four numbered containers. A number belongs to the container matching its remainder after division by four.",
  "Each integer is a key. Buckets are numbered 0 through 3.",
  "Four lists in bucket order, including empty lists.",
  "Use the nonnegative remainder for negative keys.|Keep collisions and duplicates in arrival order.",
  "Different keys can share a bucket. Negative one belongs in bucket 3.",
  ex(
    [1, 5, 2],
    [[], [1, 5], [2], []],
    "1 and 5 both leave remainder 1.|2 belongs in bucket 2. Leave 0 and 3 empty.",
  ),
  ex(
    [-1, 3],
    [[], [], [], [-1, 3]],
    "−1 is one below a multiple of four, giving normalized remainder 3.|The next key 3 joins it.",
  ),
);
add(
  "middle",
  "A linked list is a chain where each item points to the next. Return the index of the middle node, choosing the second middle for an even length.",
  "Values are supplied in chain order. Nodes are numbered from 0.",
  "A node index, not its stored value.",
  "The chain ends after the last node.|Use the later middle for even lengths.",
  "A two-node chain returns index 1. Values can be equal.",
  ex([9, 7, 2], 1, "The middle node stores 7.|Its index is 1."),
  ex(
    [8, 4, 5, 9],
    2,
    "The middle positions are 1 and 2.|Choose the second, index 2.",
  ),
);
add(
  "links",
  "Reverse the direction of a linked chain without changing the values inside its nodes. Return the new links using the original node numbers.",
  "The first node has index 0 and each node initially points to the next position.",
  "A list where entry i is the new successor of node i. The value −1 means no successor.",
  "Node numbers stay fixed.|The former last node becomes the head.",
  "Identical values still belong to separate nodes. A two-node list reverses one connection.",
  ex(
    [9, 7, 2],
    [-1, 0, 1],
    "The new chain visits nodes 2 → 1 → 0.|Node 0 ends the chain, node 1 points to 0 and node 2 points to 1.",
  ),
  ex(
    [4, 4],
    [-1, 0],
    "Node 1 becomes the head even though both values are 4.|Node 0 has no successor.",
  ),
);
add(
  ["greater", "greaterScan"],
  "For each value, look to the right for the first value that is strictly larger. Write −1 wherever no larger value follows.",
  "The order of the given row matters.",
  "One answer per position, containing the next larger value or −1.",
  "Equal values do not count.|Use the nearest qualifying value, not the largest value anywhere to the right.",
  "The last answer is always −1. A decreasing row has no matches.",
  ex(
    [2, 1, 3, 5],
    [3, 3, 5, -1],
    "For 2 and 1, the first greater value is 3.|For 3 it is 5. Nothing follows 5.",
  ),
  ex(
    [4, 4],
    [-1, -1],
    "The second 4 is equal to the first.|Neither position has a strictly larger neighbor to its right.",
  ),
);
for (const id of ["queue", "stack"]) {
  const stack = id === "stack";
  add(
    id,
    stack
      ? "Put items onto a pile one at a time. Then remove them from the top and return the order in which they come off."
      : "People join a line one at a time. After everyone joins, serve the person at the front until the line is empty.",
    "The input lists arrivals in time order.",
    "The values in removal order.",
    stack
      ? "Push all items before popping any of them.|The newest item leaves first."
      : "Enqueue every item before removing any.|The earliest arrival leaves first.",
    "Repeated items remain separate. After the final removal the structure is empty.",
    ex(
      [4, 8, 2],
      stack ? [2, 8, 4] : [4, 8, 2],
      stack
        ? "2 was placed last and is on top.|Remove 2, then 8, then 4."
        : "4 joined first and is served first.|8 comes next, followed by 2.",
    ),
    ex(
      [3, 3],
      [3, 3],
      "There are two separate arrivals.|Both must be removed, even though the values match.",
    ),
  );
}
add(
  "recursive",
  "Add all the values in a list and return their total. This exercise asks you to use calls to the same function on smaller parts of the input.",
  "Each number contributes once, including negatives.",
  "One signed total.",
  "Do not drop repeated values.|An empty remainder contributes zero.",
  "Opposite values can cancel completely. Zeroes do not change the total.",
  ex([5, -1, 3], 7, "The first two numbers contribute 4.|Adding 3 gives 7."),
  ex(
    [4, -4],
    0,
    "The positive and negative amounts are equal.|The total is zero.",
  ),
);
add(
  "subsets",
  "List every way to choose items from a row, including choosing none. Keep the chosen items in their original order.",
  "Each position is a separate choice, even when its value repeats.",
  "A list of lists. Include a separate result for each set of positions.",
  "For a position, list the choices that include it before the choices that leave it out.|Never choose a position twice.",
  "Equal values may produce duplicate-looking lists. The empty list is always a valid choice.",
  ex(
    [1, 2],
    [[1, 2], [1], [2], []],
    "With 1 selected, choose [1,2] or [1].|Without 1, choose [2] or nothing.",
  ),
  ex(
    [3, 3],
    [[3, 3], [3], [3], []],
    "Either position may be the only selected one.|Those are distinct choices even though both display [3].",
  ),
);
for (const id of ["bfs", "dfs"]) {
  const deep = id === "dfs";
  add(
    id,
    deep
      ? "Visit a tree starting at its root. Record each node before exploring its entire left branch and then its right branch."
      : "Visit a tree one row at a time from the top. Record nodes from left to right within each row.",
    "The input fills the tree from top to bottom, left to right, with no gaps. The first entry is the root.",
    "The values in the order visited.",
    "Visit every node once.|Equal values can appear at different nodes.",
    "The bottom row may be incomplete. The root can have only a left child.",
    ex(
      [5, 2, 8, 1],
      deep ? [5, 2, 1, 8] : [5, 2, 8, 1],
      deep
        ? "Start at 5 and enter the left branch at 2.|Visit 1 under 2 before moving across to 8."
        : "Visit 5, then the entire second row 2 and 8.|The bottom row contains only 1.",
    ),
    ex([9, 4], [9, 4], "The root is 9.|Its only child is 4, so visit 4 next."),
  );
}
add(
  "dp",
  "Choose work shifts with the greatest possible total pay. You must rest between shifts, so you cannot choose neighboring days.",
  "Each number is the amount earned or lost by working that day.",
  "The largest total pay, with zero allowed for taking no shifts.",
  "You may skip any day.|Two consecutive positions cannot both be selected.",
  "All negative days give zero. One high value can outweigh two smaller neighbors.",
  ex(
    [4, 6, 5],
    9,
    "Taking the middle shift earns 6 by itself.|Taking the first and last earns 4 + 5 = 9, with one rest day.",
  ),
  ex([-3, -1], 0, "Each shift loses money.|Skip both shifts to earn zero."),
);
add(
  "heap",
  "Insert values in order into a minimum heap, a tree where a parent is never larger than a child. Return the resulting tree in row order.",
  "Each number is the next priority to insert. Smaller numbers have higher priority.",
  "An array read from the root down, left to right.",
  "Fill the next vacant position on each insertion.|Move a key above its parent only when it is strictly smaller.",
  "Equal priorities can stay together. Siblings need not be sorted.",
  ex(
    [5, 2, 4],
    [2, 5, 4],
    "2 belongs above 5, so the root becomes 2.|4 can sit under 2 on the right, even though 5 is on the left.",
  ),
  ex(
    [1, 3, 2],
    [1, 3, 2],
    "Both children are at least 1.|The original order already satisfies the heap rule.",
  ),
);
add(
  "bst",
  "Build a binary search tree by inserting keys in the order given. Return the index of each node’s left and right child.",
  "The first number is the root. A node keeps its original array index.",
  "Two arrays, left children followed by right children. The marker −1 means no child.",
  "Smaller keys belong to the left and equal or larger keys to the right.|Attach a key at the first free link along its path.",
  "Sorted keys can form a long chain. Equal keys go right.",
  ex(
    [5, 2, 8],
    [
      [1, -1, -1],
      [2, -1, -1],
    ],
    "Node 0 stores 5. Its left child is index 1 and its right child is index 2.|Both children have no children of their own.",
  ),
  ex(
    [4, 4],
    [
      [-1, -1],
      [1, -1],
    ],
    "The second key equals the root.|It becomes the right child at index 1.",
  ),
);
add(
  "graph",
  "Find the fewest one-way moves from vertex 0 to each vertex. A vertex is a place and an arrow allows one move in its direction.",
  "In the 4 × 4 grid, row u and column v describe travel from u to v. A 1 means an arrow exists.",
  "Four move counts in vertex order. Use −1 if a place cannot be reached.",
  "Every arrow costs one move.|The start is at distance zero. A reverse trip needs its own arrow.",
  "Disconnected vertices stay at −1. A loop cannot improve the start distance.",
  ex(
    [0, 1, 1, 0, 0, 0, 0, 1, 0, 0, 0, 1, 0, 0, 0, 0],
    [0, 1, 1, 2],
    "0 reaches 1 and 2 in one move.|Either can reach 3 in a second move.",
  ),
  ex(
    Array(16).fill(0),
    [0, -1, -1, -1],
    "No arrows leave the start.|Only vertex 0 is reachable.",
  ),
);
add(
  "dijkstra",
  "Travel from vertex 0 to every other place while paying the smallest possible total cost. A longer route can be cheaper than a direct trip.",
  "Row u and column v contain the fare from u to v. A zero means no direct route in this editor.",
  "Minimum fares for vertices 0 through 3. Return −1 for unreachable places.",
  "Travel follows the arrow direction.|Add the fares along a route. Each existing edge costs 1–99.",
  "An isolated start reaches only itself. Two different paths may tie.",
  ex(
    [0, 8, 2, 0, 0, 0, 0, 1, 0, 2, 0, 9, 0, 0, 0, 0],
    [0, 4, 2, 5],
    "Travel from 0 to 2 for 2. Continue to 1 for 2 more, beating the direct fare of 8.|From 1, reaching 3 costs one more. The total is 5.",
  ),
  ex(
    Array(16).fill(0),
    [0, -1, -1, -1],
    "Every fare is zero, meaning no edges.|Only the starting vertex is reachable.",
  ),
);
add(
  "jump",
  "Start at the first position and try to reach the last. Each number tells you the farthest you may jump forward from there.",
  "A value of 3 allows a jump of one, two or three places.",
  "True if any legal sequence reaches the last index, otherwise false.",
  "You can jump over zeroes.|A zero gives no forward move from that position.",
  "A zero at the start blocks progress. The last position needs no further jump.",
  ex(
    [2, 3, 0, 0, 1],
    true,
    "Move one step to index 1 instead of jumping straight to 2.|A jump of three now reaches the final index 4.",
  ),
  ex(
    [1, 0, 3],
    false,
    "The only first move lands on the zero.|There is no way to reach the final position.",
  ),
);
add(
  "bits",
  "Write a whole number in binary, using only zeros and ones. Count how many positions contain a 1.",
  "One nonnegative number that fits in eight bits.",
  "A count between 0 and 8.",
  "Count the ones regardless of their position.|Leading zeroes do not change the answer.",
  "Zero has no set bits. A power of two has exactly one.",
  ex(
    [13],
    3,
    "13 = 8 + 4 + 1, written 00001101.|The three ones are at positions 3, 2 and 0 from the right.",
  ),
  ex([0], 0, "Zero is 00000000.|There are no ones to count."),
);
add(
  "gcd",
  "Find the largest positive whole number that divides both inputs without a remainder. Ignore the signs of the two numbers.",
  "Two integers, possibly zero or negative.",
  "The greatest common divisor. For this exercise return zero for two zeroes.",
  "A divisor must divide both numbers exactly.|When only one input is zero, use the absolute value of the other.",
  "Two numbers sharing no factor above one give 1.",
  ex(
    [18, 12],
    6,
    "6 divides 18 into three equal groups and 12 into two.|No larger number divides both exactly.",
  ),
  ex(
    [-7, 0],
    7,
    "Ignore the sign of −7.|7 divides both 7 and 0 and cannot be improved.",
  ),
);
add(
  "trie",
  "Store several words in one branching letter diagram. Return the node number where each word finishes.",
  "Enter lowercase words separated by one space. Each path starts at node 0.",
  "The terminal node number for each word in input order.",
  "Reuse an existing path for an identical prefix.|New nodes receive successive numbers starting at 1. A word can finish inside another word.",
  "Repeated words end at the same node. Shared first letters do not require duplicate nodes.",
  ex(
    "car cat",
    [3, 4],
    "The letters c, a and r create nodes 1, 2 and 3.|Cat shares nodes 1 and 2, then creates t at node 4.",
  ),
  ex(
    "a a",
    [1, 1],
    "The first a creates node 1.|The second follows the same path.",
  ),
);
add(
  "union",
  "Six people begin in separate groups. Process each pair as a request to unite their groups and return the final parent links.",
  "People are numbered 0–5. Read two numbers at a time as a pair.",
  "Six parent indices. A person pointing to themselves represents a group.",
  "Attach the first representative to the second.|While finding a representative, redirect the visited links to it. Do not perform an extra cleanup pass.",
  "A request within one group leaves membership unchanged. A parent can still point to an intermediate representative.",
  ex(
    [0, 1, 1, 2],
    [1, 2, 2, 3, 4, 5],
    "0 first points to 1.|1 then points to 2. No new lookup has shortened the path from 0.",
  ),
  ex(
    [0, 1, 1, 2, 0, 2],
    [2, 2, 2, 3, 4, 5],
    "0 reaches 2 through 1.|Looking up 0 in the last pair redirects it directly to 2.",
  ),
);
add(
  "matrix",
  "Reflect a square grid across its top-left to bottom-right diagonal. Each original row becomes a column.",
  "Nine values form three rows of three, filled left to right.",
  "The reflected grid as one list read row by row.",
  "The diagonal remains fixed.|The cell at row r and column c belongs at row c and column r.",
  "A symmetric grid looks identical after reflection.",
  ex(
    [1, 2, 3, 4, 5, 6, 7, 8, 9],
    [1, 4, 7, 2, 5, 8, 3, 6, 9],
    "The first column 1, 4, 7 becomes the first row.|The next two columns become rows 2, 5, 8 and 3, 6, 9.",
  ),
  ex(
    [1, 0, 0, 0, 1, 0, 0, 0, 1],
    [1, 0, 0, 0, 1, 0, 0, 0, 1],
    "All the ones sit on the diagonal.|Every other cell swaps with another zero.",
  ),
);
add(
  "intervals",
  "Combine time periods that overlap or touch into single continuous periods. Leave a gap whenever no period covers it.",
  "Each consecutive pair gives two endpoints. Treat the smaller as the start.",
  "One list of merged [start, end] pairs in increasing start order.",
  "Endpoints count as covered.|A period entirely inside another must not shorten it.",
  "Touching periods merge. Separate ranges with a gap stay separate.",
  ex(
    [1, 4, 3, 6, 8, 9],
    [
      [1, 6],
      [8, 9],
    ],
    "The periods 1–4 and 3–6 overlap and cover 1–6.|A gap separates 8–9, so it stays on its own.",
  ),
  ex(
    [5, 1, 2, 3],
    [[1, 5]],
    "The first pair covers 1–5.|2–3 lies inside it and adds no covered time.",
  ),
);
export const problems = bank;
export function describe(id: string, e: Worked) {
  const list = word(id)
    ? showInput(id, e.a)
    : ["graph", "matrix", "dijkstra"].includes(id)
      ? Array.from({ length: Math.sqrt(e.a.length) }, (_, i) =>
          e.a
            .slice(i * Math.sqrt(e.a.length), (i + 1) * Math.sqrt(e.a.length))
            .join(" "),
        ).join("\n")
      : trade(id)
        ? "Prices [" + e.a.join(", ") + "]"
        : "[" + e.a.join(", ") + "]";
  return (
    list +
    (needsTarget(id)
      ? " · " + (id === "window" ? "k" : "target") + " = " + e.t
      : "")
  );
}
