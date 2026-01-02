"use client";
import React from "react";
import {
  Excalidraw,
  convertToExcalidrawElements,
} from "@excalidraw/excalidraw";

import "@excalidraw/excalidraw/index.css";

type Props = {
  onReady?: (api: { getContent: () => any }) => void;
};

const ExcalidrawWrapper: React.FC<Props> = ({ onReady }) => {
  const elementsRef = React.useRef<any[]>([]);
  const appStateRef = React.useRef<any>(null);

  React.useEffect(() => {
    if (onReady) {
      const api = {
        getContent: () => ({ elements: elementsRef.current, appState: appStateRef.current }),
      };

      onReady(api);
    }
  }, []);

  return (
    <div className="flex h-screen">
      <div className="flex-1 min-h-0">
        <Excalidraw
          onChange={(elementsArg: any, state: any) => {
            elementsRef.current = elementsArg || [];
            appStateRef.current = state || null;
          }}
        />
      </div>
    </div>
  );
};

export default ExcalidrawWrapper;
