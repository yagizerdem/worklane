import "server-only";
import { createHash } from "node:crypto";
import { StreamClient } from "@stream-io/node-sdk";
import { getProfileImageUrl } from "@lib/profile-image";
import type { UserDocument } from "@models/user-model";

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

export async function upsertStreamUsers(
  users: UserDocument[],
  origin: string,
): Promise<void> {
  await streamClient.upsertUsers(
    users.map((user) => ({
      id: user.id,
      name: `${user.firstName} ${user.lastName}`,
      image: getProfileImageUrl(
        {
          id: user.id,
          updatedAt: user.updatedAt,
          profileImage: { mimeType: user.profileImage?.contentType ?? "" },
        },
        origin,
      ),
    })),
  );
}

export function createDirectChannelId(
  organizationId: string,
  userIds: string[],
) {
  const key = [organizationId, ...[...userIds].sort()].join(":");
  return `dm-${createHash("sha256").update(key).digest("hex").slice(0, 40)}`;
}
