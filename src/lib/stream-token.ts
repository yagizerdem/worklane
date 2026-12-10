import type { IApiResponse } from "@auxiliary/api-response";
import { api } from "@lib/axios-wrapper";
import { withRetry } from "@lib/with-retry";

export const streamApiKey =
  process.env.NEXT_PUBLIC_STREAM_CHAT_API_KEY ??
  (() => {
    throw new Error(
      "NEXT_PUBLIC_STREAM_CHAT_API_KEY environment variable must be defined",
    );
  })();

export async function fetchStreamToken() {
  const { data } = await withRetry(
    () => api.get<IApiResponse<{ token: string }>>("/stream/token"),
    { retries: 3 },
  );
  return data.token;
}
