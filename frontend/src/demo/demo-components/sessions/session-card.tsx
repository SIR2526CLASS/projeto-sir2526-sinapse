import type { SessionListItem, SessionStatus } from "./types";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";

export type SessionCardProps = {
  session: SessionListItem;
  isHost: boolean;
  isSubscribed: boolean;

  onSubscribe: () => void;
  onUnsubscribe: () => void;
  onManage: () => void;
  onEdit?: () => void;
};

function statusBadgeVariant(status: SessionStatus) {
  switch (status) {
    case "live":
      return "destructive";
    case "scheduled":
      return "secondary";
    case "ended":
      return "outline";
    case "cancelled":
      return "outline";
    default:
      return "secondary";
  }
}

function statusLabel(status: SessionStatus) {
  switch (status) {
    case "scheduled":
      return "Scheduled";
    case "live":
      return "Live";
    case "ended":
      return "Ended";
    case "cancelled":
      return "Cancelled";
    default:
      return status;
  }
}

function formatStartsAt(startsAt: string | null) {
  if (!startsAt) return "Não foi definida a hora";
  const d = new Date(startsAt);
  if (Number.isNaN(d.getTime())) return "Data inválida";
  return d.toLocaleString(undefined, {
    weekday: "short",
    month: "short",
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
  });
}

export default function SessionCard(props: {
  session: SessionListItem;
  isHost: boolean;
  isSubscribed: boolean;
  onSubscribe: () => void;
  onUnsubscribe: () => void;
  onManage: () => void;
  onEdit?: () => void;
}) {
  const {
    session,
    isHost,
    isSubscribed,
    onSubscribe,
    onUnsubscribe,
    onManage,
    onEdit,
  } = props;

  return (
    <Card>
      <CardHeader className="pb-3">
        <div className="flex items-start justify-between gap-3">
          <div className="min-w-0">
            <CardTitle className="truncate">{session.title}</CardTitle>
            <div className="mt-2 flex flex-wrap items-center gap-2">
              <Badge variant={statusBadgeVariant(session.status)}>
                {statusLabel(session.status)}
              </Badge>
              <span className="text-sm text-muted-foreground">
                {formatStartsAt(session.startsAt)}
              </span>
              {typeof session.subscriberCount === "number" && (
                <span className="text-sm text-muted-foreground">
                  • {session.subscriberCount} subscrito
                </span>
              )}
            </div>
          </div>

          <div className="flex shrink-0 items-center gap-2">
            {session.status === "live" ? (
              isHost ? (
                <Button variant="default" onClick={onEdit}>
                  Abrir
                </Button>
              ) : (
                <Button variant="secondary" onClick={onEdit}>
                  Consultar sessão
                </Button>
              )
            ) : isHost ? (
              <Button variant="outline" onClick={onManage}>
                Gerir
              </Button>
            ) : isSubscribed ? (
              <Button variant="secondary" onClick={onUnsubscribe}>
                Cancelar subscrição
              </Button>
            ) : (
              <Button onClick={onSubscribe}>Subscribe</Button>
            )}
          </div>
        </div>
      </CardHeader>

      <CardContent className="pt-0">
        {/* <div className="text-sm text-muted-foreground">
          <span className="underline underline-offset-4 cursor-pointer">
            Open details
          </span>
        </div> */}
      </CardContent>
    </Card>
  );
}
