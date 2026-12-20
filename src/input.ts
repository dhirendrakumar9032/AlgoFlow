import { defaults, sorted } from "./lessons";
export const trade=(id:string)=>id==="stock"||id==="stockScan"
export const word = (id: string) =>
  ["distinctScan", "unique", "palindrome", "trie"].includes(id);
export const label = (id: string) =>
  trade(id)?"1–10 daily prices, whole rupees from 0 to 99":id === "dijkstra"
    ? "Weights 0–99 · row points to column · zero means no edge"
    : id === "intervals"
      ? "1–5 endpoint pairs"
      : word(id)
        ? id === "trie"
          ? "Two or more lowercase words separated by spaces, up to 14 characters"
          : "2–10 lowercase letters"
        : id === "graph"
          ? "Directed edges · row points to column"
          : id === "matrix"
            ? "3 × 3 grid"
            : id === "bits"
              ? "One byte (0–255)"
              : id === "gcd"
                ? "Two integers (−99 to 99)"
                : id === "subsets"
                  ? "2–5 integers"
                  : id === "union"
                    ? "1–5 pairs of vertices (0–5)"
                    : id === "jump"
                      ? "2–10 nonnegative jump lengths (0–99)"
                      : sorted(id)
                        ? "Sorted array · 2–10 integers (−99 to 99)"
                        : "Array · 2–10 integers (−99 to 99)";
export const showInput = (id: string, a: number[]) =>
  word(id) ? String.fromCharCode(...a) : a.join(", ");
export function parseInput(id: string, raw: string) {
  if (word(id))
    return (
      id === "trie"
        ? /^[a-z]+( [a-z]+)+$/.test(raw) && raw.length <= 14
        : /^[a-z]{2,10}$/.test(raw)
    )
      ? [...raw].map((x) => x.charCodeAt(0))
      : null;
  if (!/^-?\d+(?:(?:\s*,\s*|\s+)-?\d+)*$/.test(raw)) return null;
  const a = raw.split(/[,\s]+/).map(Number);
  if(trade(id))return a.length<=10&&a.every(v=>v>=0&&v<=99)?a:null
  if (id === "bits")
    return a.length === 1 && a[0] >= 0 && a[0] <= 255 ? a : null;
  if (id === "dijkstra")
    return a.length === 16 && a.every((v) => v >= 0 && v <= 99) ? a : null;
  if (id === "intervals" && a.length % 2) return null;
  if (id === "graph")
    return a.length === 16 && a.every((v) => v === 0 || v === 1) ? a : null;
  if (a.length < 2 || a.length > 10 || a.some((x) => Math.abs(x) > 99))
    return null;
  if (
    (id === "matrix" && a.length !== 9) ||
    (id === "subsets" && a.length > 5) ||
    (id === "gcd" && a.length !== 2) ||
    (id === "jump" && a.some((x) => x < 0)) ||
    (id === "union" && (a.length % 2 || a.some((x) => x < 0 || x > 5))) ||
    (sorted(id) && a.some((x, i) => i && x < a[i - 1]))
  )
    return null;
  return a;
}
export function sample(id: string, edge = false) {
  const a = defaults(id),
    rand = (n: number) => Math.floor(Math.random() * n);
  if(trade(id))return edge?[7,6,4,3,1]:a.map(()=>rand(25))
  if (edge) {
    if (word(id)) return parseInput(id, id === "trie" ? "a a" : "aaaa")!;
    if (
      id === "dijkstra" ||
      id === "graph" ||
      id === "matrix" ||
      id === "bits" ||
      id === "union"
    )
      return a.map(() => 0);
    return id === "kadane" || id === "window" ? [-4, -2] : [0, 0];
  }
  if (word(id)) return a.map((c) => (c === 32 ? 32 : 97 + rand(5)));
  const out = a.map(() =>
    id === "dijkstra"
      ? rand(8)
      : id === "bits"
        ? rand(256)
        : id === "union"
          ? rand(6)
          : id === "graph"
            ? rand(2)
            : id === "jump" || id === "compact"
              ? rand(4)
              : rand(23) - 6,
  );
  return sorted(id) ? out.sort((a, b) => a - b) : out;
}
