import { Button } from "@/components/ui/button";
import { EditorContent, useEditor } from "@tiptap/react";
import { StarterKit } from "@tiptap/starter-kit";
import { Image } from "@tiptap/extension-image";
import { TaskItem, TaskList } from "@tiptap/extension-list";
import { TextAlign } from "@tiptap/extension-text-align";
import { Typography } from "@tiptap/extension-typography";
import { Highlight } from "@tiptap/extension-highlight";
import { Subscript } from "@tiptap/extension-subscript";
import { Superscript } from "@tiptap/extension-superscript";
import { Excalidraw } from "@excalidraw/excalidraw";
import "@excalidraw/excalidraw/index.css";

type Props = {
  isOpen: boolean;
  onClose: () => void;
  document: {
    title: string;
    content: any;
    format: string;
  };
};

export default function PreviewDialog({ isOpen, onClose, document }: Props) {
  const editor = useEditor({
    extensions: [
      StarterKit,
      Image,
      TaskItem,
      TaskList,
      TextAlign.configure({ types: ["heading", "paragraph"] }),
      Typography,
      Highlight,
      Subscript,
      Superscript,
    ],
    content: document.format === "tiptap" ? document.content : null,
    editable: false,
  });

  if (!isOpen) return null;

  const isDiagram = document.format === "excalidraw";

  const normalizedExcalidrawData = isDiagram
    ? {
        elements: document.content?.elements || [],
        appState: {
          ...document.content?.appState,
          collaborators: new Map(),
        },
        files: document.content?.files || {},
      }
    : undefined;

  return (
    <div className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-4">
      <div className="bg-background rounded-lg shadow-lg w-full max-w-2xl max-h-[90vh] flex flex-col">
        <div className="flex items-center justify-between p-4 border-b">
          <h2 className="text-lg font-semibold">{document.title}</h2>
          <button
            onClick={onClose}
            className="text-muted-foreground hover:text-foreground text-2xl leading-none"
          >
            ×
          </button>
        </div>

        <div className="flex-1 overflow-auto p-6">
          {document.format === "tiptap" && (
            <div className="prose prose-sm dark:prose-invert max-w-none">
              <EditorContent editor={editor} />
            </div>
          )}

          {isDiagram && (
            <div
              className="border rounded-md overflow-hidden"
              style={{ height: 480 }}
            >
              <Excalidraw
                initialData={normalizedExcalidrawData}
                viewModeEnabled
                zenModeEnabled={false}
                gridModeEnabled={false}
              />
            </div>
          )}

          {!isDiagram && document.format !== "tiptap" && (
            <div className="text-muted-foreground">
              <p>Previsualização não disponível para {document.format}</p>
            </div>
          )}
        </div>

        <div className="flex items-center justify-end gap-2 p-4 border-t">
          <Button onClick={onClose}>Fechar</Button>
        </div>
      </div>
    </div>
  );
}
