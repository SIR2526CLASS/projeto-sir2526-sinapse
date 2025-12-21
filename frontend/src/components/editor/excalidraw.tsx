"use client";
import {
  Excalidraw,
  convertToExcalidrawElements,
} from "@excalidraw/excalidraw";

import "@excalidraw/excalidraw/index.css";

const ExcalidrawWrapper: React.FC = () => {
  console.info(
    convertToExcalidrawElements([
      {
        type: "rectangle",
        id: "rect-1",
        x: 50,
        y: 50,
        width: 186.47265625,
        height: 141.9765625,
      },
    ])
  );
  return (
    <div className="flex h-screen">
      <div className="flex-1 min-h-0">
        <Excalidraw />
      </div>
    </div>
  );
};

export default ExcalidrawWrapper;
