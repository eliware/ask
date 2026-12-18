import safetyMessage from "../../src/response/safety-message.mjs";

test("formats safety messages with and without violations", () => {
  expect(safetyMessage()).toMatch(/could not complete/);
  expect(safetyMessage([])).toMatch(/could not complete/);
  expect(safetyMessage(["x", "y"])).toMatch(/\(x, y\)/);
});
