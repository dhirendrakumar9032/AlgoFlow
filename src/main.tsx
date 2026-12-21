import { teach } from "./teaching";
import { TeachingCanvas } from "./TeachingCanvas";
import { problems, Worked } from "./problems";
import { ProblemReader } from "./ProblemReader";
import { registry, related, sorts, sums, approaches } from "./registry";
import { additions, meta } from "./catalog";
import { record } from "./activity";
import { GridInput, Lab, Growth } from "./Lab";
import { sample, label, parseInput, showInput, isNonDecreasing } from "./input";
import { Counterexample } from "./Counterexample";
import { structures } from "./structures";
import { StructureBoard } from "./StructureBoard";
import React, { useEffect, useState, useMemo, useRef } from "react";
import { createRoot } from "react-dom/client";
import { HashRouter, useNavigate, useLocation } from "react-router-dom";
import { create } from "zustand";
import { persist } from "zustand/middleware";
import {
  Eye,
  EyeOff,
  SkipForward,
  Columns2,
  CodeXml,
  Layers,
  ArrowLeftRight,
  BookOpen,
  ChartNoAxesColumn,
  Map,
  SquareTerminal,
  Search,
  Sun,
  Moon,
  ChevronRight,
  Bookmark,
  PanelLeft,
  Shuffle,
  SlidersHorizontal,
  Maximize,
  Minimize,
  RotateCcw,
  Play,
  Pause,
  StepBack,
  StepForward,
  Lightbulb,
  Keyboard,
  X,
  Check,
  PanelRight,
  Box,
  ScanLine,
  Table2,
  GraduationCap,
} from "lucide-react";
import { trace } from "./engine";
import { lessons, defaults, needsTarget, sorted } from "./lessons";
import { Board, Code } from "./Board";
import { Practice } from "./Practice";
import "./style.css";
import "./explorer.css";
import "./coach.css";

type Preferences = {
  advanced?: boolean;
  light: boolean;
  saved: string[];
  done: string[];
  speed: number;
};
const usePrefs = create<Preferences>()(
  persist<Preferences>(
    () => ({ light: false, saved: [], done: [], speed: 1 }),
    { name: "algo-flow-v1" },
  ),
);
const update = usePrefs.setState;
function toggleBookmark(id: string) {
  update(({ saved }) => ({
    saved: saved.includes(id)
      ? saved.filter((key) => key !== id)
      : [...saved, id],
  }));
}

function Dialog({
  name,
  close,
  children,
}: {
  name: string;
  close: () => void;
  children: React.ReactNode;
}) {
  const ref = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    ref.current?.showModal();
  }, []);
  return (
    <dialog
      className={
        [
          "Learn",
          "Search",
          "Progress",
          "Roadmap",
          "Pattern Recognition",
          "Compare",
        ].includes(name)
          ? "wide"
          : ""
      }
      ref={ref}
      onCancel={close}
      onClick={(e) => {
        if (e.target === ref.current) close();
      }}
    >
      <div>
        <div className="bar">
          <h2>{name === "Learn" ? "DSA Explorer" : name}</h2>
          <button className="ml-auto" title="Close" onClick={close}>
            <X />
          </button>
        </div>
        <section>{children}</section>
      </div>
    </dialog>
  );
}
const Explorer = React.lazy(() => import("./Explorer"));
const Compare = React.lazy(() => import("./Compare"));
const navigation = [
  { label: "Learn", Icon: BookOpen },
  { label: "Visualizer", Icon: ScanLine },
  { label: "Practice", Icon: SquareTerminal },
  { label: "Roadmap", Icon: Map },
  { label: "Progress", Icon: ChartNoAxesColumn },
];

function App() {
  const path = useLocation().pathname.slice(1),
    id = Object.hasOwn(lessons, path)
      ? path
      : import.meta.env.MODE === "offline"
        ? "stock"
        : "pair";
  return <Lesson key={id} id={id} />;
}
function Lesson({ id }: { id: string }) {
  const navigate = useNavigate(),
    { speed, saved, done, light, advanced = false } = usePrefs();
  const carried = useLocation().state as { a: number[]; target: number } | null;
  const [a, setA] = useState(carried?.a ?? defaults(id)),
    [target, setTarget] = useState(
      carried?.target ?? (id === "window" ? 3 : 10),
    );
  const [pos, seek] = useState(0),
    [playing, play] = useState(false),
    [full, focus] = useState(false),
    [code, setCode] = useState(true);
  const [explain, explainSet] = useState(true),
    [predict, predictSet] = useState(false);
  const [modal, show] = useState(
      useLocation().search === "?practice" ? "Practice" : "",
    ),
    [tab, setTab] = useState(0),
    [hints, hint] = useState(0),
    [error, fail] = useState("");
  const [size, resize] = useState(36);
  const [reader, read] = useState(false);
  const panel = useRef<HTMLDivElement>(null);
  const qn = problems[id];
  const chooseExample = (e: Worked) => {
    apply(e.a, e.t);
    if (window.innerWidth < 901) read(false);
    panel.current?.scrollIntoView?.({ block: "start" });
  };
  const selected = qn.examples.findIndex(
    (e) =>
      JSON.stringify(e.a) === JSON.stringify(a) &&
      (!needsTarget(id) || e.t === target),
  );
  const panelShown = code || reader;
  const mode = (fast: boolean) => {
    const other = teach(id, a, target, fast);
    let next = other.findIndex((step) => step.sourceIndex >= f.sourceIndex);
    if (f.result !== undefined) next = other.length - 1;
    else if (next >= 0 && other[next].result !== undefined)
      next = Math.max(0, next - 1);
    play(false);
    seek(Math.max(0, next));
    update({ advanced: fast });
  };

  const steps = useMemo(
      () => teach(id, a, target, advanced),
      [a, id, target, advanced],
    ),
    last = steps.length - 1,
    f = steps[pos];
  const [topic, name, , time, space, story, q, idea, mistake, follow] =
    lessons[id];
  const pair = sums.includes(id),
    methods = approaches(id);
  const ordered = isNonDecreasing(a);
  const canCompare = methods.filter((k) => ordered || !sorted(k)).length > 1;
  useEffect(() => {
    record(id, "visit");
    const timer = setInterval(() => {
      if (!document.hidden) record(id, "time");
    }, 10000);
    return () => clearInterval(timer);
  }, [id]);
  const jump = (i: number) => {
    play(false);
    seek(Math.max(0, Math.min(last, i)));
  };
  const toggle = () => {
    if (pos === last) seek(0);
    play(!playing);
  };
  function open(s: string) {
    play(false);

    fail("");
    show(s);
  }
  function apply(values: number[], t: number) {
    setA(values);
    setTarget(t);
    jump(0);
    show("");
  }
  const navTo = (key: string, practice = false) => {
    show(practice && id === key ? "Practice" : "");
    navigate("/" + key + (practice ? "?practice" : ""));
    window.scrollTo(0, 0);
  };
  function random() {
    const nums = sample(id);
    apply(
      nums,
      id === "window"
        ? 3
        : pair
          ? nums[1] + nums[5]
          : nums[Math.floor(nums.length / 2)],
    );
  }
  useEffect(() => {
    if (!playing) return;
    if (pos === last) {
      play(false);
      return;
    }
    const timer = setTimeout(
      () => {
        if (predict) open("Practice");
        else seek(pos + 1);
      },
      (advanced ? 1250 : 2800) / speed,
    );
    return () => clearTimeout(timer);
  }, [playing, pos, last, speed, predict, advanced]);
  useEffect(() => {
    if (pos === last && !done.includes(id)) {
      record(id, "finish");
      update({ done: [...done, id] });
    }
  }, [pos, last, done, id]);
  useEffect(() => {
    const key = (e: KeyboardEvent) => {
      if (
        modal ||
        /INPUT|TEXTAREA|SELECT/.test((e.target as HTMLElement).tagName)
      )
        return;
      if ((e.target as HTMLElement).closest(".problemDrawer")) {
        if (e.key === "Escape") read(false);
        return;
      }
      if (e.key === "End") {
        e.preventDefault();
        jump(last);
      }
      if (e.key === "Home") {
        e.preventDefault();
        jump(0);
      }
      if (e.key === "Escape") {
        if (full) focus(false);
        else read(false);
      }
      if (e.key === "ArrowRight") jump(pos + 1);
      if (e.key === "ArrowLeft") jump(pos - 1);
      if (e.key === " " && (e.target as HTMLElement).tagName !== "BUTTON") {
        e.preventDefault();
        toggle();
      }
      if (e.key === "r") jump(0);
      if (e.key === "/") {
        e.preventDefault();
        open("Search");
      }
    };
    window.addEventListener("keydown", key);
    return () => window.removeEventListener("keydown", key);
  });
  const list = (ids: string[]) =>
    ids.map((k) => (
      <button className="lesson" key={k} onClick={() => navTo(k)}>
        <Box />
        <span>
          {lessons[k][1]}
          <small>{lessons[k][0]}</small>
        </span>
        {done.includes(k) && <Check className="mint" />}
        {saved.includes(k) && <Bookmark />}
        <ChevronRight className="ml-auto" />
      </button>
    ));
  const tabs = [
    "Problem",
    "Intuition",
    "Dry Run",
    "Complexity",
    "Practice",
    "Approaches",
    "Visualize",
    "Code",
    "Edge Cases",
    "Interview",
    "Similar Problems",
  ];
  return (
    <div className={(light ? "light " : "") + (full ? "full" : "")} id="app">
      <header>
        <div className="wrap">
          <button className="brand" onClick={() => open("Learn")}>
            <Layers />
            AlgoFlow
          </button>
          <nav>
            {navigation.map(({ label, Icon }) => {
              const current = label === "Visualizer";
              return (
                <button
                  key={label}
                  className={current ? "current" : ""}
                  onClick={() =>
                    current ? window.scrollTo(0, 0) : open(label)
                  }
                >
                  <Icon />
                  {label}
                </button>
              );
            })}
          </nav>
          <div className="flex items-center gap-3 ml-auto">
            <button
              className="search"
              title="Search"
              onClick={() => open("Search")}
            >
              <Search />
              <span>Search</span>
              <kbd>/</kbd>
            </button>
            <button
              title="Toggle theme"
              onClick={() => update({ light: !light })}
            >
              {light ? <Moon /> : <Sun />}
            </button>
          </div>
        </div>
      </header>
      <main className="wrap">
        <div className="crumb">
          <button onClick={() => open("Learn")}>
            <PanelLeft /> Explore
          </button>
          {topic !== meta(id).category && (
            <>
              <ChevronRight /> {meta(id).category}
            </>
          )}{" "}
          <ChevronRight /> <span>{topic}</span>
        </div>
        <div className="intro">
          <div>
            <div className="flex items-center gap-3">
              <h1>{name}</h1>
              <span className="badge">{meta(id).difficulty}</span>
              <button
                title="Bookmark lesson"
                onClick={() => toggleBookmark(id)}
              >
                <Bookmark fill={saved.includes(id) ? "currentColor" : "none"} />
              </button>
            </div>
            <p>{qn.summary}</p>
          </div>
          <div className="flex gap-2 introTools">
            <button
              className={"outline readButton " + (reader ? "enabled" : "")}
              aria-expanded={reader}
              onClick={() => {
                play(false);
                read(!reader);
              }}
            >
              <BookOpen />
              {reader ? "Close Problem" : "Read Problem"}
            </button>
            <button className="outline" onClick={() => open("Edit input")}>
              <SlidersHorizontal />
              Edit input
            </button>
            <button className="outline" title="Random input" onClick={random}>
              <Shuffle />
            </button>
          </div>
        </div>
        <div
          ref={panel}
          className={
            "workspace " +
            (!panelShown ? "solo " : "") +
            (reader ? "reading" : "")
          }
          style={{ "--size": size + "%" } as React.CSSProperties}
        >
          <div className="panel player">
            <div className="bar">
              {methods.length > 1 ? (
                <div className="methods">
                  {methods.map((k) => (
                    <button
                      key={k}
                      disabled={sorted(k) && !ordered}
                      title={
                        sorted(k) && !ordered
                          ? "Sort the input first"
                          : undefined
                      }
                      className={id === k ? "selected" : ""}
                      onClick={() => {
                        if (id !== k)
                          navigate("/" + k, { state: { a, target } });
                      }}
                    >
                      {sorts.includes(k)
                        ? lessons[k][1].replace(" Sort", "")
                        : lessons[k][0]}
                    </button>
                  ))}
                </div>
              ) : (
                <strong>{topic}</strong>
              )}
              <div className="grow" />
              {canCompare && (
                <button
                  title="Compare approaches"
                  onClick={() => open("Compare")}
                >
                  <Columns2 />
                </button>
              )}
              <button
                title="Toggle explanation"
                onClick={() => explainSet(!explain)}
              >
                {explain ? <Eye /> : <EyeOff />}
              </button>
              <button
                title="Toggle code"
                onClick={() => {
                  if (reader) {
                    read(false);
                    setCode(true);
                  } else setCode(!code);
                }}
              >
                <PanelRight />
              </button>
              <button
                title={full ? "Exit focus" : "Focus mode"}
                onClick={() => focus(!full)}
              >
                {full ? <Minimize /> : <Maximize />}
              </button>
            </div>
            <div className="learningTools">
              <div
                className="modes"
                role="group"
                aria-label="Visualization detail"
              >
                {["Beginner", "Advanced"].map((v, i) => (
                  <button
                    key={v}
                    aria-pressed={advanced === !!i}
                    onClick={() => {
                      if (advanced !== !!i) mode(!!i);
                    }}
                  >
                    {v}
                  </button>
                ))}
              </div>
              <select
                aria-label="Load worked example"
                value={selected}
                onChange={(e) => {
                  if (+e.target.value >= 0)
                    chooseExample(qn.examples[+e.target.value]);
                }}
              >
                <option disabled value={-1}>
                  Examples
                </option>
                {qn.examples.map((_, i) => (
                  <option key={i} value={i}>
                    Example {i + 1}
                  </option>
                ))}
              </select>
            </div>
            <TeachingCanvas id={id} f={f} advanced={advanced} explain={explain}>
              {id in additions ? (
                <Lab id={id} f={f} />
              ) : id in structures ? (
                <StructureBoard id={id} f={f} />
              ) : (
                <Board id={id} f={f} target={target} />
              )}
            </TeachingCanvas>
            <div className="controls">
              <div className="timeline">
                <span>
                  Step <b>{pos + 1}</b> / {last + 1}
                </span>
                <input
                  aria-label="Timeline"
                  type="range"
                  min={0}
                  max={last}
                  value={pos}
                  style={{
                    background:
                      "linear-gradient(to right,var(--mint) " +
                      (pos * 100) / last +
                      "%, var(--line) 0)",
                  }}
                  onChange={(e) => jump(+e.target.value)}
                />
              </div>
              <div className="transport">
                <button title="Restart" onClick={() => jump(0)}>
                  <RotateCcw />
                </button>
                <button
                  title="Keyboard shortcuts"
                  onClick={() => open("Keyboard shortcuts")}
                >
                  <Keyboard />
                </button>
                <div className="grow" />
                <button
                  title="Previous step"
                  disabled={!pos}
                  onClick={() => jump(pos - 1)}
                >
                  <StepBack fill="currentColor" />
                </button>
                <button className="primary" onClick={toggle}>
                  {playing ? (
                    <Pause fill="currentColor" />
                  ) : (
                    <Play fill="currentColor" />
                  )}
                  {playing ? "Pause" : pos === last ? "Replay" : "Play"}
                </button>
                <button
                  title="Next step"
                  disabled={pos === last}
                  onClick={() => jump(pos + 1)}
                >
                  <StepForward fill="currentColor" />
                </button>
                <div className="grow" />
                <button title="Jump to end" onClick={() => jump(last)}>
                  <SkipForward />
                </button>
                <select
                  aria-label="Speed"
                  value={speed}
                  onChange={(e) => update({ speed: +e.target.value })}
                >
                  {[0.25, 0.5, 0.75, 1, 1.25, 1.5, 2, 2.5, 3, 4].map((s) => (
                    <option key={s} value={s}>
                      {s}×
                    </option>
                  ))}
                </select>
              </div>
            </div>
          </div>
          {panelShown && !full && (
            <>
              <div
                className="resize"
                role="separator"
                aria-label="Resize side panel"
                aria-orientation="vertical"
                tabIndex={0}
                aria-valuemin={28}
                aria-valuemax={50}
                aria-valuenow={Math.round(size)}
                onKeyDown={(e) => {
                  if (e.key === "ArrowLeft" || e.key === "ArrowRight") {
                    e.stopPropagation();
                    e.preventDefault();
                    resize(
                      Math.min(
                        50,
                        Math.max(28, size + (e.key === "ArrowLeft" ? 2 : -2)),
                      ),
                    );
                  }
                }}
                onPointerDown={(e) =>
                  e.currentTarget.setPointerCapture(e.pointerId)
                }
                onPointerMove={(e) => {
                  if (e.currentTarget.hasPointerCapture(e.pointerId)) {
                    const r =
                      e.currentTarget.parentElement!.getBoundingClientRect();
                    resize(
                      Math.max(
                        28,
                        Math.min(50, ((r.right - e.clientX) * 100) / r.width),
                      ),
                    );
                  }
                }}
              />
              {reader ? (
                <aside
                  aria-label="Problem statement"
                  className="panel problemDrawer"
                >
                  <div className="bar">
                    <BookOpen className="mint" />
                    <strong>Problem</strong>
                    <button
                      className="ml-auto"
                      onClick={() => {
                        read(false);
                        setCode(true);
                      }}
                    >
                      <CodeXml />
                      Code
                    </button>
                    <button title="Close problem" onClick={() => read(false)}>
                      <X />
                    </button>
                  </div>
                  <ProblemReader id={id} load={chooseExample} />
                </aside>
              ) : (
                <Code f={f} id={id} />
              )}
            </>
          )}
        </div>
        <section className="notes panel">
          <div className="tabs">
            {tabs.map((s, i) => {
              const Icon = [
                BookOpen,
                Lightbulb,
                Table2,
                ChartNoAxesColumn,
                GraduationCap,
                Eye,
                EyeOff,
                SkipForward,
                Columns2,
                CodeXml,
                Layers,
                ScanLine,
                CodeXml,
                Box,
                BookOpen,
                ArrowLeftRight,
              ][i];
              return (
                <button
                  className={tab === i ? "current" : ""}
                  key={s}
                  onClick={() => setTab(i)}
                >
                  <Icon />
                  {s}
                </button>
              );
            })}
          </div>
          <article>
            {tab === 5 ? (
              <>
                <h2>Compare approaches</h2>
                {methods.map((k) => (
                  <p key={k}>
                    <b>
                      {sorts.includes(k)
                        ? registry[k].title
                        : registry[k].topic}
                    </b>{" "}
                    · {registry[k].time} time · {registry[k].space} space.{" "}
                    {registry[k].reason}
                  </p>
                ))}
                {pair && (
                  <p>
                    For unsorted input, attach original indices before sorting.
                    Comparison sorting costs O(n log n) and storing index pairs
                    costs O(n). The map can scan the original order directly.
                  </p>
                )}
                {canCompare && (
                  <button
                    className="outline mt-3"
                    onClick={() => open("Compare")}
                  >
                    Compare side by side
                  </button>
                )}
              </>
            ) : tab === 6 ? (
              <>
                <button className="outline" onClick={() => focus(true)}>
                  Focus on visualization
                </button>
                {id === "pair" && <Counterexample a={a} target={target} />}
              </>
            ) : tab === 7 ? (
              <pre>{lessons[id][10]}</pre>
            ) : tab === 8 ? (
              <>
                <p>{qn.edge}</p>
                <p>{qn.mistake}</p>
                <button
                  className="outline"
                  onClick={() => {
                    apply(sample(id, true), id === "window" ? 1 : 0);
                    window.scrollTo(0, 0);
                  }}
                >
                  Load edge case · {showInput(id, sample(id, true))}
                </button>
              </>
            ) : tab === 9 ? (
              <>
                <h2>{qn.questions[0]}</h2>
                {qn.questions.slice(1).map((x) => (
                  <p key={x}>{x}</p>
                ))}
                <p>
                  State your assumptions. Explain why your choice is safe and
                  give the time and space bounds. Test a boundary input before
                  coding.
                </p>
              </>
            ) : tab === 10 ? (
              <>
                {list(related(id).map((x) => x.id))}
                <button
                  className="outline"
                  onClick={() => open("Pattern Recognition")}
                >
                  Pattern Recognition
                </button>
              </>
            ) : tab === 0 ? (
              <ProblemReader id={id} load={chooseExample} />
            ) : tab === 1 ? (
              <>
                <h2>Build intuition</h2>
                <p>{q}</p>
                {hints > 0 && <p>{story}</p>}
                {hints > 1 && <p>{idea}</p>}
                {hints < 2 && (
                  <button className="outline" onClick={() => hint(hints + 1)}>
                    Reveal hint {hints + 1}
                  </button>
                )}
                <h3>Common mistake</h3>
                <p>{mistake}</p>
                <h3>Interview follow-up</h3>
                <p>{follow}</p>
              </>
            ) : tab === 2 ? (
              <>
                {steps.map((s, i) => (
                  <button
                    key={i}
                    className={"lesson " + (pos === i ? "mint" : "")}
                    onClick={() => jump(i)}
                  >
                    {i + 1}. {s.title}{" "}
                    <small>
                      {Object.entries(s.vars)
                        .map((x) => x.join(" = "))
                        .join(" · ")}
                    </small>
                  </button>
                ))}
              </>
            ) : tab === 3 ? (
              <>
                <Growth />
                <h2>
                  Time {time} · Auxiliary space {space}
                </h2>
                <p>{idea}</p>
                <p>
                  {pos + 1} visualization steps · {f.comparisons} tracked checks
                  · {f.swaps} swaps.
                </p>
                {pair && ordered && (
                  <p>
                    On this input, two pointers make{" "}
                    {trace("pair", a, target).at(-1)?.comparisons} comparisons
                    and brute force makes{" "}
                    {trace("brute", a, target).at(-1)?.comparisons}. In the
                    worst case this drops from n(n − 1)/2 to n − 1.
                  </p>
                )}
              </>
            ) : (
              <>
                <label>
                  <input
                    type="checkbox"
                    checked={predict}
                    onChange={(e) => predictSet(e.target.checked)}
                  />{" "}
                  Pause playback for predictions
                </label>
                <button
                  className="primary mt-3"
                  onClick={() => open("Practice")}
                >
                  Start practice
                </button>
              </>
            )}
          </article>
        </section>
      </main>
      {modal && (
        <Dialog name={modal} close={() => show("")}>
          {modal === "Edit input" ? (
            <form
              onSubmit={(e) => {
                e.preventDefault();
                const data = new FormData(e.currentTarget),
                  raw = String(data.get("array")).trim(),
                  nums = parseInput(id, raw),
                  t = Number(data.get("target"));
                if (!nums)
                  return fail("Check the required input. " + label(id));
                if (id === "window" && (t < 1 || t > nums.length))
                  return fail("Choose a width from 1 to " + nums.length);
                apply(nums, t);
              }}
            >
              <label>
                {label(id)}
                {["graph", "matrix", "dijkstra"].includes(id) ? (
                  <GridInput a={a} id={id} />
                ) : (
                  <input name="array" defaultValue={showInput(id, a)} />
                )}
              </label>
              <div className="filters">
                <button
                  className="outline"
                  type="button"
                  onClick={() => apply(defaults(id), id === "window" ? 3 : 10)}
                >
                  Default case
                </button>
                <button
                  className="outline"
                  type="button"
                  onClick={() =>
                    apply(sample(id, true), id === "window" ? 1 : 0)
                  }
                >
                  Edge case
                </button>
              </div>
              {needsTarget(id) && (
                <label>
                  {id === "window" ? "Window size" : "Target"}
                  <input
                    name="target"
                    type="number"
                    min="-999"
                    max="999"
                    required
                    defaultValue={target}
                  />
                </label>
              )}
              <p role="alert">{error}</p>
              <button className="primary">Apply input</button>
            </form>
          ) : modal === "Keyboard shortcuts" ? (
            <p>
              Space — Play or pause
              <br />← / → — Previous or next step
              <br />
              Home / End — Jump to first or last step
              <br />R — Restart
              <br />/ — Search
              <br />
              Esc — Close or exit focus
            </p>
          ) : modal === "Practice" ? (
            <Practice
              id={id}
              steps={steps}
              a={a}
              target={target}
              pos={pos}
              advance={() => {
                show("");
                jump(pos === last ? 1 : pos + 1);
              }}
            />
          ) : (
            <React.Suspense fallback={<p>Loading…</p>}>
              {modal === "Compare" ? (
                <Compare id={id} a={a} target={target} speed={speed} />
              ) : (
                <Explorer
                  name={modal}
                  go={navTo}
                  saved={saved}
                  done={done}
                  save={toggleBookmark}
                />
              )}
            </React.Suspense>
          )}
        </Dialog>
      )}
    </div>
  );
}
createRoot(document.getElementById("root")!).render(
  <HashRouter future={{ v7_startTransition: true, v7_relativeSplatPath: true }}>
    <App />
  </HashRouter>,
);
