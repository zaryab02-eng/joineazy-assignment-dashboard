import CourseDialog from "../components/admin/CourseDialog";
import { useState } from "react";
import { Plus, Pencil, Trash2 } from "lucide-react";
import {
  ArrowUpRight,
  PanelsTopLeft,
  Database,
  Braces,
  Notebook,
} from "lucide-react";
import { useApp } from "../context/useApp";
import DashboardHeader from "../components/layout/DashboardHeader";
import ProgressBar from "../components/common/ProgressBar";
export default function Courses() {
  const { courses, select, user } = useApp();
  const admin = user.role === "admin";
  const [dialog, setDialog] = useState(null);
  const create = (
    <button className="btn primary" onClick={() => setDialog({})}>
      <Plus size={17} />
      New course
    </button>
  );
  const work = courses.flatMap((c) => c.work);
  return (
    <>
      <DashboardHeader title="My courses">
        <p className="mt-3">
          {courses.length} {courses.length === 1 ? "course" : "courses"} ·{" "}
          {work.filter((a) => !a.complete).length} pending
        </p>
      </DashboardHeader>
      {admin && dialog && (
        <CourseDialog {...dialog} onClose={() => setDialog(null)} />
      )}
      {!courses.length ? (
        <section className="bg-white border border-slate-200 text-center rounded-2xl p-10">
          <Notebook className="mx-auto text-pine mb-3" size={36} />
          <h2>{admin ? "Create your first course" : "No courses yet"}</h2>
          <p className="mt-2 mb-5 text-slate-600">
            {admin
              ? "Enroll students and publish assignments from your course."
              : "Courses will appear here when a professor enrolls you."}
          </p>
          {admin && create}
        </section>
      ) : (
        admin && <div className="flex justify-end mb-4">{create}</div>
      )}
      <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-5">
        {courses.map((c) => {
          const Icon =
            { web: PanelsTopLeft, db: Database, code: Braces }[c.id] ??
            Notebook;
          return (
            <article
              key={c.id}
              className="bg-white rounded-2xl border border-slate-200 hover:border-pine overflow-hidden flex flex-col"
            >
              <button
                onClick={() => select(c.id)}
                className="text-left p-6 hover:bg-teal-50 grow focus-visible:-outline-offset-4"
              >
                <span className="flex justify-between items-center">
                  <Icon
                    size={52}
                    className={
                      "rounded-xl p-3 " +
                      (c.id === "code"
                        ? "bg-amber-100 text-amber-900"
                        : c.id === "db"
                          ? "bg-indigo-100 text-indigo-900"
                          : "bg-teal-100 text-pine")
                    }
                  />
                  <ArrowUpRight />
                </span>
                <span className="block text-xl font-bold mt-5">{c.name}</span>
                <span className="block mb-6 text-sm text-slate-600">
                  {c.work.length}{" "}
                  {c.work.length === 1 ? "assignment" : "assignments"}{" "}
                  {user.role === "admin" &&
                    " · " +
                      c.studentIds.length +
                      (c.studentIds.length === 1 ? " student" : " students")}
                </span>
                <ProgressBar
                  count={c.work.filter((a) => a.complete).length}
                  total={c.work.length}
                  label="complete"
                />
              </button>
              {admin && (
                <div className="flex justify-between border-t border-slate-200 px-3 py-2">
                  <button
                    className="btn border-none"
                    onClick={() => setDialog({ course: c })}
                  >
                    <Pencil size={16} />
                    Edit course
                  </button>
                  <button
                    className="icon text-red-700"
                    aria-label={"Delete " + c.name}
                    onClick={() => setDialog({ course: c, remove: true })}
                  >
                    <Trash2 size={17} />
                  </button>
                </div>
              )}
            </article>
          );
        })}
      </div>
    </>
  );
}
