import Courses from "./pages/Courses";
import { useApp } from "./context/useApp";
import Login from "./pages/Login";
import { LogOut } from "lucide-react";
import { AppProvider } from "./context/AppContext";
import AdminDashboard from "./pages/AdminDashboard";
import StudentDashboard from "./pages/StudentDashboard";

function Dashboard() {
  const { user, error, logout, course, select } = useApp();
  if (!user) return <Login />;

  return (
    <div className="min-h-screen">
      <header className="bg-white border-b border-slate-200">
        <div className="mx-auto max-w-[68rem] px-3 sm:px-6 py-2.5 flex items-center justify-between flex-wrap gap-3">
          <div className="flex items-center gap-2 font-bold text-lg tracking-tight">
            <img
              width="30"
              alt=""
              src={import.meta.env.BASE_URL + "favicon.svg"}
            />
            <span className={course ? "hidden sm:inline" : ""}>Joineazy</span>
          </div>
          {course && (
            <button
              className="link mr-auto min-h-9 sm:pl-4 sm:border-l border-slate-200"
              onClick={() => select("")}
            >
              ← My courses
            </button>
          )}
          <button className="btn" onClick={logout}>
            <LogOut size={16} />
            Log out
          </button>
        </div>
      </header>
      <main
        key={user.id}
        className="mx-auto max-w-[68rem] px-3 sm:px-6 pt-4 sm:pt-5 pb-10"
      >
        {error && (
          <p role="alert" className="mb-3 text-red-700">
            {error}
          </p>
        )}
        {course ? (
          <>
            {user.role === "admin" ? <AdminDashboard /> : <StudentDashboard />}
          </>
        ) : (
          <Courses />
        )}
      </main>
    </div>
  );
}

function App() {
  return (
    <AppProvider>
      <Dashboard />
    </AppProvider>
  );
}

export default App;
