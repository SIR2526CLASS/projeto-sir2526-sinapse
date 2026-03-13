import * as React from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";

import * as sessionApi from "@/lib/api/session";

type Props = {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  sessionId: string;
  title?: string;
  initialJoinLink?: string;
  status?: "scheduled" | "live" | "ended" | "cancelled";
  onStarted?: () => Promise<void> | void;
};

export function ManageSessionDialog({
  open,
  onOpenChange,
  sessionId,
  title,
  initialJoinLink,
  status,
  onStarted,
}: Props) {
  const [joinLink, setJoinLink] = React.useState(initialJoinLink ?? "");
  const [loading, setLoading] = React.useState(false);
  const [error, setError] = React.useState<string | null>(null);

  React.useEffect(() => {
    if (open) {
      setJoinLink(initialJoinLink ?? "");
      setError(null);
      setLoading(false);
    }
  }, [open, initialJoinLink]);

  const canStart =
    joinLink.trim().length > 0 && status !== "ended" && status !== "cancelled";

  async function handleStart() {
    try {
      setLoading(true);
      setError(null);

      await sessionApi.updateJoinLink(sessionId, joinLink.trim());

      await sessionApi.start(sessionId);

      if (onStarted) await onStarted();

      onOpenChange(false);
    } catch (e: any) {
      setError(e?.message || "Não foi possível dar início à sessão");
    } finally {
      setLoading(false);
    }
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="w-[95vw] max-w-lg">
        <DialogHeader>
          <DialogTitle>Começar a sessão</DialogTitle>
          <DialogDescription>
            Cola a ligação de participação e depois inicia a sessão. Esta será
            usada para que os subscritores possam participar.
          </DialogDescription>
        </DialogHeader>

        <div className="grid gap-4">
          {title && (
            <div className="text-sm text-muted-foreground">
              Sessão:{" "}
              <span className="font-medium text-foreground">{title}</span>
              {status && (
                <>
                  {" "}
                  • <span className="capitalize">{status}</span>
                </>
              )}
            </div>
          )}

          <div className="grid gap-2">
            <Label htmlFor="joinLink">Ligação de participação</Label>
            <Input
              id="joinLink"
              placeholder="https://meet.google.com/..."
              value={joinLink}
              onChange={(e) => setJoinLink(e.target.value)}
              disabled={loading}
            />
          </div>

          {error && <div className="text-sm text-red-600">{error}</div>}
        </div>

        <DialogFooter className="gap-2">
          <Button
            type="button"
            variant="secondary"
            onClick={() => onOpenChange(false)}
            disabled={loading}
          >
            Cancelar
          </Button>

          <Button
            type="button"
            onClick={handleStart}
            disabled={!canStart || loading}
          >
            {loading ? "A começar…" : "Começar sessão"}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
