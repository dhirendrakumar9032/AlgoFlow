import { create } from "zustand";
import { persist } from "zustand/middleware";
interface Stats {
  views: number;
  seconds: number;
  right: number;
  wrong: number;
  solved: boolean;
  stamp: number;
  due: number;
  level: number;
}
interface Activity {
  log: Record<string, Stats>;
  dates: string[];
  intervals: number[];
  checkpoints: string[];
}
export const activity = create<Activity>()(
  persist<Activity>(
    () => ({
      log: {},
      dates: [],
      intervals: [1, 3, 7, 14, 30],
      checkpoints: [],
    }),
    { name: "algoflow-activity-2" },
  ),
);
export function day(d = new Date()) {
  return [d.getFullYear(), d.getMonth() + 1, d.getDate()].join("-");
}
export function record(
  id: string,
  event:
    | "visit"
    | "correct"
    | "wrong"
    | "solved"
    | "review"
    | "time"
    | "finish",
) {
  const { log, dates, intervals } = activity.getState(),
    now = Date.now();
  const s = {
    ...(log[id] ?? {
      views: 0,
      right: 0,
      wrong: 0,
      solved: false,
      seconds: 0,
      due: 0,
      level: 0,
      stamp: now,
    }),
  };
  if (event === "visit") {
    s.views++;
    s.stamp = now;
  }
  if (event === "time") s.seconds += 10;
  if (event === "wrong") {
    s.wrong++;
    s.level = 0;
    s.due = now;
  }
  if (event === "correct") s.right++;
  if (event === "solved") s.solved = true;
  if (
    event === "review" ||
    event === "solved" ||
    (event === "finish" && !s.due)
  ) {
    s.due = now + 86400000 * intervals[Math.min(s.level, intervals.length - 1)];
    s.level = Math.min(s.level + 1, intervals.length - 1);
  }
  activity.setState({
    log: { ...log, [id]: s },
    dates:
      dates.includes(day()) || event === "visit" ? dates : [...dates, day()],
  });
}
