import { useEffect, useState } from "react";
import * as docsApi from "@/lib/api/docs";
import { Button } from "@/components/ui/button";
import PreviewDialog from "./preview-dialog";
import CreateDocumentDialog from "./create-document-dialog";
import { toast } from "sonner";

export function DocList({ onEdit }: { onEdit: (doc: any) => void }) {
  const [docs, setDocs] = useState<any[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | undefined>(undefined);
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedTopics, setSelectedTopics] = useState<string[]>([]);
  const [previewOpen, setPreviewOpen] = useState(false);
  const [previewDoc, setPreviewDoc] = useState<any>(null);
  const [createDialogOpen, setCreateDialogOpen] = useState(false);
  const [togglingId, setTogglingId] = useState<string | null>(null);

  useEffect(() => {
    let mounted = true;
    const loadDocuments = async () => {
      try {
        setLoading(true);
        setError(undefined);
        const data = await docsApi.list();
        if (mounted) setDocs(data || []);
      } catch (err: any) {
        if (mounted) setError(err.message ?? "Falha ao carregar documentos");
      } finally {
        if (mounted) setLoading(false);
      }
    };
    loadDocuments();

    const onViewEntered = (e: any) => {
      loadDocuments();
    };

    const onDocCreated = (e: any) => {
      const detail = e?.detail;
      if (!detail) return;
      setDocs((prev) => [detail, ...prev]);
    };

    window.addEventListener(
      "view:entered:list",
      onViewEntered as EventListener
    );
    window.addEventListener("doc:created", onDocCreated as EventListener);

    return () => {
      mounted = false;
      window.removeEventListener(
        "view:entered:list",
        onViewEntered as EventListener
      );
      window.removeEventListener("doc:created", onDocCreated as EventListener);
    };
  }, []);

  const handleCreateDocument = () => {
    setCreateDialogOpen(true);
  };

  const handleEditDocument = async (doc: any) => {
    try {
      const fullDoc = await docsApi.get(doc.id);
      onEdit(fullDoc);
    } catch (err: any) {
      setError(err.message ?? "Falha ao carregar documento");
      toast.error(err.message ?? "Falha ao carregar documento", {
        id: "doc-load-error",
      });
    }
  };

  const handlePreviewDocument = async (doc: any) => {
    try {
      const fullDoc = await docsApi.get(doc.id);
      setPreviewDoc(fullDoc);
      setPreviewOpen(true);
    } catch (err: any) {
      setError(err.message ?? "Falha ao carregar documento");
      toast.error(err.message ?? "Falha ao carregar documento", {
        id: "doc-load-error",
      });
    }
  };

  const togglePublic = async (doc: any) => {
    try {
      setTogglingId(doc.id);
      const full = await docsApi.get(doc.id);
      const payload: any = {
        title: full.title,
        kind: full.kind,
        format: full.format,
        content: full.content,
        topic: full.topic,
        text: full.text,
        public: !full.public,
      };
      const updated = await docsApi.update(doc.id, payload);
      setDocs((prev) =>
        prev.map((d) =>
          d.id === doc.id
            ? {
                ...d,
                public:
                  typeof updated.public === "boolean"
                    ? updated.public
                    : !d.public,
              }
            : d
        )
      );
      try {
        const detail = {
          id: doc.id,
          public:
            typeof updated.public === "boolean" ? updated.public : !doc.public,
        };
        window.dispatchEvent(
          new CustomEvent("doc:visibilityChanged", { detail })
        );
      } catch (e) {}
    } catch (err: any) {
      console.error(err);
      setError(err.message ?? "Falha ao atualizar visibilidade do documento");
      alert(err.message ?? "Falha ao atualizar visibilidade do documento");
    } finally {
      setTogglingId(null);
    }
  };

  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    const now = new Date();
    const diffTime = Math.abs(now.getTime() - date.getTime());
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));

    if (diffDays === 0) {
      return date.toLocaleTimeString("en-US", {
        hour: "2-digit",
        minute: "2-digit",
      });
    } else if (diffDays === 1) {
      return "Yesterday";
    } else if (diffDays < 7) {
      return `${diffDays} days ago`;
    } else {
      return date.toLocaleDateString("en-US");
    }
  };

  if (loading) return <div className="p-4">A carregar documentos...</div>;
  if (error) return <div className="p-4 text-destructive">{error}</div>;

  // Get unique topics from all documents
  const allTopics = Array.from(
    new Set(docs.map((doc) => doc.topic).filter(Boolean))
  );

  const filteredDocs = docs.filter((doc) => {
    const matchesSearch = doc.title
      .toLowerCase()
      .includes(searchQuery.toLowerCase());
    const matchesTopic =
      selectedTopics.length === 0 || selectedTopics.includes(doc.topic);
    return matchesSearch && matchesTopic;
  });

  const toggleTopic = (topic: string) => {
    setSelectedTopics((prev) =>
      prev.includes(topic) ? prev.filter((t) => t !== topic) : [...prev, topic]
    );
  };

  const truncate = (value: string, max: number) => {
    if (!value) return "";
    return value.length > max ? value.slice(0, max).trim() + "…" : value;
  };

  return (
    <>
      <div className="h-full flex flex-col">
        {/* Header */}
        <div className="px-4 py-3 border-b">
          <div className="flex items-center justify-between mb-3">
            <div className="flex items-center gap-3">
              <h1 className="text-2xl font-semibold">Os meus Documentos</h1>
              <span className="text-sm text-muted-foreground bg-muted/50 px-2 py-1 rounded">
                {filteredDocs.length} / {docs.length}
              </span>
            </div>
            <Button onClick={handleCreateDocument} size="sm">
              + Criar
            </Button>
          </div>
          <input
            type="text"
            placeholder="Procurar documentos..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full px-3 py-2 rounded-md border border-input bg-background text-sm focus:outline-none focus:ring-2 focus:ring-ring"
          />

          {/* Topic Filters */}
          {allTopics.length > 0 && (
            <div className="flex flex-wrap gap-2 mt-3">
              {allTopics.map((topic) => (
                <button
                  key={topic}
                  onClick={() => toggleTopic(topic)}
                  className={`px-3 py-1 rounded-full text-xs font-medium transition-colors ${
                    selectedTopics.includes(topic)
                      ? "bg-primary text-primary-foreground"
                      : "bg-muted text-muted-foreground hover:bg-muted/80"
                  }`}
                >
                  {topic}
                </button>
              ))}
              {selectedTopics.length > 0 && (
                <button
                  onClick={() => setSelectedTopics([])}
                  className="px-3 py-1 rounded-full text-xs font-medium bg-destructive/10 text-destructive hover:bg-destructive/20"
                >
                  Clear filters
                </button>
              )}
            </div>
          )}
        </div>

        {/* Document List */}
        <div className="flex-1 overflow-auto p-4">
          {filteredDocs.length === 0 ? (
            <div className="flex items-center justify-center h-full text-muted-foreground">
              <div className="text-center">
                <p className="text-lg mb-4">
                  {docs.length === 0
                    ? "Sem documentos"
                    : "Nenhum documento corresponde à tua pesquisa"}
                </p>
                {docs.length === 0 && (
                  <Button onClick={handleCreateDocument} variant="outline">
                    Cria o teu primeiro documento
                  </Button>
                )}
              </div>
            </div>
          ) : (
            <div className="space-y-3">
              {filteredDocs.map((d) => (
                <div
                  key={d.id}
                  className="group relative flex items-start justify-between gap-4 rounded-lg border border-border/50 bg-card p-4 hover:bg-accent/50 hover:border-border transition-colors"
                >
                  <div className="flex-1 min-w-0 text-left">
                    <div className="flex items-start justify-between gap-2 mb-1">
                      <h3 className="text-base font-semibold text-foreground truncate">
                        {d.title}
                      </h3>
                      {d.topic && (
                        <div className="flex-shrink-0 px-2.5 py-1 rounded-full bg-primary/10 text-primary text-xs font-medium whitespace-nowrap">
                          {d.topic}
                        </div>
                      )}
                      <div className="ml-2 text-xs text-muted-foreground">
                        {d.public ? "Public" : "Private"}
                      </div>
                    </div>
                    {d.text && (
                      <p className="text-left text-sm text-muted-foreground mb-2">
                        {truncate(d.text, 160)}
                      </p>
                    )}
                    <div className="flex items-center gap-2 text-xs text-muted-foreground">
                      <span className="inline-block px-2 py-0.5 rounded bg-muted/50">
                        {d.format}
                      </span>
                      <span>•</span>
                      <span>{formatDate(d.updatedAt)}</span>
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    <Button
                      size="sm"
                      variant="outline"
                      onClick={() => handlePreviewDocument(d)}
                      className="flex-shrink-0"
                    >
                      Previsualizar
                    </Button>
                    <Button
                      size="sm"
                      variant="outline"
                      onClick={() => handleEditDocument(d)}
                      className="flex-shrink-0"
                    >
                      Editar
                    </Button>
                    <Button
                      size="sm"
                      variant="outline"
                      onClick={() => togglePublic(d)}
                      className="flex-shrink-0"
                      disabled={togglingId === d.id}
                    >
                      {togglingId === d.id
                        ? "A atualizar..."
                        : d.public
                        ? "Tornar público"
                        : "Tornar privado"}
                    </Button>
                    <Button
                      size="sm"
                      variant="destructive"
                      onClick={async () => {
                        try {
                          await docsApi.remove(d.id);
                          setDocs((prev) =>
                            prev.filter((doc) => doc.id !== d.id)
                          );
                          toast.success("Documento apagado", {
                            description: d.title,
                            id: `doc-deleted-${d.id}`,
                          });
                        } catch (err: any) {
                          setError(err.message ?? "Falha ao criar documento");
                          toast.error(
                            err.message ?? "Falha ao criar documento",
                            { id: "doc-delete-error" }
                          );
                        }
                      }}
                      className="flex-shrink-0"
                    >
                      Apagar
                    </Button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Preview Dialog */}
      {previewDoc && (
        <PreviewDialog
          isOpen={previewOpen}
          onClose={() => {
            setPreviewOpen(false);
            setPreviewDoc(null);
          }}
          document={previewDoc}
        />
      )}

      {/* Create Document Dialog */}
      <CreateDocumentDialog
        isOpen={createDialogOpen}
        onClose={() => setCreateDialogOpen(false)}
        onCreated={(newDoc) => setDocs((prev) => [newDoc, ...prev])}
      />
    </>
  );
}
