import { safeSerialize } from "@eliware/common";
import createResponsesClient from "./responses.mjs";

export default async function initializeOpenAI({
  log,
  factory,
  apiKey = process.env.OPENAI_API_KEY,
  fetchImplementation = globalThis.fetch,
} = {}) {
  try {
    const openai = factory
      ? await factory()
      : createResponsesClient({ apiKey, fetchImplementation });
    log?.info?.("OpenAI client initialized");
    return openai;
  } catch (error) {
    log?.error?.("Failed to initialize OpenAI client", { error: safeSerialize(error) });
    throw error;
  }
}
