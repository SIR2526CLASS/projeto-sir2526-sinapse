import { useEffect } from "react";
import { toast } from "sonner";
import { getSocket } from "@/lib/socket";

type SessionStartedPayload = {
  sessionId: string;
  title?: string;
  joinLink: string;
  startedAt: string;
};

type Props = {
  enabled: boolean;
};

export default function SessionLiveNotifier({ enabled }: Props) {
  useEffect(() => {
    if (!enabled) return;
    const socket = getSocket();
    if (!socket) return;
    console.log("Toast loaded");
    function onSessionStarted(payload: SessionStartedPayload) {
      toast(payload.title ?? "Sessão em curso", {
        description: "Uma sesão à qual subscreveste acabou de começar.",
        action: {
          label: "Entrar",
          onClick: () => {
            window.open(payload.joinLink, "_blank", "noopener,noreferrer");
          },
        },
        id: `session-started-${payload.sessionId}`,
      });
      console.log("session started", payload);
    }

    socket.on("session:started", onSessionStarted);

    return () => {
      socket.off("session:started", onSessionStarted);
    };
  }, [enabled]);

  return null;
}
