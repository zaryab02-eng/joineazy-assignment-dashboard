export function isDriveUrl(value) {
  try {
    const u = new URL(value);
    return (
      u.protocol === "https:" &&
      !u.username &&
      !u.password &&
      (["onedrive.live.com", "1drv.ms", "onedrive.com"].includes(u.hostname) ||
        u.hostname.endsWith(".sharepoint.com"))
    );
  } catch {
    return false;
  }
}
const text = (v) => typeof v === "string" && !!v.trim();
const unique = (ids) =>
  Array.isArray(ids) && ids.length > 0 && new Set(ids).size === ids.length;
export function validAssignments(list, users) {
  return (
    Array.isArray(list) &&
    list.every(
      (a) =>
        text(a?.id) &&
        users.some((u) => u.role === "admin" && u.id === a.adminId) &&
        text(a.title) &&
        text(a.description) &&
        ["Individual", "Group"].includes(a.kind) &&
        /^\d{4}-\d\d-\d\dT\d\d:\d\d$/.test(a.dueDate) &&
        Number.isFinite(Date.parse(a.dueDate)) &&
        isDriveUrl(a.driveLink) &&
        unique(a.studentIds) &&
        a.studentIds.every((id) =>
          users.some((u) => u.role === "student" && u.id === id),
        ) &&
        a.submissions?.constructor === Object &&
        Object.values(a.submissions).every(
          (s) =>
            text(s?.submittedAt) && Number.isFinite(Date.parse(s.submittedAt)),
        ),
    ) &&
    new Set(list.map((a) => a.id)).size === list.length
  );
}
export function validStore(db) {
  const { users, courses, groups, assignments } = db;
  const role = (id) => users.find((u) => u.id === id)?.role;
  const course = (id) => courses.find((c) => c.id === id);
  const enrolled = (ids, c) =>
    unique(ids) && ids.every((id) => c?.studentIds.includes(id));
  return (
    [users, courses, groups].every(
      (rows) =>
        Array.isArray(rows) &&
        rows.every((r) => text(r.id) && text(r.name)) &&
        new Set(rows.map((r) => r.id)).size === rows.length,
    ) &&
    users.length > 0 &&
    new Set(users.map((u) => u.email)).size === users.length &&
    users.every(
      (u) =>
        text(u.email) &&
        ["student", "admin"].includes(u.role) &&
        (u.password === undefined || text(u.password)),
    ) &&
    courses.every(
      (c) =>
        role(c.adminId) === "admin" &&
        (unique(c.studentIds) ||
          (Array.isArray(c.studentIds) && !c.studentIds.length)) &&
        c.studentIds.every((id) => role(id) === "student"),
    ) &&
    groups.every(
      (g) =>
        enrolled(g.members, course(g.courseId)) &&
        g.members.includes(g.leader) &&
        [g.invites ?? [], g.requests ?? []].every(
          (ids) =>
            Array.isArray(ids) &&
            new Set(ids).size === ids.length &&
            ids.every(
              (id) =>
                course(g.courseId).studentIds.includes(id) &&
                !groups.some(
                  (h) => h.courseId === g.courseId && h.members.includes(id),
                ),
            ),
        ) &&
        !(g.requests ?? []).some((id) => g.invites?.includes(id)) &&
        (g.roles ?? {}).constructor === Object &&
        Object.entries(g.roles ?? {}).every(
          ([id, title]) =>
            id !== g.leader &&
            g.members.includes(id) &&
            text(title) &&
            title.length <= 40,
        ) &&
        !groups.some(
          (h) =>
            h !== g &&
            h.courseId === g.courseId &&
            h.members.some((id) => g.members.includes(id)),
        ),
    ) &&
    validAssignments(assignments, users) &&
    assignments.every((a) => {
      const c = course(a.courseId);
      return (
        c?.adminId === a.adminId &&
        enrolled(a.studentIds, c) &&
        Object.keys(a.submissions).every((id) =>
          a.kind === "Group"
            ? groups.some((g) => g.courseId === c.id && g.id === id)
            : role(id) === "student",
        )
      );
    })
  );
}
