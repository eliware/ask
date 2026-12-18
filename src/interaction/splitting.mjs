import selectMessageSplitter from "./splitter.mjs";
import defaultSplit from "../response/splitting.mjs";

export default async function splitMessage(text, max) {
  const splitter = await selectMessageSplitter();
  const chunks = splitter(text, max);
  const splitsSurrogate = chunks.some(
    (chunk, index) =>
      /[\uD800-\uDBFF]$/u.test(chunk) && /^[\uDC00-\uDFFF]/u.test(chunks[index + 1] || ""),
  );
  return splitsSurrogate ? defaultSplit(text, max) : chunks;
}
