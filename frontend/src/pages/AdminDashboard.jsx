import CourseDialog from "../components/admin/CourseDialog";
import DashboardHeader from "../components/layout/DashboardHeader";
import { useState } from "react";
import { Plus } from "lucide-react";
import AssignmentList from "../components/common/AssignmentList";
import AdminAssignmentCard from "../components/admin/AdminAssignmentCard";
import AssignmentForm from "../components/admin/AssignmentForm";
import { useApp } from "../context/useApp";
export default function AdminDashboard() {
  const [editing, setEditing] = useState(false);
  const [creating, setCreating] = useState(false);
  const { assignments, course } = useApp();
  const pending = assignments.filter((a) => !a.complete).length;
  return (
    <>
      <DashboardHeader title={course.name}>
        <p className="mt-2 text-sm sm:text-base text-teal-50">
          {assignments.length}{" "}
          {assignments.length === 1 ? "assignment" : "assignments"} · {pending}{" "}
          {pending === 1 ? "assignment" : "assignments"} pending
        </p>
      </DashboardHeader>
      {editing && (
        <CourseDialog course={course} onClose={() => setEditing(false)} />
      )}
      {!course.studentIds.length ? (
        <div className="text-center bg-white p-8 rounded-xl">
          <p className="mb-4">Enroll students before publishing assignments.</p>
          <button className="btn primary" onClick={() => setEditing(true)}>
            Edit course
          </button>
        </div>
      ) : (
        <AssignmentList
          Card={AdminAssignmentCard}
          action={
            <button
              className="btn primary w-full sm:w-auto"
              onClick={() => setCreating(true)}
            >
              <Plus size={18} />
              New assignment
            </button>
          }
        />
      )}
      {creating && <AssignmentForm onClose={() => setCreating(false)} />}
    </>
  );
}
