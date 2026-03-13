import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { toast } from "sonner";
import * as docsApi from "@/lib/api/docs";

const TOPICS = [
  "Análise Matemática",
  "Álgebra Linear",
  "Engenharia de Software",
  "Estruturas de Dados",
  "Algoritmos",
  "Sistemas de Bases de Dados",
  "Inteligência Artificial",
];

const FORMATS = [
  { value: "tiptap", label: "Texto formatado" },
  { value: "excalidraw", label: "Diagrama" },
];

type Props = {
  isOpen: boolean;
  onClose: () => void;
  onCreated: (doc: any) => void;
  lockedFormat?: "tiptap" | "excalidraw";
};

export default function CreateDocumentDialog({
  isOpen,
  onClose,
  onCreated,
  lockedFormat,
}: Props) {
  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [format, setFormat] = useState<"tiptap" | "excalidraw" | "">(
    lockedFormat || ""
  );
  const [topic, setTopic] = useState("");
  const [isPublic, setIsPublic] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | undefined>(undefined);

  // Sync format with current page
  useEffect(() => {
    if (isOpen && lockedFormat) {
      setFormat(lockedFormat);
    }
  }, [isOpen, lockedFormat]);

  const handleCreate = async () => {
    if (!name.trim() || !format || !topic) {
      setError("Por favor preenche todos os campos");
      return;
    }

    try {
      setLoading(true);
      setError(undefined);

      // Create document window will use the current's page format as default
      if (lockedFormat) {
        onCreated({
          title: name.trim(),
          kind: format === "excalidraw" ? "diagram" : "richtext",
          format,
          topic: topic.trim(),
          text: description.trim() || undefined,
        });
        toast.success("Documento criado", {
          description: name.trim(),
          id: `doc-created-${name.trim().replace(/\s+/g, "-")}`,
        });
        setName("");
        setDescription("");
        setFormat(lockedFormat || "");
        setTopic("");
        onClose();
        return;
      }

      // Create document on the document page with no locked format
      const result = await docsApi.create({
        title: name.trim(),
        kind: format === "excalidraw" ? "diagram" : "richtext",
        format,
        content: {},
        topic: topic.trim(),
        text: description.trim() || undefined,
        public: isPublic,
      });

      onCreated(result);
      toast.success("Documento criado", {
        description: result?.title || name.trim(),
        id: `doc-created-${result?.id ?? name.trim().replace(/\s+/g, "-")}`,
      });
      setName("");
      setDescription("");
      setFormat(lockedFormat || "");
      setTopic("");
      onClose();
    } catch (err: any) {
      setError(err.message ?? "Falha ao criar documento");
      toast.error(err.message ?? "Falha ao criar documento", {
        id: "doc-create-error",
      });
    } finally {
      setLoading(false);
    }
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-4">
      <div className="bg-background rounded-lg shadow-lg w-full max-w-md">
        {/* Header */}
        <div className="flex items-center justify-between p-4 border-b">
          <h2 className="text-lg font-semibold">Criar Documento</h2>
          <button
            onClick={onClose}
            className="text-muted-foreground hover:text-foreground text-2xl leading-none"
          >
            ×
          </button>
        </div>

        {/* Content */}
        <div className="p-6 space-y-4">
          {/* Name */}
          <div className="space-y-2">
            <label className="text-sm font-medium">
              Nome <span className="text-destructive">*</span>
            </label>
            <input
              type="text"
              placeholder="Document name"
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="w-full px-3 py-2 rounded-md border border-input bg-background text-sm focus:outline-none focus:ring-2 focus:ring-ring"
            />
          </div>

          {/* Description */}
          <div className="space-y-2">
            <label className="text-sm font-medium">Descrição</label>
            <textarea
              placeholder="Document description"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              rows={3}
              className="w-full px-3 py-2 rounded-md border border-input bg-background text-sm focus:outline-none focus:ring-2 focus:ring-ring resize-none"
            />
          </div>

          {/* Format */}
          <div className="space-y-2">
            <label className="text-sm font-medium">
              Format <span className="text-destructive">*</span>
            </label>
            <select
              value={format}
              onChange={(e) =>
                setFormat(e.target.value as "tiptap" | "excalidraw" | "")
              }
              disabled={!!lockedFormat}
              className="w-full px-3 py-2 rounded-md border border-input bg-background text-sm focus:outline-none focus:ring-2 focus:ring-ring"
            >
              <option value="">Seleciona o formato</option>
              {FORMATS.map((fmt) => (
                <option key={fmt.value} value={fmt.value}>
                  {fmt.label}
                </option>
              ))}
            </select>
          </div>

          {/* Topic */}
          <div className="space-y-2">
            <label className="text-sm font-medium">
              Tópico <span className="text-destructive">*</span>
            </label>
            <select
              value={topic}
              onChange={(e) => setTopic(e.target.value)}
              className="w-full px-3 py-2 rounded-md border border-input bg-background text-sm focus:outline-none focus:ring-2 focus:ring-ring"
            >
              <option value="">Seleciona o tópico</option>
              {TOPICS.map((t) => (
                <option key={t} value={t}>
                  {t}
                </option>
              ))}
            </select>
          </div>

          <div className="space-y-2">
            <label className="flex items-center gap-2 text-sm">
              <input
                type="checkbox"
                checked={isPublic}
                onChange={(e) => setIsPublic(e.target.checked)}
              />
              <span>Público</span>
            </label>
          </div>

          {/* Error */}
          {error && (
            <div className="text-sm text-destructive bg-destructive/10 p-2 rounded">
              {error}
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="flex items-center justify-end gap-2 p-4 border-t">
          <Button variant="outline" onClick={onClose} disabled={loading}>
            Cancelar
          </Button>
          <Button onClick={handleCreate} disabled={loading}>
            {loading ? "A criar..." : "Criar"}
          </Button>
        </div>
      </div>
    </div>
  );
}
