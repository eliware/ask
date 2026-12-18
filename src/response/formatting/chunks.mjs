import defaultSplit from "../splitting.mjs";

export default function splitBlockquoted(text, max) {
  const quotedLines = [];
  for (const line of String(text ?? "").split(/\r?\n/u)) {
    if (!line.length) {
      quotedLines.push("> ");
      continue;
    }
    for (const part of defaultSplit(line, max - 2)) quotedLines.push(`> ${part}`);
  }

  const chunks = [];
  let current = "";
  for (const line of quotedLines) {
    if (!current) current = line;
    else if (current.length + 1 + line.length <= max) current += `\n${line}`;
    else {
      chunks.push(current);
      current = line;
    }
  }
  chunks.push(current);
  return chunks;
}
