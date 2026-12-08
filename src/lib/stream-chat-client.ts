import { StreamChat } from "stream-chat";

const STREAM_CHAT_API_KEY = process.env.NEXT_PUBLIC_STREAM_CHAT_API_KEY;

if (!STREAM_CHAT_API_KEY) {
  throw new Error(
    "NEXT_PUBLIC_STREAM_CHAT_API_KEY environment variable is not defined",
  );
}

export const streamChatClient = StreamChat.getInstance(STREAM_CHAT_API_KEY);
