// @vitest-environment jsdom
import { it, expect, vi } from "vitest";
import { fireEvent, screen, within } from "@testing-library/react";
import { teach } from "./teaching";
import { defaults } from "./lessons";
it("changes modes and examples with both panels closed and restores the exact canvas after rewinding", async () => {
  document.body.innerHTML = '<div id="root"></div>';
  window.history.replaceState(null, "", "#/stock");
  window.scrollTo = vi.fn();
  await import("./main");
  const board = await screen.findByLabelText("Teaching canvas");
  const text = () => board.textContent;
  const step = (name: string) => fireEvent.click(screen.getByTitle(name));
  const steps = teach("stock", defaults("stock"), 0);
  const record = steps.findIndex(
    (f) => f.stage === "record" && f.vars.sell === 5,
  );
  step("Toggle code");
  expect(document.querySelector(".code")).toBeNull();
  const timeline = screen.getByLabelText("Timeline") as HTMLInputElement;
  fireEvent.change(timeline, { target: { value: String(record) } });
  const before = text();
  expect(before).toContain("₹4 − ₹1 = ₹3");
  expect(before).toContain("max(₹6, ₹3) = ₹6");
  step("Next step");
  expect(text()).toContain("₹4 < ₹1 → FALSE");
  step("Previous step");
  expect(text()).toBe(before);
  fireEvent.click(screen.getByText("Advanced"));
  expect(text()).toContain("₹4 − ₹1 = ₹3");
  expect(+timeline.max).toBeLessThan(steps.length - 1);
  fireEvent.click(screen.getByText("Beginner"));
  expect(text()).toBe(before);
  fireEvent.click(screen.getByText("Read Problem"));
  const reader = within(screen.getByLabelText("Problem statement"));
  fireEvent.click(reader.getAllByText("Visualize this example")[1]);
  expect(timeline.value).toBe("0");
  step("Jump to end");
  expect(text()).toContain("Skip the trade");
  step("Close problem");
  fireEvent.change(screen.getByLabelText("Load worked example"), {
    target: { value: "2" },
  });
  step("Focus mode");
  step("Jump to end");
  expect(text()).toContain("₹5 − ₹1 = ₹4");
  step("Exit focus");
});
