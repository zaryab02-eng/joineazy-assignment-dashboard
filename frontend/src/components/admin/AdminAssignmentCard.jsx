import { useState } from "react";
import { Pencil, Trash2, ChevronDown, Users } from "lucide-react";
import { useApp } from "../../context/useApp";
import StudentRoster from "./StudentRoster";
import AssignmentDetails from "../common/AssignmentDetails";
import ProgressBar from "../common/ProgressBar";

import AssignmentForm from "./AssignmentForm";
import Modal from "../common/Modal";

export default function AdminAssignmentCard({ assignment: a }) {
  const { dispatch } = useApp();
  const [modal, setModal] = useState("");
  const close = () => setModal("");
  const [open, setOpen] = useState(false);
  const count = a.count;
  return (
    <article className="p-5 sm:p-6">
      <div className="grid gap-5 items-center lg:grid-cols-[1fr_15rem_auto] lg:gap-7">
        <AssignmentDetails assignment={a} complete={a.complete} />
        <ProgressBar count={count} total={a.roster.length} />
        <div className="flex items-center gap-1">
          <button
            className="btn mr-auto lg:mr-1 text-pine aria-expanded:bg-teal-50 aria-expanded:border-teal-600"
            aria-expanded={open}
            onClick={() => setOpen(!open)}
          >
            <Users size={16} /> {a.group ? "Groups" : "Students"}
            <ChevronDown className={open ? "rotate-180" : ""} size={16} />
          </button>
          <button
            className="icon"
            title="Edit"
            aria-label={"Edit " + a.title}
            onClick={() => setModal("edit")}
          >
            <Pencil size={17} />
          </button>
          <button
            className="icon hover:text-red-700"
            title="Delete"
            aria-label={"Delete " + a.title}
            onClick={() => setModal("delete")}
          >
            <Trash2 size={17} />
          </button>
        </div>
      </div>
      {open && <StudentRoster assignment={a} />}
      {modal === "edit" && <AssignmentForm assignment={a} onClose={close} />}
      {modal === "delete" && (
        <Modal title="Delete assignment?" onClose={close}>
          <p>
            “{a.title}” and all its submission records will be permanently
            removed.
          </p>
          <div className="mt-6 flex justify-end gap-2">
            <button className="btn" onClick={close}>
              Cancel
            </button>
            <button
              className="btn danger"
              onClick={() => dispatch({ type: "delete", id: a.id })}
            >
              Delete assignment
            </button>
          </div>
        </Modal>
      )}
    </article>
  );
}
