import { useNow } from "../../context/useNow";
import { useState } from "react";
import { Search } from "lucide-react";
import { useApp } from "../../context/useApp";

export default function AssignmentList({ Card, action }) {
  const now = useNow();
  const { assignments, user } = useApp();
  const [query, setQuery] = useState("");
  const [status, setStatus] = useState("");
  const [sort, setSort] = useState("");
  const admin = user.role === "admin";
  const visible = assignments.filter((a) => {
    const complete = a.complete;
    const matches = {
      "": true,
      done: complete,
      pending: !complete,
      late: !complete && Date.parse(a.dueDate) < now,
    };
    return (
      matches[status] &&
      (a.title + " " + a.description)
        .toLowerCase()
        .includes(query.trim().toLowerCase())
    );
  });
  if (sort) visible.sort((a, b) => a[sort].localeCompare(b[sort]));
  if (!assignments.length)
    return (
      <div className="sheet p-5 text-center space-y-4">
        <p className="pb-4">
          {admin
            ? "Create your first assignment to start tracking submissions."
            : "Nothing assigned yet. Check back after your professor posts work."}
        </p>
        {action}
      </div>
    );
  return (
    <>
      <div className="grid grid-cols-2 sm:flex sm:flex-wrap gap-2 mb-3 text-sm">
        <label className="relative grow col-span-2 sm:basis-44">
          <Search
            size={18}
            className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-500"
          />
          <input
            type="search"
            className="w-full pl-10"
            aria-label="Search assignments"
            placeholder="Search work"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
          />
        </label>
        <select
          className="grow sm:grow-0"
          aria-label="Filter by status"
          value={status}
          onChange={(e) => setStatus(e.target.value)}
        >
          <option value="">All statuses</option>
          <option value="pending">
            {admin ? "Incomplete" : "Not submitted"}
          </option>
          <option value="done">{admin ? "Complete" : "Submitted"}</option>
          <option value="late">Overdue</option>
        </select>
        <select
          className="grow sm:grow-0"
          aria-label="Sort by"
          value={sort}
          onChange={(e) => setSort(e.target.value)}
        >
          <option value="">Sort by</option>
          <option value="dueDate">Due date</option>
          <option value="title">Title A–Z</option>
        </select>
        {action}
      </div>
      <section aria-label="Assignments" className="sheet">
        {visible.map((a) => (
          <Card key={a.id} assignment={a} />
        ))}
        {!visible.length && (
          <div className="p-5 text-center" role="status">
            No matching assignments.{" "}
            <button
              className="link"
              onClick={() => {
                setQuery("");
                setStatus("");
              }}
            >
              Clear filters
            </button>
          </div>
        )}
      </section>
    </>
  );
}
