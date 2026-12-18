import { jest } from "@jest/globals";
import ask from "../../src/commands/ask.mjs";
import initializeOpenAI from "../../src/openai/client.mjs";
import { loadDiscordCommandFile } from "../../test-fixtures/command-file.mjs";
import { validateDiscordCommand } from "../../test-fixtures/discord-command-contract.mjs";

test("Ask command definition matches the supported Discord schema", () => {
  expect(validateDiscordCommand("ask")).toEqual([]);
});

test("loads command definitions from JSON files", () => {
  expect(loadDiscordCommandFile("ask")).toMatchObject({ type: 1, name: "ask" });
});

const log = { debug() {}, error() {} };
const makeInteraction = (query = "hello", overrides = {}) => ({
  locale: "en-US",
  options: { getString: () => query },
  user: { id: "u", username: "user" },
  channelId: "c",
  channel: { id: "c" },
  guildId: "g",
  guild: { id: "g", preferredLocale: "en-US" },
  reply: async () => {},
  deferReply: async () => {},
  editReply: async () => {},
  ...overrides,
});
const openai = (response = { output_text: "answer", usage: {} }) => ({
  responses: { create: async () => response },
});
const throwingOpenai = (error) => ({
  responses: {
    create: async () => {
      throw error;
    },
  },
});
test("handles missing query", async () => {
  const interaction = makeInteraction(null);
  let replied;
  interaction.reply = async (value) => {
    replied = value;
  };
  await ask({ client: null, log, msg: () => "help", openai: {} }, interaction);
  expect(replied.content).toBe("help");
});

test("does not log the private prompt or interaction object", async () => {
  const calls = [];
  const privatePrompt = "please keep this private";
  const testLog = {
    debug: (...args) => calls.push(args),
    error: () => {},
  };

  await ask(
    { client: null, log: testLog, msg: () => "help", openai: openai() },
    makeInteraction(privatePrompt),
  );

  expect(calls[0]).toEqual(["ask Request"]);
  expect(JSON.stringify(calls)).not.toContain(privatePrompt);
  expect(JSON.stringify(calls)).not.toContain('"interaction"');
});

test("continues after rate-limit failure and defer failure", async () => {
  const interaction = makeInteraction();
  let replied;
  interaction.deferReply = async () => {
    throw new Error("defer");
  };
  interaction.reply = async (value) => {
    replied = value;
  };
  await ask({ client: null, log, msg: () => "help", openai: openai() }, interaction);
  expect(replied.content).toBe("> answer");
});

test("handles successful deferred response", async () => {
  const interaction = makeInteraction();
  let edited;
  interaction.editReply = async (value) => {
    edited = value;
  };
  await ask({ client: null, log, msg: () => "help", openai: openai() }, interaction);
  expect(edited.content).toBe("> answer");
});

test("acknowledges the request before fetching channel context", async () => {
  const calls = [];
  const interaction = makeInteraction("hello", {
    deferReply: async () => calls.push("defer"),
    channel: { id: "c", messages: { fetch: async () => new Map() } },
  });
  const client = {
    channels: {
      fetch: async () => {
        calls.push("fetch");
        return { name: "channel", guild: { name: "guild" } };
      },
    },
  };

  await ask({ client, log, msg: () => "help", openai: openai() }, interaction);
  expect(calls).toEqual(["defer", "fetch"]);
});

test("sends a Responses API request and replies with its output", async () => {
  const fetchImplementation = jest.fn(
    async () => new Response(JSON.stringify({ output_text: "direct REST answer", usage: {} })),
  );
  const openai = await initializeOpenAI({
    apiKey: "test-key",
    fetchImplementation,
  });
  let edited;
  const interaction = makeInteraction("question", {
    editReply: async (value) => {
      edited = value;
    },
  });

  await ask({ client: null, log, msg: () => "help", openai }, interaction);

  expect(fetchImplementation).toHaveBeenCalledTimes(1);
  expect(JSON.parse(fetchImplementation.mock.calls[0][1].body)).toMatchObject({
    model: "gpt-6-luna",
    input: expect.any(Array),
    tools: expect.arrayContaining([
      expect.objectContaining({ type: "web_search" }),
      expect.objectContaining({ type: "image_generation" }),
    ]),
  });
  expect(edited.content).toBe("> direct REST answer");
});

test("shows safety violations from a Responses API error", async () => {
  const fetchImplementation = jest.fn(
    async () =>
      new Response(
        JSON.stringify({
          error: { message: "Request rejected", safety_violations: ["policy"] },
        }),
        { status: 400 },
      ),
  );
  const openai = await initializeOpenAI({
    apiKey: "test-key",
    fetchImplementation,
  });
  let edited;
  const interaction = makeInteraction("question", {
    editReply: async (value) => {
      edited = value;
    },
  });

  await ask({ client: null, log, msg: () => "help", openai }, interaction);

  expect(edited.content).toMatch(/\(policy\)/);
});

test("handles array safety violations", async () => {
  const interaction = makeInteraction();
  let edited;
  interaction.editReply = async (value) => {
    edited = value;
  };
  await ask(
    {
      client: null,
      log,
      msg: () => "help",
      openai: throwingOpenai({ error: { safety_violations: ["x"] } }),
    },
    interaction,
  );
  expect(edited.content).toMatch(/\(x\)/);
});

test("handles encoded safety violations and reply failure", async () => {
  const interaction = makeInteraction();
  interaction.deferReply = async () => {
    throw new Error("defer");
  };
  interaction.reply = async () => {
    throw new Error("reply");
  };
  await ask(
    {
      client: null,
      log,
      msg: () => "help",
      openai: throwingOpenai(new Error("safety_violations=[x,y]")),
    },
    interaction,
  );
});

test("handles ordinary provider error", async () => {
  const interaction = makeInteraction();
  let replied;
  interaction.deferReply = async () => {
    throw new Error("defer");
  };
  interaction.reply = async (value) => {
    replied = value;
  };
  await ask(
    { client: null, log, msg: () => "help", openai: throwingOpenai(new Error("oops")) },
    interaction,
  );
  expect(replied.content).toMatch(/could not complete/);
});

test("handles null provider errors", async () => {
  const interaction = makeInteraction();
  interaction.deferReply = async () => {
    throw new Error("defer");
  };
  interaction.reply = async () => {};
  await ask({ client: null, log, msg: () => "help", openai: throwingOpenai(null) }, interaction);
});
