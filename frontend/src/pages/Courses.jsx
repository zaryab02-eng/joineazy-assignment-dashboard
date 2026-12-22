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
        <p className="mt-1.5">
          {courses.length} {courses.length === 1 ? "course" : "courses"} ·{" "}
          {work.filter((a) => !a.complete).length} pending
        </p>
      </DashboardHeader>
      {admin && dialog && (
        <CourseDialog {...dialog} onClose={() => setDialog(null)} />
      )}
      {!courses.length ? (
        <section className="bg-white border border-slate-200 text-center rounded-xl px-4 py-8">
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
        admin && <div className="flex justify-end mb-3">{create}</div>
      )}
      <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {courses.map((c) => {
          const Icon =
            { web: PanelsTopLeft, db: Database, code: Braces }[c.id] ??
            Notebook;
          return (
            <article
              key={c.id}
              className="bg-white rounded-xl border border-slate-200 hover:border-pine overflow-hidden flex flex-col"
            >
              <button
                onClick={() => select(c.id)}
                className="flex flex-col text-left p-4 hover:bg-teal-50/50 grow focus-visible:-outline-offset-4"
              >
                <span className="flex w-full justify-between items-center">
                  <Icon
                    size={38}
                    className={
                      "rounded-lg p-2 " +
                      (c.id === "code"
                        ? "bg-amber-100 text-amber-900"
                        : c.id === "db"
                          ? "bg-indigo-100 text-indigo-900"
                          : "bg-teal-100 text-pine")
                    }
                  />
                  <ArrowUpRight size={18} className="text-pine" />
                </span>
                <span className="block text-[17px] tracking-tight font-bold mt-3">
                  {c.name}
                </span>
                <span className="block mb-4 text-[13px] text-slate-600">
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
                <div className="flex justify-between border-t border-slate-200 px-2 py-1">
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
