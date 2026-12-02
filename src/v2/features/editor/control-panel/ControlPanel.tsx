import { PrimaryButton, SecondaryButton } from "@src/components/buttons.js";
import Form from "@src/components/Form.js";
import type { WorkspaceContextType } from "@src/contexts/WorkspaceContext.js";
import type { Project, Tools } from "@src/core/CoreTypes.js";
import useProject from "@src/hooks/useProject.js";
import useTool from "@src/hooks/useTool.js";
import useWorkspace from "@src/hooks/useWorkspace.js";
import type React from "react";
import { toast } from "react-hot-toast";
import { TbRestore } from "react-icons/tb";
import { TiTick } from "react-icons/ti";

function ControlPanel() {
  const workspaceConfig = useWorkspace();
  const { selectedTool, setSelectedTool } = useTool();
  const { setProjectState } = useProject();
  return (
    <div className="p-2! bg-workspace col-start-2 col-end-3 row-start-2 row-end-3">
      {getControlContent(
        selectedTool,
        setSelectedTool,
        workspaceConfig,
        setProjectState,
      )}
    </div>
  );
}

function getControlContent(
  tool: Tools | null,
  setTool: React.Dispatch<React.SetStateAction<Tools | null>>,
  config: WorkspaceContextType,
  setProject: React.Dispatch<React.SetStateAction<Project | null>>,
) {
  const cropEnabled =
    config.cropState.selected.x !== 0 &&
    config.cropState.selected.y !== 0 &&
    config.cropState.selected.width > 1 &&
    config.cropState.selected.height > 1;

  const handleApplyCrop = () => {
    setProject((prev) => {
      if (!prev?.canvas) return prev;
      return {
        ...prev,
        canvas: {
          ...prev.canvas,
          cropped: { ...config.cropState.selected },
        },
      };
    });
    setTool("select");
    toast.success("Canvas cropped!");
  };

  const handleRestoreCrop = () => {
    setProject((prev) => {
      if (!prev?.canvas) return prev;
      return {
        ...prev,
        canvas: {
          ...prev.canvas,
          cropped: { ...prev.canvas.original },
        },
      };
    });
    setTool("select");
    toast.success("Crop restored!");
  };

  switch (tool) {
    case "crop":
      return (
        <div className="flex gap-2 flex-wrap">
          <PrimaryButton
            size="sm"
            className="rounded!"
            icon={<TiTick />}
            disabled={!cropEnabled}
            onClick={handleApplyCrop}
          >
            Apply crop
          </PrimaryButton>
          <SecondaryButton
            size="sm"
            className="rounded!"
            icon={<TbRestore />}
            onClick={handleRestoreCrop}
          >
            Restore orginal
          </SecondaryButton>
        </div>
      );
    case "eraser":
      return (
        <div className="flex gap-2 flex-wrap">
          <Form
            formConfig={{ group: false }}
            formFields={[
              {
                dir: "col",
                fields: [
                  {
                    key: "eraser-width",
                    label: "Eraser width:",
                    type: "number",
                    layout: "inline",
                    config: {
                      max: 100,
                      unit: "px",
                      size: "sm",
                      hideStepper: true,
                      className: "rounded! max-w-20!",
                      placeholder: "W...",
                      onChange: (value) => config.setEraserWidth(value!),
                    },
                  },
                ],
              },
            ]}
            formData={{
              "eraser-width": config.eraserWidth,
            }}
          />
        </div>
      );
    case "polygon":
      return (
        <div className="flex gap-2 flex-wrap">
          <Form
            formConfig={{ group: false }}
            formFields={[
              {
                dir: "col",
                fields: [
                  {
                    key: "poly-sides",
                    label: "Sides:",
                    type: "number",
                    layout: "inline",
                    config: {
                      max: 100,
                      unit: "px",
                      size: "sm",
                      hideStepper: true,
                      className: "rounded! max-w-20!",
                      placeholder: "3",
                      onChange: (value) => config.setPolySides(value!),
                      onBlur: (e) => {
                        if (Number(e.target.value) < 3) config.setPolySides(3);
                      },
                    },
                  },
                ],
              },
            ]}
            formData={{
              "poly-sides": config.polySides,
            }}
          />
        </div>
      );
    default:
      return (
        <span className="block select-none text-sm text-muted-foreground">
          No matched tool!
        </span>
      );
  }
}

export default ControlPanel;
