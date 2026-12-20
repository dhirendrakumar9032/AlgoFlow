// @vitest-environment jsdom
import React from "react";
import { it, expect, vi } from "vitest";
import {
  render,
  screen,
  fireEvent,
  within,
  cleanup,
} from "@testing-library/react";
import { all, sorts } from "./registry";
import { trace } from "./engine";
import { Lab } from "./Lab";
import { additions } from "./catalog";
import { Board, Code } from "./Board";
import { StructureBoard } from "./StructureBoard";
import { structures } from "./structures";
import { activity, record } from "./activity";
import Explorer from "./Explorer";
import Compare from "./Compare";
import { Practice } from "./Practice";
it("opens and filters the category explorer, then selects a graph lesson", () => {
  const go = vi.fn(),
    save = vi.fn();
  render(<Explorer name="Learn" done={[]} saved={[]} go={go} save={save} />);
  fireEvent.click(screen.getByText("Graphs"));
  expect(screen.getByText("Dijkstra’s Algorithm")).toBeTruthy();
  fireEvent.change(screen.getByLabelText("Search lessons"), {
    target: { value: "unweighted" },
  });
  expect(screen.queryByText("Dijkstra’s Algorithm")).toBeNull();
  fireEvent.click(screen.getByText("Shortest Unweighted Paths"));
  expect(go).toHaveBeenCalledWith("graph", false);
  cleanup();
});
it("compares the five sort traces on one input", () => {
  render(<Compare a={[3, -2, 3, 1]} id="quick" speed={1} target={0} />);
  for (const id of sorts) {
    const range = screen.getByLabelText(id + " step") as HTMLInputElement;
    fireEvent.change(range, { target: { value: range.max } });
  }
  expect(screen.getAllByText(/Result = \[-2,1,3,3\]/).length).toBe(5);
  cleanup();
});
it("separates review, prediction accuracy and solving", () => {
  record("bits", "wrong");
  record("bits", "correct");
  const props = { go: vi.fn(), done: ["bits"], saved: [], save: vi.fn() };
  render(<Explorer name="Progress" {...props} />);
  expect(activity.getState().log.bits.solved).toBe(false);
  fireEvent.click(screen.getByText("Reviewed"));
  expect(activity.getState().log.bits.due).toBeGreaterThan(Date.now());
  cleanup();
  render(<Explorer name="Roadmap" {...props} />);
  fireEvent.click(screen.getByText(/Intensive/));
  fireEvent.click(screen.getByText("15"));
  fireEvent.click(screen.getByText("Mark day complete"));
  expect(activity.getState().checkpoints).toContain("15-14");
  cleanup();
});
for (const { id, examples } of all)
  it(
    "renders " + id + " snapshots, highlights a line and opens practice",
    () => {
      const a = examples[0],
        steps = trace(id, a, 3);
      for (const pos of [0, Math.floor(steps.length / 2), steps.length - 1]) {
        const f = steps[pos],
          props = { f, id };
        const view = render(
          <>
            {id in additions ? (
              <Lab {...props} />
            ) : id in structures ? (
              <StructureBoard {...props} />
            ) : (
              <Board {...props} target={3} />
            )}
            <Code {...props} />
          </>,
        );
        expect(
          view.container.querySelector(".executing")?.textContent?.trim()
            .length,
        ).toBeGreaterThan(1);
        cleanup();
      }
      const practice = render(
        <Practice
          id={id}
          steps={steps}
          a={a}
          target={3}
          pos={0}
          advance={() => {}}
        />,
      );
      expect(
        within(practice.container).getByText("Predict the next step"),
      ).toBeTruthy();
      cleanup();
    },
  );
