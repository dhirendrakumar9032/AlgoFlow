import React, { useState } from "react";
import {
  ArrowRight,
  Bookmark,
  Check,
  ChevronRight,
  Layers,
  Compass,
  BookOpen,
} from "lucide-react";
import {
  all,
  registry,
  categories,
  operations,
  patterns,
  Problem,
  scenarios,
  crossLinks,
} from "./registry";
import { Growth } from "./Lab";
import { activity, day, record } from "./activity";
type Props = {
  name: string;
  go: (id: string, practice?: boolean) => void;
  done: string[];
  saved: string[];
  save: (id: string) => void;
};
const tabs = [
  "Overview",
  "Operations",
  "Algorithms",
  "Patterns",
  "Problems",
  "Practice",
  "Revision",
];
function PatternGuide({ go }: Pick<Props, "go">) {
  const [quiz, set] = useState(0),
    [choice, answer] = useState("");
  const keys = Object.keys(patterns),
    pick = keys[quiz],
    [signal, avoid, id] = patterns[pick];
  return (
    <>
      <div className="quiz">
        <h2>Which pattern would you test first?</h2>
        <p>{scenarios[pick]}</p>
        <div className="filters">
          {[
            pick,
            keys[(quiz + 4) % keys.length],
            keys[(quiz + 8) % keys.length],
          ]
            .sort()
            .map((x) => (
              <button
                className="outline"
                key={x}
                onClick={() => {
                  if (!choice && id)
                    record(id, x === pick ? "correct" : "wrong");
                  answer(x);
                }}
              >
                {x}
              </button>
            ))}
        </div>
        {choice && (
          <>
            <p>
              {choice === pick ? "Good choice." : "Consider " + pick + "."}{" "}
              {signal}. {avoid}
            </p>
            <p>
              Related example · {registry[id].title} · {registry[id].time} time
              · {registry[id].space} space
            </p>
            <button
              className="primary"
              onClick={() => {
                set((quiz + 1) % keys.length);
                answer("");
              }}
            >
              Next clue
            </button>
          </>
        )}
      </div>
      {keys.map((k) => {
        const [cue, limit, key] = patterns[k],
          p = registry[key];
        return (
          <details key={k}>
            <summary>
              {k} · {cue}
            </summary>
            <p>{limit}</p>
            {p && (
              <>
                <p>{p.reason}</p>
                <p>Watch for this mistake. {p.pitfall}</p>
                <p>{p.followUp}</p>
                <pre>{p.code}</pre>
                <button className="outline" onClick={() => go(key)}>
                  {p.title}
                  <ArrowRight />
                </button>
              </>
            )}
          </details>
        );
      })}
    </>
  );
}
function StudyPlan({ go }: Pick<Props, "go">) {
  const [days, change] = useState(90),
    [index, select] = useState(0);
  const marks = activity((s) => s.checkpoints),
    log = activity.getState().log;
  const order =
    days === 90
      ? all
      : days === 60
        ? [
            ...all.filter((p) => p.difficulty === "Medium"),
            ...all.filter((p) => p.difficulty === "Easy"),
          ]
        : [...all].sort(
            (a, b) =>
              (log[b.id]?.wrong ?? 0) - (log[a.id]?.wrong ?? 0) ||
              Number(!!log[b.id]) - Number(!!log[a.id]),
          );
  const key = days + "-" + index,
    p = order[index % order.length],
    review = order[Math.max(0, index - 3) % order.length];
  const tasks = [
    "Trace a small input and state what stays true.",
    "Explain the cost and solve a fresh input.",
    "Write a solution from memory and test a boundary.",
  ];
  return (
    <>
      <div className="filters">
        {[90, 60, 30, 15].map((n, i) => (
          <button
            className={"outline " + (n === days ? "enabled" : "")}
            key={n}
            onClick={() => {
              change(n);
              select(0);
            }}
          >
            {["Beginner", "Intermediate", "Revision", "Intensive"][i]} · {n}{" "}
            days
          </button>
        ))}
      </div>
      <p>
        {marks.filter((k) => k.startsWith(days + "-")).length} of {days} days
        self-assessed
      </p>
      <div className="days">
        {Array.from({ length: days }, (_, i) => (
          <button
            key={i}
            className={
              index === i
                ? "enabled"
                : marks.includes(days + "-" + i)
                  ? "green"
                  : ""
            }
            onClick={() => select(i)}
          >
            {i + 1}
          </button>
        ))}
      </div>
      <div className="quiz">
        <small>
          Day {index + 1} · {p.category}
        </small>
        <h2>{p.title}</h2>
        <p>
          {days <= 30 ? "Give yourself 20 minutes. " : ""}
          {
            tasks[(Math.floor(index / order.length) + (days <= 30 ? 2 : 0)) % 3]
          }{" "}
          {p.description}
        </p>
        <p>Prerequisites · {p.prerequisites.join(", ") || "Start here"}</p>
        <p>
          {p.question} {p.followUp}
        </p>
        {(index + 1) % 7 === 0 && (
          <p>
            Weekly assessment · Solve without hints. Give a correctness argument
            and test two edge cases, then compare with the reference
            implementation.
          </p>
        )}
        <div className="filters">
          <button className="primary" onClick={() => go(p.id)}>
            Visualize
          </button>
          <button className="outline" onClick={() => go(p.id, true)}>
            Practice
          </button>
          {index > 0 && (
            <button className="outline" onClick={() => go(review.id)}>
              Review {review.title}
            </button>
          )}
        </div>
        <button
          className="outline"
          onClick={() =>
            activity.setState({
              checkpoints: marks.includes(key)
                ? marks.filter((x) => x !== key)
                : [...marks, key],
            })
          }
        >
          {marks.includes(key) ? "Undo day completion" : "Mark day complete"}
        </button>
      </div>
    </>
  );
}
function Stats({ go, done, saved }: Props) {
  const { log, dates, intervals } = activity(),
    [msg, set] = useState("");
  const recent = Object.keys(log)
    .filter((x) => registry[x])
    .sort((a, b) => log[b].stamp - log[a].stamp);
  const sum = (k: "right" | "wrong" | "seconds") =>
    recent.reduce((s, x) => s + log[x][k], 0);
  const due = recent.filter((x) => log[x].due && log[x].due <= Date.now()),
    weak = recent.filter((x) => log[x].wrong > log[x].right);
  let streak = 0;
  const cursor = new Date();
  if (!dates.includes(day())) cursor.setDate(cursor.getDate() - 1);
  while (dates.includes(day(cursor))) {
    streak++;
    cursor.setDate(cursor.getDate() - 1);
  }
  const hits = sum("right"),
    total = hits + sum("wrong");
  const section = (title: string, keys: string[]) => (
    <details open={title === "Revision queue"}>
      <summary>
        {title} · {keys.length}
      </summary>
      {keys.map((k) => (
        <div className="statrow" key={k}>
          <button onClick={() => go(k)}>
            {registry[k].title} · {registry[k].pattern}
          </button>
          {title === "Revision queue" && (
            <button className="outline" onClick={() => record(k, "review")}>
              Reviewed
            </button>
          )}
        </div>
      ))}
    </details>
  );
  const next = weak[0] || all.find((p) => !done.includes(p.id))?.id;
  return (
    <>
      <div className="quiz">
        <h2>
          {done.length} walkthroughs finished ·{" "}
          {recent.filter((k) => log[k].solved).length} coding exercises passed
        </h2>
        <p>
          {streak} day streak · {Math.floor(sum("seconds") / 60)} min visible
          study time · {total ? Math.round((hits / total) * 100) + "%" : "No"}{" "}
          quiz accuracy · {sum("wrong")} misses
        </p>
        {next && (
          <button className="outline" onClick={() => go(next)}>
            Next · {registry[next].title}
            <ChevronRight />
          </button>
        )}
      </div>
      {section("Revision queue", due)}
      {section("Weak areas", weak)}
      {section("Bookmarks", saved)}
      {section("Recently viewed", recent)}
      <details>
        <summary>Progress by topic, difficulty and pattern</summary>
        {[
          ...new Set(all.flatMap((p) => [p.category, p.difficulty, p.pattern])),
        ].map((s) => {
          const group = all.filter((p) =>
            [p.category, p.difficulty, p.pattern].includes(s),
          );
          return (
            <p key={s}>
              {s} · {group.filter((p) => done.includes(p.id)).length}/
              {group.length} traced ·{" "}
              {group.reduce((v, p) => v + (log[p.id]?.right ?? 0), 0)} correct
              answers
            </p>
          );
        })}
      </details>
      <form
        onSubmit={(e) => {
          e.preventDefault();
          const values = String(new FormData(e.currentTarget).get("days"))
            .split(",")
            .map(Number);
          if (
            !values.length ||
            values.some(
              (n, i) =>
                !Number.isInteger(n) ||
                n <= 0 ||
                n > 365 ||
                (i && n <= values[i - 1]),
            )
          )
            return set("Use increasing whole days from 1 to 365.");
          activity.setState({ intervals: values });
          set("Saved for future reviews.");
        }}
      >
        <label>
          Review intervals in days
          <input name="days" defaultValue={intervals.join(", ")} />
        </label>
        <button className="outline">Save intervals</button>
        {msg}
      </form>
    </>
  );
}
export default function Explorer(props: Props) {
  const { name, go, done, saved, save } = props;
  const [group, set] = useState(0),
    [tab, select] = useState("Overview"),
    [q, search] = useState(""),
    [level, filter] = useState("Difficulty"),
    [status, track] = useState("Status"),
    [pattern, match] = useState("Pattern"),
    [sort, order] = useState("Recommended");
  if (name === "Roadmap") return <StudyPlan go={go} />;
  if (name === "Progress") return <Stats {...props} />;
  if (name === "Pattern Recognition") return <PatternGuide go={go} />;
  const c = categories[group - 1],
    base = all.filter((p) => !group || p.group === group),
    count = base.filter((p) => done.includes(p.id)).length;
  const filtered = base.filter(
    (p) =>
      [p.category, p.pattern, p.title, p.topic, p.description]
        .join(" ")
        .toLowerCase()
        .includes(q.toLowerCase()) &&
      (level === "Difficulty" || p.difficulty === level) &&
      (pattern === "Pattern" || p.pattern === pattern) &&
      (status === "Status" ||
        (status === "Saved"
          ? saved.includes(p.id)
          : status === "Finished"
            ? done.includes(p.id)
            : !done.includes(p.id))) &&
      (tab !== "Operations" || operations.has(p.id)),
  );
  if (sort === "Title") filtered.sort((a, b) => a.title.localeCompare(b.title));
  if (sort === "Shortest") filtered.sort((a, b) => a.minutes - b.minutes);
  const options = (v: string, fn: (x: string) => void, items: string[]) => (
    <select
      aria-label={items[0]}
      value={v}
      onChange={(e) => fn(e.target.value)}
    >
      {items.map((x) => (
        <option key={x}>{x}</option>
      ))}
    </select>
  );
  function choose(i: number) {
    set(i);
    select("Overview");
    search("");
    filter("Difficulty");
    match("Pattern");
    track("Status");
  }
  function card(p: Problem) {
    return (
      <div className="cardline" key={p.id}>
        <button className="lesson" onClick={() => go(p.id, tab === "Practice")}>
          <BookOpen />
          <span>
            {p.title}
            <small>
              {p.category} · {p.pattern} · {p.minutes} min
            </small>
          </span>
          {done.includes(p.id) && <Check className="mint" />}
          <span className="badge ml-auto">{p.difficulty}</span>
          <ChevronRight />
        </button>
        <button title={"Save " + p.title} onClick={() => save(p.id)}>
          <Bookmark fill={saved.includes(p.id) ? "currentColor" : "none"} />
        </button>
      </div>
    );
  }
  return (
    <div className="explorer">
      <aside>
        <button onClick={() => choose(0)} className={!group ? "enabled" : ""}>
          <Layers />
          All lessons
        </button>
        {categories.map((x, i) => (
          <button
            className={group === i + 1 ? "enabled" : ""}
            key={x.name}
            onClick={() => choose(i + 1)}
          >
            {x.name}
            <small>{all.filter((p) => p.group === i + 1).length}</small>
          </button>
        ))}
      </aside>
      <div className="catalog">
        <div className="filters">
          <h2>{c?.name || "DSA Explorer"}</h2>
          <button
            onClick={() => {
              choose(0);
              select("Patterns");
            }}
            className="mint"
          >
            <Compass />
            Pattern Recognition
          </button>
        </div>
        <p>
          {c?.goal ||
            "Pick a topic or find a technique by the clues in a question."}
        </p>
        <p>
          {count}/{base.length} finished ·{" "}
          {base.filter((p) => p.difficulty === "Easy").length} easy ·{" "}
          {base.filter((p) => p.difficulty === "Medium").length} medium · ~
          {base.reduce((n, p) => n + p.minutes, 0)} min
        </p>
        <progress max={base.length} value={count} />
        {c && <p>Prerequisites · {c.requires.join(", ") || "None"}</p>}
        <div className="tabs">
          {tabs.map((x) => (
            <button
              key={x}
              className={x === tab ? "current" : ""}
              onClick={() => select(x)}
            >
              {x}
            </button>
          ))}
        </div>
        {tab === "Patterns" && !group ? (
          <PatternGuide go={go} />
        ) : (
          <>
            {group === 1 && tab === "Overview" && <Growth />}
            <input
              autoFocus={name === "Search"}
              aria-label="Search lessons"
              placeholder="Search lessons, patterns or keywords…"
              value={q}
              onChange={(e) => search(e.target.value)}
            />
            <div className="filters">
              {options(level, filter, ["Difficulty", "Easy", "Medium"])}
              {options(pattern, match, [
                "Pattern",
                ...new Set(base.map((p) => p.pattern)),
              ])}
              {options(status, track, [
                "Status",
                "Finished",
                "Unfinished",
                "Saved",
              ])}
              {options(sort, order, ["Recommended", "Title", "Shortest"])}
            </div>
            {tab === "Overview" && <h3>Recommended order</h3>}
            {filtered.map((p) => (
              <div key={p.id}>
                {tab === "Revision" ? (
                  <details>
                    <summary>{p.question}</summary>
                    <p>{p.reason}</p>
                    <p>{p.pitfall}</p>
                    {card(p)}
                  </details>
                ) : (
                  <>
                    {tab === "Patterns" && (
                      <p>
                        {patterns[p.pattern]?.[0] || p.question} ·{" "}
                        {patterns[p.pattern]?.[1] || p.pitfall}
                      </p>
                    )}
                    {tab === "Algorithms" && (
                      <p>
                        {p.topic} · {p.time} time · {p.space} space
                      </p>
                    )}
                    {tab === "Problems" && <p>{p.description}</p>}
                    {card(p)}
                  </>
                )}
              </div>
            ))}
            {!filtered.length && (
              <p>
                {tab === "Operations"
                  ? "No separate operations lesson in this category. Open Algorithms to trace the technique."
                  : "No matching walkthroughs. Try a different filter."}
              </p>
            )}
            {c &&
              tab === "Overview" &&
              crossLinks[group] &&
              !q &&
              level === "Difficulty" &&
              status === "Status" &&
              pattern === "Pattern" && (
                <details>
                  <summary>Related techniques in other categories</summary>
                  {crossLinks[group].map((k) => card(registry[k]))}
                </details>
              )}
            {c && (
              <details>
                <summary>Curriculum scope · includes planned topics</summary>
                <p>{c.topics.join(" · ")}</p>
              </details>
            )}
          </>
        )}
      </div>
    </div>
  );
}
