import { useState } from "react";
import { useApp } from "../../context/useApp";
import { isDriveUrl } from "../../utils/validation";
import Modal from "../common/Modal";

export default function AssignmentForm({ assignment, onClose }) {
  const { dispatch, students } = useApp();
  const [ids, setIds] = useState(assignment?.studentIds ?? []);
  const [error, setError] = useState("");
  const [kind, setKind] = useState(assignment?.kind ?? "Individual");
  const all = ids.length === students.length;
  function save(e) {
    e.preventDefault();
    const data = new FormData(e.currentTarget);
    const fields = Object.fromEntries(
      [...data].map(([key, value]) => [key, value.trim()]),
    );
    if (!fields.title || !fields.description)
      return setError("Enter a title and description.");
    if (!isDriveUrl(fields.driveLink))
      return setError("Use an HTTPS OneDrive or Microsoft SharePoint link.");
    if (kind === "Individual" && !ids.length)
      return setError("Choose at least one student.");
    if (
      !dispatch({
        type: assignment ? "edit" : "create",
        id: assignment?.id ?? crypto.randomUUID(),
        fields: { ...fields, kind, studentIds: ids },
      })
    )
      return setError("Check the assignment details.");
    onClose();
  }
  return (
    <Modal
      title={assignment ? "Edit assignment" : "New assignment"}
      onClose={onClose}
    >
      <form onSubmit={save} className="grid gap-4 text-sm">
        <label className="grid gap-1">
          Title
          <input required name="title" defaultValue={assignment?.title} />
        </label>
        <label className="grid gap-1">
          Description
          <textarea
            required
            rows={3}
            name="description"
            defaultValue={assignment?.description}
          />
        </label>
        <label className="grid gap-1">
          Due date
          <input
            required
            type="datetime-local"
            name="dueDate"
            defaultValue={assignment?.dueDate}
          />
        </label>
        <label className="grid gap-1">
          OneDrive link
          <input
            required
            type="url"
            name="driveLink"
            placeholder="https://1drv.ms/…"
            defaultValue={assignment?.driveLink}
          />
        </label>
        <label className="grid gap-1">
          Submission type
          <select
            disabled={!!assignment}
            value={kind}
            onChange={(e) => setKind(e.target.value)}
          >
            <option>Individual</option>
            <option>Group</option>
          </select>
        </label>
        {kind === "Individual" ? (
          <fieldset>
            <legend className="font-medium mb-2">Assign to</legend>
            <div className="flex flex-wrap gap-2">
              <button
                className="link px-2"
                type="button"
                onClick={() => setIds(all ? [] : students.map((s) => s.id))}
              >
                {all ? "Clear all" : "Select all"}
              </button>
              {students.map((s) => (
                <label
                  key={s.id}
                  className="flex gap-2 items-center rounded-lg p-2 bg-mist cursor-pointer"
                >
                  <input
                    className="accent-pine size-4"
                    type="checkbox"
                    checked={ids.includes(s.id)}
                    onChange={(e) =>
                      setIds(
                        e.target.checked
                          ? [...ids, s.id]
                          : ids.filter((id) => id !== s.id),
                      )
                    }
                  />
                  {s.name}
                </label>
              ))}
            </div>
          </fieldset>
        ) : (
          <p>All course groups, including future groups.</p>
        )}
        {error && (
          <p role="alert" className="text-red-700">
            {error}
          </p>
        )}
        <div className="flex justify-end gap-2">
          <button type="button" className="btn" onClick={onClose}>
            Cancel
          </button>
          <button className="btn primary">
            {assignment ? "Save changes" : "Create assignment"}
          </button>
        </div>
      </form>
    </Modal>
  );
}
