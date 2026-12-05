import type { Tool } from "@src/core/CoreTypes.js";
import RenderEngine from "@src/core/RenderEngine.js";
import useProject from "@src/hooks/useProject.js";
import useTool from "@src/hooks/useTool.js";
import useWorkspace from "@src/hooks/useWorkspace.js";
import { isControlVisible } from "@src/utils/UiUtils.js";
import { getCursor, getToolController } from "@src/utils/Utils.js";
import { useEffect, useRef } from "react";

function CanvasViewer() {
  const workspaceConfig = useWorkspace();
  const { selectedTool, setSelectedTool } = useTool();
  const { canvasRef, projectState, setProjectState } = useProject();
  if (!projectState) throw new Error("Project state is null or undefined!");
  if (!projectState.canvas)
    throw new Error("Project canvas is null or undefined!");

  useEffect(() => setSelectedTool("select"), []);

  const activeTool = useRef<Tool | null>(null);

  useEffect(() => {
    activeTool.current?.deactivate?.();
    activeTool.current =
      selectedTool &&
      getToolController(
        selectedTool,
        canvasRef.current,
        setProjectState,
        workspaceConfig,
      );
    activeTool.current?.activate?.();
  }, [selectedTool]);

  useEffect(() => {
    RenderEngine.render(canvasRef.current, projectState.layers);
  }, [projectState]);

  return (
    <div
      id="canvas-container"
      className={`relative bg-workspace overflow-auto p-20! grid place-items-center col-start-2 ${isControlVisible(selectedTool) ? "row-start-3" : "row-start-2"} row-end-5`}
      style={{
        cursor: selectedTool === null ? "default" : getCursor(selectedTool),
      }}
    >
      {workspaceConfig.textInputState.status === "active" && (
        <input
          ref={workspaceConfig.textToolInputRef}
          type="text"
          style={{
            top: workspaceConfig.textInputState.y,
            left: workspaceConfig.textInputState.x,
          }}
          className={`absolute bg-transparent text-black outline-none ring-0 border-2 p-1 border-primary-active rounded-none`}
          onBlur={() => activeTool.current?.deactivate!()}
          placeholder="Press here to type"
        />
      )}
      {workspaceConfig.cropState.status === "active" && (
        <div
          className="absolute overflow-hidden pointer-events-none"
          style={{
            top: workspaceConfig.cropState.overlay.y + 1,
            left: workspaceConfig.cropState.overlay.x + 1,
            width: workspaceConfig.cropState.overlay.width,
            height: workspaceConfig.cropState.overlay.height,
          }}
        >
          <div
            className="absolute border border-primary grid grid-cols-3 grid-rows-3"
            style={{
              boxShadow: "0 0 0 9999px rgba(0,0,0,0.75)",
              top: workspaceConfig.cropState.selected.y + 1,
              left: workspaceConfig.cropState.selected.x + 1,
              width: workspaceConfig.cropState.selected.width,
              height: workspaceConfig.cropState.selected.height,
            }}
          >
            {Array.from({ length: 9 }, (_, i) => (
              <div
                key={i}
                className={`${i % 3 !== 2 ? "border-r" : ""} ${i < 6 ? "border-b" : ""} border-primary`}
              ></div>
            ))}
          </div>
        </div>
      )}
      <canvas
        ref={canvasRef}
        width={projectState.canvas.cropped.width}
        height={projectState.canvas.cropped.height}
        className="border"
        tabIndex={0}
        {...(activeTool.current !== null && {
          onClick: (event) => activeTool.current?.onClick?.(event),
          onPointerDown: (event) => {
            if (activeTool.current?.isPointerCaptured)
              canvasRef.current?.setPointerCapture(event.pointerId);
            activeTool.current?.onPointerDown?.(event);
          },
          onPointerUp: (event) => activeTool.current?.onPointerUp?.(event),
          onPointerMove: (event) => activeTool.current?.onPointerMove?.(event),
          onPointerCancel: (event) =>
            activeTool.current?.onPointerCancel?.(event),
          onKeyDown: (event) => activeTool.current?.onKeyDown?.(event),
          onKeyUp: (event) => activeTool.current?.onKeyUp?.(event),
        })}
        style={{
          backgroundColor: projectState.canvas.backgroundColor,
          borderColor: projectState.canvas.borderColor,
        }}
      ></canvas>
    </div>
  );
}

export default CanvasViewer;
