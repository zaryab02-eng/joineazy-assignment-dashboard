import { useState, useEffect } from "react";
import { initialize, key, save } from "../utils/storage";
import {
  authenticate,
  currentAccount,
  rememberAccount,
  register,
} from "../utils/auth";
import { accessible, courseWork } from "../utils/selectors";
import { update } from "../utils/actions";
import { AppContext } from "./useApp";
const initial = initialize();

const messages = {
  addCourse: "Course created",
  editCourse: "Course updated",
  deleteCourse: "Course deleted",
  create: "Assignment published",
  edit: "Changes saved",
  delete: "Assignment deleted",
  submit: "Submission acknowledged",
  start: "Group created",
  request: "Request sent",
  withdraw: "Request withdrawn",
  approve: "Member added",
  reject: "Request declined",
  invite: "Invitation sent",
  revoke: "Invitation cancelled",
  acceptInvite: "Group joined",
  decline: "Invitation declined",
  role: "Role updated",
  remove: "Member removed",
};
export function AppProvider({ children }) {
  const [db, setDb] = useState(initial.data);
  const [user, setUser] = useState(() => currentAccount(db.users));
  const [selected, select] = useState("");
  const [toast, notify] = useState(null);
  const [error, warn] = useState(
    initial.error
      ? "Storage unavailable or invalid. Temporary examples only. Original data untouched."
      : "",
  );
  useEffect(() => {
    const timer = setTimeout(() => notify(null), 3000);
    return () => clearTimeout(timer);
  }, [toast]);
  function persist(next) {
    if (!initial.error && !save(key, next))
      warn("Could not save. Changes are temporary.");
    setDb(next);
  }
  function login(email, password, fields) {
    const account = fields
      ? register(db.users, fields)
      : authenticate(email, password, db.users);
    if (!account) return false;
    if (fields) {
      persist({ ...db, users: [...db.users, account] });
    }
    if (!rememberAccount(account))
      warn("Session unavailable. Refreshing may sign you out.");
    setUser(account);
    return true;
  }
  function logout() {
    if (!rememberAccount(null))
      warn("Could not clear saved session. Check browser permissions.");
    setUser(null);
    select("");
    notify(null);
  }
  const courses = user
    ? db.courses
        .filter((c) => accessible(c, user))
        .map((c) => ({ ...c, work: courseWork(db, user, c) }))
    : [];
  const course = courses.find((c) => c.id === selected);
  const groups = db.groups.filter((g) => g.courseId === selected);
  const mine = groups.find((g) => g.members.includes(user?.id));
  const students = db.users
    .filter((s) => course?.studentIds.includes(s.id))
    .map(({ name, id }) => ({ name, id }));
  function dispatch(action) {
    const next = update(db, user.id, { courseId: selected, ...action });
    if (next === db) return false;
    persist(next);
    if (action.type === "deleteCourse") select("");
    notify({ message: messages[action.type] });
    return true;
  }
  return (
    <AppContext.Provider
      value={{
        user,
        login,
        logout,
        error,
        courses,
        course,
        select,
        groups,
        mine,
        students,
        directory:
          user?.role === "admin"
            ? db.users
                .filter((u) => u.role === "student")
                .map(({ id, name, email }) => ({ id, name, email }))
            : [],
        assignments: course?.work ?? [],
        dispatch,
      }}
    >
      {children}
      {toast && (
        <div
          role="status"
          className="fixed bottom-5 left-1/2 -translate-x-1/2 bg-ink text-white rounded-xl shadow-lg px-5 py-3 text-sm w-max max-w-[92vw] text-center"
        >
          {toast.message}
        </div>
      )}
    </AppContext.Provider>
  );
}
