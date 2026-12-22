import { useState } from "react";
import { useApp } from "../../context/useApp";
import AssignmentDetails from "../common/AssignmentDetails";
import StatusBadge from "../common/StatusBadge";
import Modal from "../common/Modal";
import Groups from "./Groups";
import { displayDate } from "../../utils/dates";
export default function StudentAssignmentCard({ assignment: a }) {
  const { user, mine, students, dispatch } = useApp();
  const [open, setOpen] = useState(false);
  const leader = students.find((s) => s.id === mine?.leader);
  return (
    <article className="flex flex-col md:flex-row md:items-center justify-between gap-3 md:gap-5 p-3.5 sm:p-4">
      <AssignmentDetails assignment={a} complete={a.complete} />
      <div className="flex flex-col items-start md:items-end gap-2 text-sm md:max-w-[16rem] md:text-right shrink-0">
        <StatusBadge submission={a.submission} />
        {a.complete ? (
          <p>
            Acknowledged by {a.group ? leader.name : user.name} on{" "}
            {displayDate(a.submission.submittedAt)}
          </p>
        ) : a.group && !mine ? (
          <>
            <p>
              You are not part of any group. Create or join one to submit this
              assignment.
            </p>
            <Groups compact />
          </>
        ) : a.group && leader.id !== user.id ? (
          <p>Only {leader.name}, your group leader, can acknowledge.</p>
        ) : (
          <button className="btn primary" onClick={() => setOpen(true)}>
            Yes, I have submitted
          </button>
        )}
      </div>
      {open && (
        <Modal title="Confirm submission" onClose={() => setOpen(false)}>
          <p>
            Have you uploaded {a.title} to OneDrive
            {a.group ? " for " + mine.name : ""}? This confirmation is final.
          </p>
          <div className="mt-6 flex gap-2 justify-end">
            <button className="btn" onClick={() => setOpen(false)}>
              Cancel
            </button>
            <button
              className="btn primary"
              onClick={() => {
                dispatch({ type: "submit", id: a.id });
                setOpen(false);
              }}
            >
              Confirm submission
            </button>
          </div>
        </Modal>
      )}
    </article>
  );
}
