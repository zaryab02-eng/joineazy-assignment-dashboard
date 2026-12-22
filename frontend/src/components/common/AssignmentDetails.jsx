import { useNow } from "../../context/useNow";
import {
  ArrowUpRight,
  CheckCheck,
  Clock3,
  CalendarDays,
  AlarmClock,
} from "lucide-react";
import { displayDate, localDate } from "../../utils/dates";
export default function AssignmentDetails({ assignment: a, complete }) {
  const now = useNow();
  const late = !complete && Date.parse(a.dueDate) < now;
  const soon = !complete && !late && a.dueDate.slice(0, 10) <= localDate(2);
  const Icon = complete
    ? CheckCheck
    : late
      ? AlarmClock
      : soon
        ? Clock3
        : CalendarDays;
  const color = complete
    ? "bg-teal-50 text-pine"
    : late
      ? "bg-rose-50 text-rose-800"
      : soon
        ? "bg-amber-50 text-amber-900"
        : "bg-indigo-50 text-indigo-800";
  return (
    <div className="min-w-0">
      <div className="flex gap-x-3 gap-y-1 items-center flex-wrap text-[13px] font-semibold mb-1.5">
        <span
          className={
            "inline-flex items-center gap-1.5 px-2 flex-wrap py-1 rounded-lg text-xs " +
            color
          }
        >
          <Icon size={15} />
          {late ? "Overdue · " : soon ? "Due soon · " : "Due "}
          <time dateTime={a.dueDate}>{displayDate(a.dueDate)}</time>
        </span>
        <span>{a.kind}</span>
        <a
          href={a.driveLink}
          className="link text-[13px]"
          target="_blank"
          rel="noreferrer"
        >
          Open OneDrive <ArrowUpRight size={16} />
        </a>
      </div>
      <h2>{a.title}</h2>
      <p className="text-sm leading-5 text-slate-600 mt-0.5 whitespace-pre-line">
        {a.description}
      </p>
    </div>
  );
}
