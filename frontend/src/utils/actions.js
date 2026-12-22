import { accessible } from "./selectors.js";
import { validStore } from "./validation.js";
export function update(db, actorId, action) {
  const user = db.users.find((u) => u.id === actorId);
  const { type, id, courseId, fields } = action;
  const course = db.courses.find((c) => c.id === courseId);
  if (["addCourse", "editCourse", "deleteCourse"].includes(type))
    return changeCourse(db, user, course, action);
  if (!user || !course || !accessible(course, user)) return db;
  const list = db.assignments;
  const a = list.find((item) => item.courseId === courseId && item.id === id);
  const groups = db.groups.filter((g) => g.courseId === courseId);
  const mine = groups.find((g) => g.members.includes(user.id));
  const replace = (item) => list.map((row) => (row === a ? item : row));
  let assignments;
  if (user.role === "admin") {
    if (type === "delete" && a) assignments = list.filter((row) => row !== a);
    else if (type === "create" || type === "edit") {
      if (type === "edit" && (!a || fields.kind !== a.kind)) return db;
      const { kind, title, description, driveLink, dueDate } = fields;
      const item = {
        id,
        courseId,
        adminId: user.id,
        kind,
        title,
        description,
        driveLink,
        dueDate,
        studentIds: kind === "Group" ? course.studentIds : fields.studentIds,
        submissions: a?.submissions ?? {},
      };
      assignments = type === "create" ? [item, ...list] : replace(item);
    } else return db;
  } else if (type === "submit" && a) {
    const group = a.kind === "Group";
    if (group ? mine?.leader !== user.id : !a.studentIds.includes(user.id))
      return db;
    const key = group ? mine.id : user.id;
    if (a.submissions[key]) return db;
    assignments = replace({
      ...a,
      submissions: {
        ...a.submissions,
        [key]: { submittedAt: new Date().toISOString() },
      },
    });
  } else if (!mine && ["start", "join"].includes(type)) {
    const name = action.name?.trim();
    if (
      type === "start" &&
      (!name || groups.some((g) => g.name.toLowerCase() === name.toLowerCase()))
    )
      return db;
    if (type === "join" && !groups.some((g) => g.id === id)) return db;
    const next = {
      ...db,
      groups:
        type === "start"
          ? [
              ...db.groups,
              { id, name, courseId, leader: user.id, members: [user.id] },
            ]
          : db.groups.map((g) =>
              g.id === id ? { ...g, members: [...g.members, user.id] } : g,
            ),
    };
    return validStore(next) ? next : db;
  } else return db;
  const next = { ...db, assignments };
  return validStore(next) ? next : db;
}

function changeCourse(db, user, course, { type, courseId, name, studentIds }) {
  if (user?.role !== "admin") return db;
  const creating = type === "addCourse";
  if (creating ? course : course?.adminId !== user.id) return db;
  const outside = (row) => row.courseId !== courseId;
  if (type === "deleteCourse")
    return {
      ...db,
      courses: db.courses.filter((c) => c !== course),
      groups: db.groups.filter(outside),
      assignments: db.assignments.filter(outside),
    };
  const title = name?.trim();
  if (
    !title ||
    db.courses.some(
      (c) =>
        c !== course &&
        c.adminId === user.id &&
        c.name.toLowerCase() === title.toLowerCase(),
    )
  )
    return db;
  const item = { id: courseId, name: title, adminId: user.id, studentIds };
  const next = {
    ...db,
    courses: creating
      ? [item, ...db.courses]
      : db.courses.map((c) => (c === course ? item : c)),
    assignments: db.assignments.map((a) =>
      !outside(a) && a.kind === "Group" ? { ...a, studentIds } : a,
    ),
  };
  // Reject changes that would orphan a member or an individual assignment.
  return validStore(next) ? next : db;
}
