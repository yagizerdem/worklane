import "server-only";
import { StreamClient } from "@stream-io/node-sdk";

const STREAM_CHAT_API_KEY = process.env.STREAM_CHAT_API_KEY;
const STREAM_CHAT_API_SECRET = process.env.STREAM_CHAT_API_SECRET;

if (!STREAM_CHAT_API_KEY || !STREAM_CHAT_API_SECRET) {
  throw new Error(
    "STREAM_CHAT_API_KEY and STREAM_CHAT_API_SECRET environment variables must be defined",
  );
}

const globalForStream = globalThis as typeof globalThis & {
  streamClient?: StreamClient;
};

export const streamClient = (globalForStream.streamClient ??= new StreamClient(
  STREAM_CHAT_API_KEY,
  STREAM_CHAT_API_SECRET,
));

export function createStreamToken(userId: string): string {
  return streamClient.generateUserToken({ user_id: userId });
}
