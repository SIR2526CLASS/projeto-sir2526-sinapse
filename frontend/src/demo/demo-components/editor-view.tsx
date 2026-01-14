import { useState, useRef, useEffect } from "react";
import { SimpleEditor } from "@/components/tiptap-templates/simple/simple-editor";
import { Button } from "@/components/ui/button";
import type { Editor } from "@tiptap/react";
import * as docsApi from "@/lib/api/docs";
import ExcalidrawWrapper from "@/components/editor/excalidraw";

type EditingDocument = {
  id: string;
  title: string;
  kind: "richtext" | "diagram";
  format: string;
  content: any;
  text?: string;
};

type Props = {
  document: EditingDocument;
  onClose: () => void;
  onSaved?: () => void;
};

export default function EditorView({
  document,
  onClose,
  onSaved,
}: Props) {
  const [editor, setEditor] = useState<Editor | null>(null);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | undefined>(undefined);
  const diagramContentRef = useRef<any>(document.content);
  const excalidrawApiRef = useRef<any>(null);
  const tiptapScrollRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (document.kind !== "richtext") return;
    const el = tiptapScrollRef.current;
    if (!el) return;
    const center = (el.scrollWidth - el.clientWidth) / 2; // Center horizontally
    if (center > 0) {
      el.scrollLeft = center;
    }
  }, [document.kind, document.id]);

  const handleSave = async () => {
    try {
      setSaving(true);
      setError(undefined);

      const content = document.kind === "diagram"
        ? (excalidrawApiRef.current?.getContent() || diagramContentRef.current)
        : editor?.getJSON();

      if (!content) {
        setError("No content to save");
        return;
      }

      await docsApi.update(document.id, {
        title: document.title,
        kind: document.kind,
        format: document.format,
        content,
      });
      onSaved?.();
    } catch (err: any) {
      setError(err.message ?? "Failed to save document");
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="flex h-full w-full flex-col -m-4">
      <div className="px-6 py-4 border-b flex items-center justify-between bg-background">
        <div>
          <h1 className="text-2xl font-semibold">{document.title}</h1>
          <p className="text-sm text-muted-foreground">{document.format}</p>
        </div>
        <div className="flex items-center gap-2">
          {error && <span className="text-sm text-destructive">{error}</span>}
          <Button
            variant="outline"
            onClick={onClose}
            disabled={saving}
          >
            Close
          </Button>
          <Button
            onClick={handleSave}
            disabled={saving}
          >
            {saving ? "Saving..." : "Save"}
          </Button>
        </div>
      </div>

      <div className="flex-1 overflow-hidden flex flex-col">
        {document.kind === "diagram" ? (
          <>
            {document.text && (
              <div className="px-6 py-2 text-sm text-muted-foreground border-b flex-shrink-0">
                {document.text}
              </div>
            )}
            <div className="flex-1 min-h-0">
              <ExcalidrawWrapper
                initialData={document.content}
                onReady={(api) => { excalidrawApiRef.current = api; }}
              />
            </div>
          </>
        ) : (
          <div ref={tiptapScrollRef} className="overflow-auto p-6 h-full">
            <div className="max-w-4xl mx-auto">
              {document.text && (
                <div className="mb-4 text-sm text-muted-foreground">
                  {document.text}
                </div>
              )}
              <SimpleEditor content={document.content} onReady={setEditor} />
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
