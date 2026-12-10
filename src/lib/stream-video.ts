import "server-only";
import type { CreateCallTypeRequest } from "@stream-io/node-sdk";

export const videoCallType = "worklane";

export const videoCallTypeConfig = {
  name: videoCallType,
  grants: {
    user: [],
    guest: [],
    call_member: [
      "join-call",
      "read-call",
      "send-audio",
      "send-video",
      "screenshare",
      "create-call-reaction",
      "send-event",
      "enable-noise-cancellation-any-team",
    ],
    admin: [
      "create-call",
      "read-call",
      "join-call",
      "end-call",
      "send-audio",
      "send-video",
      "screenshare",
      "create-call-reaction",
      "send-event",
      "mute-users",
      "kick-user",
      "block-user",
      "update-call",
      "update-call-member",
      "update-call-settings",
      "update-call-permissions",
      "delete-call",
    ],
  },
  settings: {
    ring: {
      incoming_call_timeout_ms: 30000,
      auto_cancel_timeout_ms: 30000,
      missed_call_timeout_ms: 33000,
    },
    video: {
      enabled: true,
      camera_default_on: true,
      target_resolution: { width: 1280, height: 720 },
    },
    screensharing: { enabled: true, access_request_enabled: false },
    lifecycle: { mode: "single_use" },
  },
} satisfies CreateCallTypeRequest;
