import { useState } from "react";
import { useApp } from "../../context/useApp";
import Modal from "../common/Modal";
export default function CourseDialog({ course, remove, onClose }) {
  const { directory, dispatch } = useApp();
  const [error, setError] = useState("");
  if (remove)
    return (
      <Modal title="Delete course?" onClose={onClose}>
        <p>
          Deleting <strong>{course.name}</strong> permanently removes its{" "}
          {course.work.length} assignments, groups and acknowledgements for
          everyone enrolled. This cannot be undone.
        </p>
        <div className="mt-6 flex justify-end gap-2">
          <button className="btn" onClick={onClose}>
            Cancel
          </button>
          <button
            className="btn danger"
            onClick={() => {
              if (dispatch({ type: "deleteCourse", courseId: course.id }))
                onClose();
            }}
          >
            Delete course
          </button>
        </div>
      </Modal>
    );
  function submit(e) {
    e.preventDefault();
    const data = new FormData(e.target);
    const name = data.get("name").trim();
    if (!name) return setError("Enter a course name.");
    if (
      !dispatch({
        type: course ? "editCourse" : "addCourse",
        courseId: course?.id ?? crypto.randomUUID(),
        name,
        studentIds: data.getAll("student"),
      })
    )
      return setError(
        "Choose a unique course name and keep students with active assignments or groups enrolled.",
      );
    onClose();
  }
  return (
    <Modal title={course ? "Edit course" : "New course"} onClose={onClose}>
      <form className="grid gap-3 text-sm" onSubmit={submit}>
        <label className="grid gap-2">
          Course name
          <input
            name="name"
            required
            maxLength={90}
            defaultValue={course?.name}
            placeholder="e.g. Web Design"
          />
        </label>
        <fieldset>
          <legend className="font-semibold">Enroll students</legend>
          <p className="text-slate-600 my-2">
            {course
              ? "Students in a group or on an individual assignment must stay enrolled. Group assignments need at least one enrolled student."
              : "You can enroll students now or edit the course later."}
          </p>
          <div className="max-h-64 overflow-auto divide-y divide-slate-200 rounded-xl border border-slate-200">
            {directory.map((s) => (
              <label
                key={s.id}
                className="flex items-center gap-3 px-3 py-2 hover:bg-mist cursor-pointer"
              >
                <input
                  className="accent-pine size-4 shrink-0"
                  type="checkbox"
                  name="student"
                  value={s.id}
                  defaultChecked={course?.studentIds.includes(s.id)}
                />
                <span>
                  {s.name}
                  <small className="block text-slate-500">{s.email}</small>
                </span>
              </label>
            ))}
          </div>
        </fieldset>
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
            {course ? "Save changes" : "Create course"}
          </button>
        </div>
      </form>
    </Modal>
  );
}
