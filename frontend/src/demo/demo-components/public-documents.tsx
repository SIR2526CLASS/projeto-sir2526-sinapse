import { useEffect, useState } from "react";
import * as docsApi from "@/lib/api/docs";
import { Button } from "@/components/ui/button";
import PreviewDialog from "./preview-dialog";

export default function PublicDocuments({
  currentUser,
}: {
  currentUser: any | null;
}) {
  const [docs, setDocs] = useState<any[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | undefined>(undefined);
  const [search, setSearch] = useState("");
  const [selectedTopic, setSelectedTopic] = useState<string | null>(null);
  const [message, setMessage] = useState<string | undefined>(undefined);
  const [previewOpen, setPreviewOpen] = useState(false);
  const [previewDoc, setPreviewDoc] = useState<any | null>(null);

  useEffect(() => {
    let mounted = true;
    async function load() {
      try {
        setLoading(true);
        setError(undefined);
        const data = await docsApi.listPublic();
        if (mounted) setDocs(data || []);
      } catch (err: any) {
        if (mounted)
          setError(err.message ?? "Falha ao carregar documentos públicos");
      } finally {
        if (mounted) setLoading(false);
      }
    }
    load();

    const onVisibilityChanged = (e: any) => {
      const detail = e?.detail;
      if (!detail) return;
      if (detail.public === false) {
        setDocs((prev) => prev.filter((d) => d.id !== detail.id));
      } else {
        load();
      }
    };

    window.addEventListener(
      "doc:visibilityChanged",
      onVisibilityChanged as EventListener
    );

    return () => {
      mounted = false;
      window.removeEventListener(
        "doc:visibilityChanged",
        onVisibilityChanged as EventListener
      );
    };
  }, []);

  const topics = Array.from(new Set(docs.map((d) => d.topic).filter(Boolean)));

  const filtered = docs.filter((d) => {
    if (selectedTopic && d.topic !== selectedTopic) return false;
    if (
      search &&
      !d.title.toLowerCase().includes(search.toLowerCase()) &&
      !(d.topic || "").toLowerCase().includes(search.toLowerCase())
    )
      return false;
    return true;
  });

  const handleCopy = async (doc: any) => {
    try {
      setMessage(undefined);
      const copy = await docsApi.copy(doc.id);
      try {
        window.dispatchEvent(new CustomEvent("doc:created", { detail: copy }));
      } catch (e) {}
      setMessage("Copiado para os teus documentos");
      setTimeout(() => setMessage(undefined), 3000);
    } catch (err: any) {
      setMessage(err.message ?? "Falha ao copiar documento");
      setTimeout(() => setMessage(undefined), 3000);
    }
  };

  const handlePreviewDocument = async (doc: any) => {
    try {
      const full = await docsApi.get(doc.id);
      setPreviewDoc(full);
      setPreviewOpen(true);
    } catch (err: any) {
      setMessage(err.message ?? "Falha ao carregar documento");
      setTimeout(() => setMessage(undefined), 3000);
    }
  };

  if (loading)
    return <div className="p-4">A carregar documentos públicos...</div>;
  if (error) return <div className="p-4 text-destructive">{error}</div>;

  return (
    <div className="h-full flex flex-col">
      <div className="px-4 py-3 border-b">
        <div className="flex items-center justify-between mb-3">
          <h1 className="text-2xl font-semibold">Documentos públicos</h1>
          {message && <div className="text-sm text-green-600">{message}</div>}
        </div>
        <div className="flex gap-2">
          <input
            type="text"
            placeholder="Procura por título ou tópico..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full px-3 py-2 rounded-md border border-input bg-background text-sm"
          />
        </div>
        <div className="flex gap-2 mt-3">
          {topics.map((t) => (
            <button
              key={t}
              onClick={() =>
                setSelectedTopic((prev) => (prev === t ? null : t))
              }
              className={`px-3 py-1 rounded-full text-xs ${
                selectedTopic === t
                  ? "bg-primary text-primary-foreground"
                  : "bg-muted text-muted-foreground"
              }`}
            >
              {t}
            </button>
          ))}
          {selectedTopic && (
            <button
              onClick={() => setSelectedTopic(null)}
              className="px-3 py-1 rounded-full text-xs bg-destructive/10 text-destructive"
            >
              Limpar
            </button>
          )}
        </div>
      </div>

      <div className="flex-1 overflow-auto p-4">
        {filtered.length === 0 ? (
          <div className="flex items-center justify-center h-full text-muted-foreground">
            Nenhum documento público encontrado
          </div>
        ) : (
          <div className="space-y-3">
            {filtered.map((d) => (
              <div
                key={d.id}
                className="flex items-center justify-between border p-3 rounded bg-card"
              >
                <div>
                  <div className="font-semibold">{d.title}</div>
                  <div className="text-sm text-muted-foreground">
                    {d.topic} • {d.format}
                  </div>
                </div>
                <div className="flex gap-2">
                  <Button
                    size="sm"
                    variant="outline"
                    onClick={() => handlePreviewDocument(d)}
                  >
                    Previsualizar
                  </Button>
                  <Button size="sm" onClick={() => handleCopy(d)}>
                    Copiar
                  </Button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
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
    </div>
  );
}
