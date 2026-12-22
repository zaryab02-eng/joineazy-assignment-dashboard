export default function ProgressBar({ count, total, label = "submitted" }) {
  const percent = Math.round((count / (total || 1)) * 100);
  return (
    <div className="text-[13px] tabular-nums font-medium w-full mt-auto">
      <div className="flex justify-between mb-1.5 gap-2">
        <span>
          {count} of {total} {label}
        </span>
        <strong>{percent}%</strong>
      </div>
      <div
        role="progressbar"
        aria-label="Completion progress"
        aria-valuenow={percent}
        className="h-1.5 rounded-full bg-slate-200 overflow-hidden"
      >
        <div
          className="h-full rounded-full bg-teal-500"
          style={{ width: percent + "%" }}
        />
      </div>
    </div>
  );
}
