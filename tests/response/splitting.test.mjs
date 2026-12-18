import defaultSplit from "../../src/response/splitting.mjs";

test("splits text at boundaries", () => {
  expect(defaultSplit("abcdef", 2)).toEqual(["ab", "cd", "ef"]);
  expect(defaultSplit("", 2)).toEqual([]);
  expect(defaultSplit("a", 5)).toEqual(["a"]);
  expect(defaultSplit("ab😀c", 3)).toEqual(["ab", "😀c"]);
  expect(defaultSplit("a\ud800", 2)).toEqual(["a\ud800"]);
  expect(defaultSplit("a\ud800b", 2)).toEqual(["a\ud800", "b"]);
});
