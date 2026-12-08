import { expect, jest, test } from "@jest/globals";
import createResponsesClient from "../../src/openai/responses.mjs";

test("uses the environment API key and native fetch by default", () => {
  const previousKey = process.env.OPENAI_API_KEY;
  process.env.OPENAI_API_KEY = "test-key";
  try {
    const client = createResponsesClient();
    expect(client.responses.create).toEqual(expect.any(Function));
  } finally {
    if (previousKey === undefined) delete process.env.OPENAI_API_KEY;
    else process.env.OPENAI_API_KEY = previousKey;
  }
});

test.each([null, " "])("rejects an invalid API key: %s", (apiKey) => {
  expect(() => createResponsesClient({ apiKey, fetchImplementation: jest.fn() })).toThrow(
    "OpenAI API key is required",
  );
});

test("rejects a missing fetch implementation", () => {
  expect(() => createResponsesClient({ apiKey: "test-key", fetchImplementation: null })).toThrow(
    "OpenAI fetch implementation is required",
  );
});

test("posts the request to the Responses API and returns its JSON response", async () => {
  const request = { model: "gpt-6-luna", input: [] };
  const result = { output_text: "answer" };
  const fetchImplementation = jest.fn(async () => new Response(JSON.stringify(result)));
  const client = createResponsesClient({ apiKey: "test-key", fetchImplementation });

  await expect(client.responses.create(request)).resolves.toEqual(result);
  expect(fetchImplementation).toHaveBeenCalledWith("https://api.openai.com/v1/responses", {
    method: "POST",
    headers: {
      authorization: "Bearer test-key",
      "content-type": "application/json",
    },
    body: JSON.stringify(request),
  });
});

test("preserves API error details and request IDs", async () => {
  const fetchImplementation = jest.fn(
    async () =>
      new Response(
        JSON.stringify({
          error: { message: "Request rejected", safety_violations: ["policy"] },
        }),
        { status: 400, headers: { "x-request-id": "request-123" } },
      ),
  );
  const client = createResponsesClient({ apiKey: "test-key", fetchImplementation });

  await expect(client.responses.create({})).rejects.toMatchObject({
    name: "OpenAIAPIError",
    message: "Request rejected",
    status: 400,
    error: { safety_violations: ["policy"] },
    request_id: "request-123",
  });
});

test("uses the status when an API error has no message or request ID", async () => {
  const fetchImplementation = jest.fn(
    async () => new Response(JSON.stringify({ error: {} }), { status: 503 }),
  );
  const client = createResponsesClient({ apiKey: "test-key", fetchImplementation });

  await expect(client.responses.create({})).rejects.toMatchObject({
    name: "OpenAIAPIError",
    message: "OpenAI API request failed with status 503",
    status: 503,
    error: {},
  });
});

test("propagates fetch failures", async () => {
  const networkError = new Error("network unavailable");
  const fetchImplementation = jest.fn().mockRejectedValue(networkError);
  const client = createResponsesClient({ apiKey: "test-key", fetchImplementation });

  await expect(client.responses.create({})).rejects.toBe(networkError);
});
