import { expect, jest, test } from "@jest/globals";

test("delegates text splitting to the selected splitter", async () => {
  jest.resetModules();
  const splitter = jest.fn((text, max) => [text.slice(0, max), text.slice(max)]);
  const selectMessageSplitter = jest.fn(async () => splitter);
  jest.unstable_mockModule("../../src/interaction/splitter.mjs", () => ({
    default: selectMessageSplitter,
  }));
  const { default: splitMessage } = await import("../../src/interaction/splitting.mjs");

  await expect(splitMessage("hello", 2)).resolves.toEqual(["he", "llo"]);
  expect(selectMessageSplitter).toHaveBeenCalled();
  expect(splitter).toHaveBeenCalledWith("hello", 2);
});

test("keeps surrogate pairs together when the selected splitter divides them", async () => {
  jest.resetModules();
  const splitter = jest.fn(() => ["ab\ud83d", "\ude00c"]);
  jest.unstable_mockModule("../../src/interaction/splitter.mjs", () => ({
    default: async () => splitter,
  }));
  const { default: splitMessage } = await import("../../src/interaction/splitting.mjs");

  await expect(splitMessage("ab😀c", 3)).resolves.toEqual(["ab", "😀c"]);
  splitter.mockReturnValueOnce(["a\ud800"]);
  await expect(splitMessage("a\ud800", 3)).resolves.toEqual(["a\ud800"]);
});
