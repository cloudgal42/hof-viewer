import { GripVertical, Trash } from "react-bootstrap-icons";
import { Button, Form, InputGroup } from "react-bootstrap";
import type { GroupCandidate } from "../../../../types/GroupCandidate.ts";
import { useDraggable } from "@dnd-kit/react";
import { useContext, useRef, useState } from "react";
import { GroupingOverrideSettingsContext } from "../../context/GroupedSettingsContext.ts";

import "./DraggableEntry.css";

export const DraggableEntry = ({
  groupCandidate,
  id,
  ownerId,
}: {
  groupCandidate: GroupCandidate;
  id: string;
  ownerId: string;
}) => {
  const { handleRef, ref } = useDraggable({
    id,
  });

  const {
    onRemoveGroupCandidate,
    onChangeGroupCandidate,
    isGroupCandidateAlreadyExists,
  } = useContext(GroupingOverrideSettingsContext);

  const inputRef = useRef<HTMLInputElement>(null);
  const [isInvalid, setIsInvalid] = useState(false);

  function handleUpdate(
    ownerId: string,
    targetId: string,
    newVal: string,
  ) {
    if (isGroupCandidateAlreadyExists(ownerId, id, newVal)) {
      setIsInvalid(true);
      return;
    } else if (newVal === groupCandidate.name) {
      return;
    }

    onChangeGroupCandidate(
      ownerId,
      targetId,
      newVal,
    );
    setIsInvalid(false);
  }

  return (
    <>
      {groupCandidate.isEditable
        ? (
          <div
            className="input-actions"
            ref={ref}
          >
            <InputGroup className={`draggable-entry-field`}>
              <Button
                className="p-1 border-start border-top border-bottom border-1 bg-body-secondary text-body-secondary"
                variant="outline"
                ref={handleRef}
                onMouseEnter={() => {
                  if (inputRef.current) {
                    handleUpdate(
                      ownerId,
                      groupCandidate.id,
                      inputRef.current.value,
                    );
                  }
                }}
                disabled={isInvalid}
              >
                <GripVertical />
              </Button>
              <Form.Control
                className={`${isInvalid && "is-invalid"}`}
                ref={inputRef}
                name="groupCandidateName"
                style={{ height: "40px" }}
                onBlur={(e) =>
                  handleUpdate(
                    ownerId,
                    groupCandidate.id,
                    e.target.value,
                  )}
                defaultValue={groupCandidate.name}
              />
              <Button
                variant="outline-danger"
                onClick={() =>
                  onRemoveGroupCandidate(ownerId, groupCandidate.id)}
              >
                <Trash />
                <span className="visually-hidden">Delete</span>
              </Button>
            </InputGroup>
            {isInvalid && (
              <Form.Control.Feedback
                type="invalid"
                className="w-100 mb-1 d-block"
              >
                Each grouped candidates must have a unique name per creator
                preset.
              </Form.Control.Feedback>
            )}
          </div>
        )
        : (
          <div
            className={`input-actions border border-1 rounded-2 d-flex gap-2 align-items-center`}
            ref={ref}
          >
            <Button
              className="p-1 bg-body-secondary text-body-secondary border-start-0 border-top-0 border-bottom-0"
              variant="outline"
              ref={handleRef}
              style={{
                height: "38px",
                borderBottomLeftRadius: "0.375rem",
                borderTopLeftRadius: "0.375rem",
                borderBottomRightRadius: "0",
                borderTopRightRadius: "0",
              }}
            >
              <GripVertical />
            </Button>
            <p
              className="mb-0 ms-1 d-flex align-items-center text-truncate"
              style={{ minHeight: "38px" }}
            >
              {groupCandidate.name}
            </p>
          </div>
        )}
    </>
  );
};
