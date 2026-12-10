"use client";

import {
  CallControls,
  CallingState,
  RingingCall,
  SpeakerLayout,
  StreamCall,
  StreamTheme,
  ToggleAudioPreviewButton,
  ToggleVideoPreviewButton,
  useCall,
  useCalls,
  useCallStateHooks,
  VideoPreview,
} from "@stream-io/video-react-sdk";
import { WifiOffIcon } from "lucide-react";
import { useEffect, useState } from "react";
import { toast } from "sonner";
import { Button } from "@components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@components/ui/dialog";
import { useVideo } from "@providers/video-provider";

const activeCallingStates = new Set<CallingState>([
  CallingState.JOINING,
  CallingState.JOINED,
  CallingState.RECONNECTING,
  CallingState.MIGRATING,
  CallingState.OFFLINE,
  CallingState.RECONNECTING_FAILED,
]);

export function CallManager() {
  const calls = useCalls();
  const { lobbyCall, closeLobby } = useVideo();

  return (
    <>
      {calls.map((call) => (
        <StreamCall key={call.cid} call={call}>
          <CallOverlay />
        </StreamCall>
      ))}
      {lobbyCall && (
        <StreamCall call={lobbyCall}>
          <CallLobby onClose={closeLobby} />
        </StreamCall>
      )}
    </>
  );
}

function CallOverlay() {
  const { useCallCallingState } = useCallStateHooks();
  const callingState = useCallCallingState();

  if (callingState === CallingState.RINGING) {
    return (
      <CallScreen>
        <div className="flex flex-1 items-center justify-center p-4">
          <RingingCall />
        </div>
      </CallScreen>
    );
  }

  if (!activeCallingStates.has(callingState)) return null;

  return (
    <CallScreen>
      <ActiveCall callingState={callingState} />
    </CallScreen>
  );
}

function CallScreen({ children }: { children: React.ReactNode }) {
  return (
    <StreamTheme className="fixed inset-0 z-50 flex flex-col bg-background pt-[env(safe-area-inset-top)] pb-[env(safe-area-inset-bottom)] text-foreground">
      {children}
    </StreamTheme>
  );
}

type ActiveCallProps = {
  callingState: CallingState;
};

function ActiveCall({ callingState }: ActiveCallProps) {
  const call = useCall();

  if (callingState === CallingState.RECONNECTING_FAILED) {
    return (
      <div className="flex flex-1 flex-col items-center justify-center gap-4 p-6 text-center">
        <WifiOffIcon className="size-10 text-muted-foreground" />
        <p className="font-medium">The connection to the call was lost.</p>
        <Button
          variant="outline"
          className="h-11 sm:h-9"
          onClick={() => call?.leave().catch(console.error)}
        >
          Close
        </Button>
      </div>
    );
  }

  return (
    <>
      {callingState !== CallingState.JOINED && (
        <p
          role="status"
          className="bg-muted px-4 py-2 text-center text-sm text-muted-foreground"
        >
          {callingState === CallingState.JOINING
            ? "Joining the call…"
            : "Reconnecting…"}
        </p>
      )}
      <div className="flex min-h-0 flex-1 flex-col">
        <SpeakerLayout participantsBarPosition="bottom" />
      </div>
      <div className="flex shrink-0 justify-center p-3">
        <CallControls />
      </div>
    </>
  );
}

type CallLobbyProps = {
  onClose: () => void;
};

function CallLobby({ onClose }: CallLobbyProps) {
  const call = useCall();
  const [isJoining, setIsJoining] = useState(false);

  useEffect(() => {
    if (!call) return;
    call.camera.enable().catch(() => {
      toast.error("Camera is not available. You can still join with audio.");
    });
  }, [call]);

  function cancel() {
    call?.camera.disable().catch(console.error);
    call?.microphone.disable().catch(console.error);
    onClose();
  }

  async function join() {
    if (!call) return;
    setIsJoining(true);
    try {
      await call.join();
      onClose();
    } catch {
      toast.error("Could not join the call. Please try again.");
      setIsJoining(false);
    }
  }

  return (
    <Dialog
      open
      onOpenChange={(open) => {
        if (!open) cancel();
      }}
    >
      <DialogContent className="max-h-[calc(100dvh-2rem)] overflow-y-auto sm:max-w-md">
        <DialogHeader>
          <DialogTitle>Join the call</DialogTitle>
          <DialogDescription>
            Check your camera and microphone before you join.
          </DialogDescription>
        </DialogHeader>
        <StreamTheme className="flex flex-col items-center gap-3">
          <div className="aspect-video w-full overflow-hidden rounded-xl bg-muted">
            <VideoPreview />
          </div>
          <div className="flex gap-2">
            <ToggleAudioPreviewButton />
            <ToggleVideoPreviewButton />
          </div>
        </StreamTheme>
        <DialogFooter>
          <Button variant="outline" className="h-11 sm:h-9" onClick={cancel}>
            Cancel
          </Button>
          <Button className="h-11 sm:h-9" disabled={isJoining} onClick={join}>
            {isJoining ? "Joining..." : "Join"}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
