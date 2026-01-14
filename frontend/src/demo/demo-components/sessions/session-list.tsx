import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import type { SessionListItem, SubscriptionsMap } from "./types";
import SessionCard from "./session-card";

export default function SessionsList(props: {
  loading: boolean;
  sessions: SessionListItem[];
  subs: SubscriptionsMap;
  me: string;
  onSubscribe: (sessionId: string) => void;
  onUnsubscribe: (sessionId: string) => void;
  emptyTitle: string;
  emptyDescription: string;
  onCreate: () => void;
  hideCreateCta?: boolean;
  onManage: (session: SessionListItem) => void;
  onEdit?: (session: SessionListItem) => void;
}) {
  const {
    loading,
    sessions,
    subs,
    me,
    onSubscribe,
    onUnsubscribe,
    emptyTitle,
    emptyDescription,
    onCreate,
    hideCreateCta,
    onManage,
    onEdit,
  } = props;

  if (loading) {
    return (
      <div className="grid gap-3">
        {Array.from({ length: 4 }).map((_, i) => (
          <Card key={i}>
            <CardHeader className="pb-3">
              <Skeleton className="h-5 w-64" />
              <div className="mt-2 flex gap-2">
                <Skeleton className="h-5 w-20" />
                <Skeleton className="h-5 w-36" />
              </div>
            </CardHeader>
            <CardContent className="flex items-center justify-between">
              <Skeleton className="h-4 w-40" />
              <Skeleton className="h-9 w-28" />
            </CardContent>
          </Card>
        ))}
      </div>
    );
  }

  if (!sessions.length) {
    return (
      <Card>
        <CardHeader>
          <CardTitle>{emptyTitle}</CardTitle>
        </CardHeader>
        <CardContent className="flex flex-col gap-3">
          <p className="text-sm text-muted-foreground">{emptyDescription}</p>
          {!hideCreateCta && (
            <div>
              <Button onClick={onCreate}>Create session</Button>
            </div>
          )}
        </CardContent>
      </Card>
    );
  }

  return (
    <div className="grid gap-3">
      {sessions.map((s) => (
        <SessionCard
          key={s.id}
          session={s}
          isHost={Boolean(me) && s.hostUserId === me}
          isSubscribed={!!subs[s.id]}
          onSubscribe={() => onSubscribe(s.id)}
          onUnsubscribe={() => onUnsubscribe(s.id)}
          onManage={() => onManage(s)}
          onEdit={onEdit ? () => onEdit(s) : undefined}
        />
      ))}
    </div>
  );
}
