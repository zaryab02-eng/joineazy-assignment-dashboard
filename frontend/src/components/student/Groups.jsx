import { useState } from "react";
import { useApp } from "../../context/useApp";
import Modal from "../common/Modal";
export default function Groups() {
  const { mine, groups, students, dispatch } = useApp();
  const [open, setOpen] = useState(false);
  const [error, setError] = useState("");
  const name = (id) => students.find((s) => s.id === id)?.name;
  const details = (g) => (
    <div>
      <strong>{g.name}</strong>
      <p>Leader · {name(g.leader)}</p>
      <p>Members · {g.members.map(name).join(", ")}</p>
    </div>
  );
  if (mine) return details(mine);
  return (
    <>
      <button className="btn" onClick={() => setOpen(true)}>
        Create or join a group
      </button>
      {open && (
        <Modal title="Course groups" onClose={() => setOpen(false)}>
          <p className="mb-4">
            Choose once per course. Joining includes the group’s previous
            acknowledgements.
          </p>
          {groups.map((g) => (
            <div
              className="flex gap-2 justify-between items-center border-t border-slate-200 py-3"
              key={g.id}
            >
              {details(g)}
              <button
                className="btn"
                onClick={() => dispatch({ type: "join", id: g.id })}
              >
                Join {g.name}
              </button>
            </div>
          ))}
          <form
            className="grid gap-3 mt-4"
            onSubmit={(e) => {
              e.preventDefault();
              if (
                !dispatch({
                  type: "start",
                  id: crypto.randomUUID(),
                  name: new FormData(e.target).get("name"),
                })
              )
                setError("Enter a unique group name.");
            }}
          >
            <label className="grid gap-1">
              New group name
              <input required name="name" />
            </label>
            {error && <p role="alert">{error}</p>}
            <button className="btn primary">Create group</button>
          </form>
        </Modal>
      )}
    </>
  );
}
