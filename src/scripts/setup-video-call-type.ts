import { streamClient } from "@lib/stream-chat-server";
import { videoCallType, videoCallTypeConfig } from "@lib/stream-video";

async function setupVideoCallType() {
  const { call_types: callTypes } = await streamClient.video.listCallTypes();

  if (callTypes[videoCallType]) {
    const { name, ...update } = videoCallTypeConfig;
    await streamClient.video.updateCallType({ name, ...update });
    console.log(`Updated call type "${videoCallType}"`);
    return;
  }

  await streamClient.video.createCallType(videoCallTypeConfig);
  console.log(`Created call type "${videoCallType}"`);
}

setupVideoCallType().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
