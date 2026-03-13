"use client";
import React from "react";
import { Excalidraw } from "@excalidraw/excalidraw";

import "@excalidraw/excalidraw/index.css";

type Props = {
  initialData?: any;
  onChange?: (content: any) => void;
  onReady?: (api: { getContent: () => any }) => void;
};

const ExcalidrawWrapper: React.FC<Props> = ({
  initialData,
  onChange,
  onReady,
}) => {
  const elementsRef = React.useRef<any[]>([]);
  const appStateRef = React.useRef<any>(null);
  const filesRef = React.useRef<any>(null);

  const normalizedData = React.useMemo(() => {
    if (!initialData) return undefined;

    const appState = initialData.appState || {};
    const files = initialData.files || {};

    return {
      elements: initialData.elements || [],
      appState: {
        ...appState,
        collaborators: new Map(),
      },
      files,
    };
  }, [initialData]);

  React.useEffect(() => {
    if (onReady) {
      const api = {
        getContent: () => ({
          elements: elementsRef.current,
          appState: appStateRef.current,
          files: filesRef.current || {},
        }),
      };

      onReady(api);
    }
  }, []);

  return (
    <div className="flex h-full min-w-300">
      <div className="flex-1 min-h-300">
        <Excalidraw
          initialData={normalizedData}
          onChange={(elementsArg: any, state: any, files: any) => {
            elementsRef.current = elementsArg || [];
            appStateRef.current = state || null;
            filesRef.current = files || {};
            if (onChange) {
              onChange({
                elements: elementsRef.current,
                appState: appStateRef.current,
                files: filesRef.current,
              });
            }
          }}
        />
      </div>
    </div>
  );
};

export default ExcalidrawWrapper;
