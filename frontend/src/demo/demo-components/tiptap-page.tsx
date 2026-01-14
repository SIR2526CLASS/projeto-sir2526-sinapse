import { useState, useRef } from "react";
import { SimpleEditor } from "@/components/tiptap-templates/simple/simple-editor";
import { Button } from "@/components/ui/button";
import CreateDocumentDialog from "./create-document-dialog";
import type { Editor } from "@tiptap/react";
import * as docsApi from "@/lib/api/docs";

export default function TipTapPage() {
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [isClearDialogOpen, setIsClearDialogOpen] = useState(false);
  const [saving, setSaving] = useState(false);
  const editorRef = useRef<Editor | null>(null);

  const handleEditorReady = (editor: Editor) => {
    editorRef.current = editor;
  };

  const handleCreateDocument = async (metadata: any) => {
    try {
      setSaving(true);
      
      const content = editorRef.current?.getJSON() || {};
      
      await docsApi.create({
        ...metadata,
        content,
      });

      setIsDialogOpen(false);
    } finally {
      setSaving(false);
    }
  };

  const handleClearConfirm = () => {
    if (editorRef.current) {
      editorRef.current.commands.clearContent();
    }
    setIsClearDialogOpen(false);
  };

  return (
    <div className="flex h-full w-full flex-col -m-4">
      <div className="px-6 py-4 border-b flex items-center justify-between bg-background">
        <div>
          <h1 className="text-2xl font-semibold">TipTap Editor</h1>
          <p className="text-sm text-muted-foreground">Rich text editor</p>
        </div>
        <div className="flex items-center gap-2">
          <Button 
            variant="outline" 
            onClick={() => setIsClearDialogOpen(true)}
          >
            Clear
          </Button>
          <Button onClick={() => setIsDialogOpen(true)} disabled={saving}>
            {saving ? "Saving..." : "Save as New Document"}
          </Button>
        </div>
      </div>

      <div className="flex-1 overflow-auto">
        <SimpleEditor onReady={handleEditorReady} />
      </div>

      <CreateDocumentDialog
        isOpen={isDialogOpen}
        onClose={() => setIsDialogOpen(false)}
        onCreated={handleCreateDocument}
        lockedFormat="tiptap"
      />

      {isClearDialogOpen && (
        <div className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-4">
          <div className="bg-background rounded-lg shadow-lg w-full max-w-md">
            <div className="flex items-center justify-between p-4 border-b">
              <h2 className="text-lg font-semibold">Clear Content</h2>
              <button
                onClick={() => setIsClearDialogOpen(false)}
                className="text-muted-foreground hover:text-foreground text-2xl leading-none"
              >
                ×
              </button>
            </div>
            <div className="p-6">
              <p className="text-sm text-muted-foreground">
                Are you sure you want to clear all content? This action cannot be undone.
              </p>
            </div>
            <div className="flex items-center justify-end gap-2 p-4 border-t">
              <Button
                variant="outline"
                onClick={() => setIsClearDialogOpen(false)}
              >
                Cancel
              </Button>
              <Button
                variant="destructive"
                onClick={handleClearConfirm}
              >
                Clear
              </Button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
