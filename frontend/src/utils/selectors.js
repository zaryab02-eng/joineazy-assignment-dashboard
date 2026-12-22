export const forAdmin = (assignments, adminId) =>
  assignments.filter((a) => a.adminId === adminId);

export const forStudent = (assignments, studentId) =>
  assignments.filter(
    (a) => a.kind === "Group" || a.studentIds.includes(studentId),
  );

export const submittedCount = (assignment) =>
  (assignment.roster?.map((r) => r.id) ?? assignment.studentIds).filter(
    (id) => assignment.submissions[id],
  ).length;

export function accessible(c, user) {
  return user.role === "admin"
    ? c.adminId === user.id
    : c.studentIds.includes(user.id);
}
export function courseWork(db, user, c) {
  if (!accessible(c, user)) return [];
  const groups = db.groups.filter((g) => g.courseId === c.id);
  const mine = groups.find((g) => g.members.includes(user.id));
  const list = db.assignments.filter((a) => a.courseId === c.id);
  const visible =
    user.role === "admin" ? forAdmin(list, user.id) : forStudent(list, user.id);
  return visible.map((a) => {
    const group = a.kind === "Group";
    const roster = group
      ? groups
      : db.users
          .filter((u) => a.studentIds.includes(u.id))
          .map(({ id, name }) => ({ id, name }));
    const count = submittedCount({ ...a, roster });
    const submission = a.submissions[group ? mine?.id : user.id];
    return {
      ...a,
      group,
      roster,
      count,
      submission,
      complete:
        user.role === "admin"
          ? count > 0 && count === roster.length
          : !!submission,
    };
  });
}
