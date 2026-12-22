export function load(key, fallback, validate = () => true) {
  try {
    const raw = localStorage.getItem(key);
    const data = raw === null ? fallback : JSON.parse(raw);
    if (!validate(data)) throw new Error("Invalid saved data");
    return { data, error: "" };
  } catch {
    return { data: fallback, error: "Saved data could not be read." };
  }
}

export function save(key, value) {
  try {
    localStorage.setItem(key, JSON.stringify(value));
    return true;
  } catch {
    return false;
  }
}

import { accounts } from "./auth.js";
import { courses, groups, seedAssignments } from "../data/seedData.js";
import { validStore } from "./validation.js";
export const key = "joineazy.round2";
export const seed = {
  users: accounts,
  courses,
  groups,
  assignments: seedAssignments,
};
const empty = { users: accounts, courses: [], groups: [], assignments: [] };
export function initialize() {
  const saved = load(key, null);
  if (saved.error) return { data: empty, error: true };
  try {
    if (saved.data !== null) {
      if (!validStore(saved.data)) throw Error();
      return saved;
    }
    if (localStorage.getItem(key) !== null) throw Error();
    const old = load("joineazy.assignments", [], Array.isArray);
    if (old.error) throw Error();
    const data = { ...empty };
    if (localStorage.getItem("joineazy.assignments") !== null) {
      const legacy = accounts
        .filter(
          (u) => u.role === "admin" && old.data.some((a) => a.adminId === u.id),
        )
        .map((u) => ({
          id: "legacy-" + u.id,
          name: "Round 1 coursework",
          adminId: u.id,
          studentIds: accounts
            .filter((s) => s.role === "student")
            .map((s) => s.id),
        }));
      data.courses = legacy;
      data.assignments = old.data.map((a) => ({
        ...a,
        courseId: "legacy-" + a.adminId,
        kind: "Individual",
        driveLink: "https://onedrive.live.com/",
        dueDate: a.dueDate + "T23:59",
        submissions: Object.fromEntries(
          Object.entries(a.submissions).map(([id, s]) => [
            id,
            { submittedAt: s.submittedAt },
          ]),
        ),
      }));
      if (!validStore(data)) throw Error();
    }
    return { data, error: !save(key, data) };
  } catch {
    return { data: empty, error: true };
  }
}
