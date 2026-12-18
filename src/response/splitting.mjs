export default function defaultSplit(text, max) {
  const chunks = [];
  for (let index = 0; index < text.length;) {
    let end = Math.min(index + max, text.length);
    if (
      end - index > 1 &&
      /[\uD800-\uDBFF]/u.test(text[end - 1]) &&
      /[\uDC00-\uDFFF]/u.test(text[end] || "")
    )
      end--;
    chunks.push(text.slice(index, end));
    index = end;
  }
  return chunks;
}
