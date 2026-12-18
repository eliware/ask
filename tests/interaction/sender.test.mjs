import createMessageSender from "../../src/interaction/sender.mjs";
import mockDiscordSplitter from "../../test-fixtures/discord-splitter.mjs";

mockDiscordSplitter();

test("prepares and sends a message response", async () => {
  const replies = [];
  const send = createMessageSender({ author: {}, reply: async (value) => replies.push(value) });

  await send({ content: "answer" });

  expect(replies).toEqual(["answer"]);
});

test("delivers files when the message response has no text", async () => {
  const replies = [];
  const send = createMessageSender({ author: {}, reply: async (value) => replies.push(value) });

  await send({ files: ["image"] });

  expect(replies).toEqual([{ files: ["image"] }]);
});
