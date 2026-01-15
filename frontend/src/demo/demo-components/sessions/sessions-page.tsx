import * as React from "react";
import { Button } from "@/components/ui/button";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { CreateSessionDialog } from "@/demo/demo-components/sessions/create-session-dialog";

import * as sessionApi from "@/lib/api/session";
import SessionsList from "./session-list";
import { ManageSessionDialog } from "./manage-session-dialog";
import { useState } from "react";
import type { SessionListItem, SubscriptionsMap } from "./types";

function sortUpcoming(a: SessionListItem, b: SessionListItem) {
  // Upcoming: earliest startsAt first; null startsAt goes last; fallback createdAt desc
  const aT = a.startsAt
    ? new Date(a.startsAt).getTime()
    : Number.POSITIVE_INFINITY;
  const bT = b.startsAt
    ? new Date(b.startsAt).getTime()
    : Number.POSITIVE_INFINITY;
  if (aT !== bT) return aT - bT;
  return new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime();
}

type Props = {
  meId: string;
  onEdit?: (document: {
    id: string;
    title: string;
    kind: "richtext" | "diagram";
    format: string;
    content: any;
    text?: string;
    sessionId?: string;
    isOwner?: boolean;
  }) => void;
};

export default function SessionsPage({ meId, onEdit }: Props) {
  const me = meId;

  const [activeTab, setActiveTab] = React.useState<
    "upcoming" | "live" | "subscribed" | "mine"
  >("upcoming");

  const [query, setQuery] = React.useState("");
  const [loading, setLoading] = React.useState(true);
  const [error, setError] = React.useState<string | null>(null);

  const [sessions, setSessions] = React.useState<SessionListItem[]>([]);
  const [subs, setSubs] = React.useState<SubscriptionsMap>({});

  // Session dialog
  const [sessionLoading, setSessionLoading] = useState(false);
  const [sessionError, setSessionError] = useState<string | undefined>(
    undefined
  );
  const [open, setOpen] = useState(false);

  const [selectedSession, setSelectedSession] =
    React.useState<SessionListItem | null>(null);

  const [startOpen, setStartOpen] = React.useState(false);

  async function handleSessionCreate({
    title,
    startsAt,
  }: {
    title?: string;
    startsAt?: string;
  }) {
    try {
      setSessionLoading(true);
      setSessionError(undefined);

      const result = await sessionApi.create({ title, startsAt });
      console.log(result);
      loadSessions();
    } catch (error: any) {
      setSessionError(error.message ?? "Falha ao criar sessão");
    } finally {
      setSessionLoading(false);
    }
  }

  function handleManage(session: SessionListItem) {
    setSelectedSession(session);
    setStartOpen(true);
  }

  async function handleEditSession(session: SessionListItem) {
    if (onEdit) {
      try {
        setLoading(true);
        setError(null);

        console.log(`A carregar documento para a sessão ${session.id}`);

        // Fetch or create the session document
        const doc = await sessionApi.getDocument(session.id);

        console.log(`Documento carregado:`, {
          id: doc.id,
          title: doc.title,
          sessionId: doc.sessionId,
          isOwner: doc.isOwner,
        });

        if (!doc.id) {
          throw new Error("ID do documento em falta");
        }

        onEdit({
          id: doc.id,
          title: doc.title,
          kind: doc.kind,
          format: doc.format,
          content: doc.content,
          text: doc.text,
          sessionId: session.id,
          isOwner: session.hostUserId === me,
        });
      } catch (error: any) {
        console.error(`Falha ao carregar documento:`, error);
        setError(error?.message || "Falha ao carregar o documento da sessão");
      } finally {
        setLoading(false);
      }
    }
  }

  async function loadSessions() {
    try {
      setError(null);
      setLoading(true);

      const sessions = await sessionApi.list(); // returns SessionListItem[]
      setSessions(sessions);
    } catch (error: any) {
      setError(error?.message || "Falha ao carregar sessões");
    } finally {
      setLoading(false);
    }
  }

  React.useEffect(() => {
    void loadSessions();
    // TODO: load subscriptions
  }, []);

  function matchesQuery(s: SessionListItem) {
    const q = query.trim().toLowerCase();
    if (!q) return true;
    return (s.title || "").toLowerCase().includes(q);
  }

  const filtered = React.useMemo(() => {
    const base = sessions.filter(matchesQuery);

    const upcoming = base
      .filter((s) => s.status === "scheduled")
      .slice()
      .sort(sortUpcoming);

    const live = base.filter((s) => s.status === "live");

    const mine = base
      .filter((s) => me && s.hostUserId === me)
      .slice()
      .sort(sortUpcoming);

    const subscribed = base
      .filter((s) => subs[s.id])
      .slice()
      .sort(sortUpcoming);

    return { upcoming, live, mine, subscribed };
  }, [sessions, subs, query, me]);

  async function subscribe(sessionId: string) {
    setSubs((m) => ({ ...m, [sessionId]: true }));
    try {
      await sessionApi.subscribe(sessionId);
      await loadSessions();
    } catch (error) {
      setSubs((m) => ({ ...m, [sessionId]: false }));
    }
  }

  async function unsubscribe(sessionId: string) {
    setSubs((m) => ({ ...m, [sessionId]: false }));
    try {
      await sessionApi.unsubscribe(sessionId);
      await loadSessions();
    } catch (error) {
      setSubs((m) => ({ ...m, [sessionId]: true }));
    }
  }

  return (
    <div className="mx-auto w-full max-w-5xl p-6">
      {/* Header */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-semibold">Sessões de mentoria</h1>
          <p className="text-sm text-muted-foreground">
            Cria, subscreve e participa em sessões em direto.
          </p>
        </div>

        <div className="flex gap-2">
          <Button
            variant="outline"
            onClick={() => void loadSessions()}
            disabled={loading}
          >
            Atualizar
          </Button>
          <Button onClick={() => setOpen(true)}>Criar sessão</Button>
        </div>
      </div>

      {/* Search */}
      <div className="mt-6">
        <Input
          placeholder="Procura sessões pelo título…"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
        />
      </div>

      {/* Tabs */}
      <Tabs
        value={activeTab}
        onValueChange={(v) => setActiveTab(v as any)}
        className="mt-6"
      >
        <TabsList>
          <TabsTrigger value="upcoming">Próximas</TabsTrigger>
          <TabsTrigger value="live">Em direto</TabsTrigger>
          <TabsTrigger value="subscribed">Subscritas</TabsTrigger>
          <TabsTrigger value="mine">Minhas</TabsTrigger>
        </TabsList>

        <div className="mt-4">
          {error && (
            <Card className="mb-4">
              <CardContent className="py-4 text-sm text-red-600">
                {error}
              </CardContent>
            </Card>
          )}

          <TabsContent value="upcoming">
            <SessionsList
              loading={loading}
              sessions={filtered.upcoming}
              subs={subs}
              me={me}
              onSubscribe={subscribe}
              onUnsubscribe={unsubscribe}
              emptyTitle="Sem sessões próximas"
              emptyDescription="Cria uma para começar."
              onCreate={() => setOpen(true)}
              onManage={handleManage}
              onEdit={handleEditSession}
            />
          </TabsContent>

          <TabsContent value="live">
            <SessionsList
              loading={loading}
              sessions={filtered.live}
              subs={subs}
              me={me}
              onSubscribe={subscribe}
              onUnsubscribe={unsubscribe}
              emptyTitle="Sem sessões em direto neste momento"
              emptyDescription="Volta mais tarde ou cria uma sessão."
              onCreate={() => setOpen(true)}
              onManage={handleManage}
              onEdit={handleEditSession}
            />
          </TabsContent>

          <TabsContent value="subscribed">
            <SessionsList
              loading={loading}
              sessions={filtered.subscribed}
              subs={subs}
              me={me}
              onSubscribe={subscribe}
              onUnsubscribe={unsubscribe}
              emptyTitle="Ainda não subscreveste nenhuma sessão"
              emptyDescription="Explora as próximas sessões e subscreve uma."
              onCreate={() => setOpen(true)}
              hideCreateCta
              onManage={handleManage}
              onEdit={handleEditSession}
            />
          </TabsContent>

          <TabsContent value="mine">
            <SessionsList
              loading={loading}
              sessions={filtered.mine}
              subs={subs}
              me={me}
              onSubscribe={subscribe}
              onUnsubscribe={unsubscribe}
              emptyTitle="Ainda não criaste nenhuma sessão"
              emptyDescription="Cria a tua primeira sessão e partilha-a."
              onCreate={() => setOpen(true)}
              onManage={handleManage}
              onEdit={handleEditSession}
            />
          </TabsContent>
        </div>
      </Tabs>
      <CreateSessionDialog
        open={open}
        onOpenChange={setOpen}
        onCreate={handleSessionCreate}
        loading={sessionLoading}
        error={sessionError}
      />
      <ManageSessionDialog
        open={startOpen}
        onOpenChange={setStartOpen}
        sessionId={selectedSession?.id ?? ""}
        title={selectedSession?.title}
        status={selectedSession?.status}
        onStarted={loadSessions}
      />
    </div>
  );
}
