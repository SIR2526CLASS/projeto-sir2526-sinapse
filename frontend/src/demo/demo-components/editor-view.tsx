import { useState, useRef, useEffect } from "react";
import { SimpleEditor } from "@/components/tiptap-templates/simple/simple-editor";
import { Button } from "@/components/ui/button";
import type { Editor } from "@tiptap/react";
import * as docsApi from "@/lib/api/docs";
import * as sessionApi from "@/lib/api/session";
import ExcalidrawWrapper from "@/components/editor/excalidraw";
import { getSocket } from "@/lib/socket";
import { toast } from "sonner";

type EditingDocument = {
  id: string;
  title: string;
  kind: "richtext" | "diagram";
  format: string;
  content: any;
  text?: string;
  sessionId?: string;
};

type Props = {
  document: EditingDocument;
  onClose: () => void;
  onSaved?: () => void;
  isOwner?: boolean;
};

export default function EditorView({
  document,
  onClose,
  onSaved,
  isOwner = true,
}: Props) {
  // Ensure valid TipTap content structure
  const getValidContent = () => {
    if (
      !document.content ||
      (Array.isArray(document.content) && document.content.length === 0)
    ) {
      return {
        type: "doc",
        content: [
          {
            type: "heading",
            attrs: { level: 1 },
            content: [{ type: "text", text: document.title || "Untitled" }],
          },
          {
            type: "paragraph",
            content: [],
          },
        ],
      };
    }
    return document.content;
  };

  const [editor, setEditor] = useState<Editor | null>(null);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | undefined>(undefined);
  const diagramContentRef = useRef<any>(document.content);
  const excalidrawApiRef = useRef<any>(null);
  const tiptapScrollRef = useRef<HTMLDivElement | null>(null);
  const [connectedUsers, setConnectedUsers] = useState<number>(0);
  const autoSaveTimerRef = useRef<number | null>(null);
  const lastSavedContentRef = useRef<string>("");
  const [autoSaving, setAutoSaving] = useState(false);
  const [endingSession, setEndingSession] = useState(false);

  useEffect(() => {
    if (document.kind !== "richtext") return;
    const el = tiptapScrollRef.current;
    if (!el) return;
    const center = (el.scrollWidth - el.clientWidth) / 2;
    if (center > 0) {
      el.scrollLeft = center;
    }
  }, [document.kind, document.id]);

  useEffect(() => {
    const socket = getSocket();
    if (!socket || !document.sessionId) {
      return;
    }

    const handleDocumentUpdate = (data: any) => {
      if (data.documentId === document.id) {
        if (document.kind === "richtext" && editor) {
          editor.commands.setContent(data.content);
        }
      }
    };

    const handleUserCount = (data: any) => {
      setConnectedUsers(data.userCount);
    };

    const handleSessionEnded = (data: any) => {
      toast.success(
        data.message ||
          'Sessão terminada. Foi guardada uma cópia em "Os Meus Documentos".'
      );
      setTimeout(() => {
        onClose();
      }, 2000);
    };

    socket.on("document:update", handleDocumentUpdate);
    socket.on("session:user-count", handleUserCount);
    socket.on("session:ended", handleSessionEnded);

    socket.emit("join:session", { sessionId: document.sessionId });

    return () => {
      socket.off("document:update", handleDocumentUpdate);
      socket.off("session:user-count", handleUserCount);
      socket.off("session:ended", handleSessionEnded);
    };
  }, [
    document.sessionId,
    document.id,
    document.kind,
    editor,
    isOwner,
    onClose,
  ]);

  useEffect(() => {
    if (!editor || !isOwner || !document.sessionId) return;

    const handleUpdate = () => {
      if (autoSaveTimerRef.current) {
        clearTimeout(autoSaveTimerRef.current);
      }

      autoSaveTimerRef.current = setTimeout(async () => {
        const content = editor.getJSON();
        const contentString = JSON.stringify(content);

        // Only save if content actually changed
        if (contentString === lastSavedContentRef.current) {
          return;
        }

        console.log(`⚡ Auto-saving and broadcasting changes...`);
        lastSavedContentRef.current = contentString;
        setAutoSaving(true);

        try {
          // Validate document ID
          if (!document.id || document.id === "undefined") {
            console.error("❌ Invalid document ID:", document.id);
            return;
          }

          console.log(`💾 Auto-saving document ID: ${document.id}`);

          // Save to backend
          await docsApi.update(document.id, {
            title: document.title,
            kind: document.kind,
            format: document.format,
            content,
          });

          const socket = getSocket();
          if (socket && socket.connected) {
            socket.emit("document:update", {
              sessionId: document.sessionId,
              documentId: document.id,
              content,
            });
          }
        } catch (err: any) {
          console.error("Auto-save failed:", err);
        } finally {
          setAutoSaving(false);
        }
      }, 1000);
    };

    editor.on("update", handleUpdate);

    lastSavedContentRef.current = JSON.stringify(editor.getJSON());

    return () => {
      editor.off("update", handleUpdate);
      if (autoSaveTimerRef.current) {
        clearTimeout(autoSaveTimerRef.current);
      }
    };
  }, [
    editor,
    isOwner,
    document.sessionId,
    document.id,
    document.kind,
    document.format,
    document.title,
  ]);

  const handleSave = async () => {
    try {
      setSaving(true);
      setError(undefined);

      if (!document.id || document.id === "undefined") {
        setError("Invalid document ID");
        console.error("Invalid document ID:", document.id);
        return;
      }

      const content =
        document.kind === "diagram"
          ? excalidrawApiRef.current?.getContent() || diagramContentRef.current
          : editor?.getJSON();

      if (!content) {
        setError("Sem conteúdo para guardar");
        return;
      }

      await docsApi.update(document.id, {
        title: document.title,
        kind: document.kind,
        format: document.format,
        content,
      });
      onSaved?.();

      if (document.sessionId) {
        const socket = getSocket();
        if (socket) {
          socket.emit("document:update", {
            sessionId: document.sessionId,
            documentId: document.id,
            content,
          });
        }
      }
    } catch (err: any) {
      console.error("Save failed:", err);
      setError(err.message ?? "Falha ao guardar o documento");
    } finally {
      setSaving(false);
    }
  };

  const handleEndSession = async () => {
    if (!document.sessionId) return;

    const confirmed = window.confirm(
      "Terminar esta sessão? Uma cópia do documento será guardada para todos os participantes."
    );

    if (!confirmed) return;

    try {
      setEndingSession(true);
      setError(undefined);

      // Get current content
      const content =
        document.kind === "diagram"
          ? excalidrawApiRef.current?.getContent() || diagramContentRef.current
          : editor?.getJSON();

      await sessionApi.end(document.sessionId, content);

      toast.success(
        "Sessão terminada. Foi guardada uma cópia para todos os participantes."
      );

      setTimeout(() => {
        onClose();
      }, 2000);
    } catch (err: any) {
      console.error("End session failed:", err);
      setError(err.message ?? "Falha ao encerrar a sessão");
      toast.error(err.message ?? "Falha ao encerrar a sessão");
    } finally {
      setEndingSession(false);
    }
  };

  return (
    <div className="flex h-full w-full flex-col -m-4">
      <div className="px-6 py-4 border-b flex items-center justify-between bg-background">
        <div>
          <h1 className="text-2xl font-semibold">{document.title}</h1>
          <p className="text-sm text-muted-foreground">
            {document.format}
            {!isOwner && " • Preview Mode"}
            {isOwner && autoSaving && " • Auto-saving..."}
            {document.sessionId &&
              connectedUsers > 0 &&
              ` • ${connectedUsers} user${
                connectedUsers !== 1 ? "s" : ""
              } connected`}
          </p>
        </div>
        <div className="flex items-center gap-2">
          {error && <span className="text-sm text-destructive">{error}</span>}
          <Button
            variant="outline"
            onClick={onClose}
            disabled={saving || endingSession}
          >
            Fechar
          </Button>
          {isOwner && document.sessionId && (
            <Button
              variant="destructive"
              onClick={handleEndSession}
              disabled={saving || endingSession}
            >
              {endingSession ? "A encerrar..." : "End Session"}
            </Button>
          )}
          {isOwner && (
            <Button onClick={handleSave} disabled={saving || endingSession}>
              {saving ? "A guardar..." : "Guardar"}
            </Button>
          )}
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
                onReady={(api) => {
                  excalidrawApiRef.current = api;
                }}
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
              <SimpleEditor
                content={getValidContent()}
                onReady={setEditor}
                editable={isOwner}
              />
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
