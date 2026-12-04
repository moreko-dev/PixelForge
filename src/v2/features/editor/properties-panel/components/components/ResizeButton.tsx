import { InfoButton, SecondaryButton } from "@src/components/buttons.js";
import Form from "@src/components/Form.js";
import Modal from "@src/components/Modal.js";
import useProject from "@src/hooks/useProject.js";
import { truncate } from "@src/utils/functions.js";
import { useState } from "react";
import { FiLock, FiUnlock } from "react-icons/fi";
import { LuScaling } from "react-icons/lu";

export default function ResizeButton() {
  const { projectState } = useProject();
  if (!projectState) throw new Error("Project state is null or undefined!");
  if (!projectState.canvas)
    throw new Error("Project canvas is null or undefined!");

  const [resizeModalShow, setResizeModalShow] = useState<boolean>(false);
  const [maintainRatio, setMaintainRatio] = useState<boolean>(false);
  const [width, setWidth] = useState(projectState.canvas.cropped.width);
  const [height, setHeight] = useState(projectState.canvas.cropped.height);

  const handleModalSubmit = () => {
    // Need Render Engine //
  };

  return (
    <>
      <SecondaryButton
        size="sm"
        icon={<LuScaling />}
        onClick={() => setResizeModalShow(true)}
      />
      {resizeModalShow && (
        <Modal
          title="Resize canvas"
          onClose={() => setResizeModalShow(false)}
          onSubmit={handleModalSubmit}
          actionSubmitText="Apply resize"
        >
          <span className="block mb-4">
            Canvas resize will change the content and canvas scaling.
          </span>
          <Form
            formConfig={{ group: false }}
            formFields={[
              {
                dir: "col",
                fields: [
                  {
                    key: "resize-width",
                    label: "Width:",
                    type: "number",
                    layout: "inline",
                    config: {
                      max: 999999,
                      unit: "px",
                      size: "sm",
                      hideStepper: true,
                      className: "rounded! max-w-30",
                      onChange: (value) => {
                        if (!value) throw new Error("Resize width is null.");
                        setWidth(value);
                        if (maintainRatio) {
                          setHeight(truncate(value / (width / height)));
                        }
                      },
                    },
                  },
                  {
                    key: "resize-height",
                    label: "Height:",
                    type: "number",
                    layout: "inline",
                    config: {
                      max: 999999,
                      unit: "px",
                      size: "sm",
                      hideStepper: true,
                      className: "rounded! max-w-30",
                      onChange: (value) => {
                        if (!value) throw new Error("Resize height is null.");
                        setHeight(value);
                        if (maintainRatio) {
                          setWidth(truncate(value * (width / height)));
                        }
                      },
                    },
                  },
                  {
                    key: "resize-ratio",
                    label: "Maintain ratio",
                    type: "custom",
                    layout: "inline",
                    config: {
                      Component: MaintainRatio,
                      onChange: (value) => {
                        setMaintainRatio(value);
                      },
                    },
                  },
                ],
              },
            ]}
            formData={{
              "resize-width": width,
              "resize-height": height,
              "resize-ratio": maintainRatio,
            }}
          />
        </Modal>
      )}
    </>
  );
}

function MaintainRatio({
  value,
  onChange,
  props,
}: {
  value: any;
  onChange: (value: any) => void;
  props?: Record<string, any>;
}) {
  if (!props) throw new Error("MaintainRatio.tsx required props.");

  return (
    <InfoButton
      size="sm"
      icon={value ? <FiLock /> : <FiUnlock />}
      onClick={() => onChange(!value)}
    />
  );
}
