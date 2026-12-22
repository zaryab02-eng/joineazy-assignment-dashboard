import { useApp } from "../../context/useApp";
export default function DashboardHeader({ title, children }) {
  const { user } = useApp();
  return (
    <section className="mb-4 flex items-center justify-between gap-4 rounded-2xl bg-[#105d56] px-4 sm:px-6 py-4 text-white">
      <div className="flex-1 min-w-0 wrap-anywhere">
        <p className="text-teal-100 text-[13px] font-medium mb-1">
          {user.role === "admin" ? "Professor" : "Student"} ·{" "}
          {user.name.replace(/^Prof\. /, "")}
        </p>
        <h1>{title}</h1>
        {children}
      </div>
      <img
        src={import.meta.env.BASE_URL + "study.svg"}
        alt=""
        className="hidden sm:block w-40 lg:w-48 shrink-0"
      />
    </section>
  );
}
