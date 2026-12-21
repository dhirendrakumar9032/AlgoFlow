import { Play } from "lucide-react";
import { registry } from "./registry";
import { describe, problems, Worked } from "./problems";
import { trade, word } from "./input";
export function InteractiveExample({
  id,
  e,
  i,
  load,
}: {
  id: string;
  e: Worked;
  i: number;
  load: (e: Worked) => void;
}) {
  return (
    <section className="worked">
      <h3>Example {i + 1}</h3>
      <small>Input</small>
      <code>{describe(id, e)}</code>
      {trade(id) && (
        <div className="daily">
          {e.a.map((price, day) => (
            <span key={day}>
              Day {day + 1}
              <b>₹{price}</b>
            </span>
          ))}
        </div>
      )}
      <small>Expected output</small>
      <code className="green">{JSON.stringify(e.answer)}</code>
      <ol>
        {e.steps.map((x) => (
          <li key={x}>{x}</li>
        ))}
      </ol>
      <button className="outline" onClick={() => load(e)}>
        <Play />
        Visualize this example
      </button>
    </section>
  );
}
export function ProblemReader({
  id,
  load,
}: {
  id: string;
  load: (e: Worked) => void;
}) {
  const q = problems[id],
    p = registry[id];
  return (
    <div className="reader">
      <h2>
        {p.title} <span className="badge">{p.difficulty}</span>
      </h2>
      <p>{q.summary}</p>
      <h3>What the input means</h3>
      <p>
        {q.input}{" "}
        {word(id)
          ? "In the code, each letter is represented by its character code."
          : ""}
      </p>
      <h3>What to return</h3>
      <p>{q.output}</p>
      <h3>Rules</h3>
      <ul>
        {q.rules.map((s) => (
          <li key={s}>{s}</li>
        ))}
      </ul>
      <p>
        <b>Input limits</b> · {q.constraints}
      </p>
      {q.examples.map((e, i) => (
        <InteractiveExample key={i} id={id} i={i} e={e} load={load} />
      ))}
      <h3>Edge cases to try</h3>
      <p>{q.edge}</p>
      <h3>Common misunderstanding</h3>
      <p>{q.mistake}</p>
      <details>
        <summary>Show a hint</summary>
        <p>{q.hint}</p>
        <details>
          <summary>Another hint</summary>
          <p>{p.analogy}</p>
        </details>
      </details>
      <details>
        <summary>Interview follow-ups</summary>
        <ul>
          {q.questions.map((s) => (
            <li key={s}>{s}</li>
          ))}
        </ul>
      </details>
    </div>
  );
}
