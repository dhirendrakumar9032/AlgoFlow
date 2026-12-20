// @vitest-environment jsdom
import { it, expect } from "vitest";
import { screen, fireEvent } from "@testing-library/react";
it("navigates, edits input, compares approaches and replays", async () => {
  document.body.innerHTML = '<div id="root"></div>';
  HTMLDialogElement.prototype.showModal = function () {
    this.open = true;
  };
  await import("./main");
  await screen.findByText("Initialize pointers");
  fireEvent.click(screen.getByTitle("Next step"));
  await screen.findByText("Compare the sum");
  fireEvent.click(screen.getByTitle("Previous step"));
  fireEvent.click(screen.getByText("Edit input"));
  fireEvent.change(screen.getByRole("textbox"), { target: { value: "2, 8" } });
  fireEvent.click(screen.getByText("Apply input"));
  fireEvent.click(screen.getByText("Brute Force"));
  await screen.findByText(/Start with the first two positions/);
  const timeline = screen.getByLabelText("Timeline") as HTMLInputElement;
  fireEvent.change(timeline, { target: { value: timeline.max } });
  await screen.findByText("Pair found");
  expect(screen.getByText("Result = [0, 1]")).toBeTruthy();
  fireEvent.click(screen.getByText("Replay"));
  await screen.findByText("Pause");
});
