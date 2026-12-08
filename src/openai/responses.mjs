const endpoint = "https://api.openai.com/v1/responses";

export default function createResponsesClient({
  apiKey = process.env.OPENAI_API_KEY,
  fetchImplementation = globalThis.fetch,
} = {}) {
  if (typeof apiKey !== "string" || !apiKey.trim()) throw new Error("OpenAI API key is required");
  if (typeof fetchImplementation !== "function")
    throw new Error("OpenAI fetch implementation is required");

  return {
    responses: {
      create: async (request) => {
        const response = await fetchImplementation(endpoint, {
          method: "POST",
          headers: {
            authorization: `Bearer ${apiKey}`,
            "content-type": "application/json",
          },
          body: JSON.stringify(request),
        });
        const result = await response.json();

        if (!response.ok) {
          const apiError = result?.error;
          const error = new Error(
            apiError?.message || `OpenAI API request failed with status ${response.status}`,
          );
          error.name = "OpenAIAPIError";
          error.error = apiError;
          error.status = response.status;
          const requestId = response.headers.get("x-request-id");
          if (requestId) error.request_id = requestId;
          throw error;
        }

        return result;
      },
    },
  };
}
