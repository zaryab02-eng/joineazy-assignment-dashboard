import { validStore } from "./validation.js";

export function prunePending(group, keep) {
  return {
    ...group,
    requests: (group.requests ?? []).filter(keep),
    invites: (group.invites ?? []).filter(keep),
  };
}
export function updateGroup(db, course, actor, { type, id, target, name }) {
  const local = db.groups.filter((g) => g.courseId === course.id);
  const available = (student) =>
    course.studentIds.includes(student) &&
    !local.some((g) => g.members.includes(student));
  const original = local.find((g) => g.id === id);
  let joined;
  let changed;
  if (type === "start") {
    const title = name?.trim();
    if (
      !available(actor) ||
      !title ||
      local.some((g) => g.name.toLowerCase() === title.toLowerCase())
    )
      return db;
    changed = {
      id,
      courseId: course.id,
      name: title,
      leader: actor,
      members: [actor],
    };
    joined = actor;
  } else {
    if (!original) return db;
    const {
      leader,
      members,
      requests = [],
      invites = [],
      roles = {},
    } = original;
    changed = { ...original };
    const free = (student) =>
      available(student) &&
      !requests.includes(student) &&
      !invites.includes(student);
    if (type === "request" && free(actor))
      changed.requests = [...requests, actor];
    else if (type === "withdraw" && requests.includes(actor))
      changed.requests = requests.filter((s) => s !== actor);
    else if (
      type === "acceptInvite" &&
      invites.includes(actor) &&
      available(actor)
    )
      joined = actor;
    else if (type === "decline" && invites.includes(actor))
      changed.invites = invites.filter((s) => s !== actor);
    else if (actor === leader && target !== leader) {
      if (type === "invite" && free(target))
        changed.invites = [...invites, target];
      else if (type === "revoke" && invites.includes(target))
        changed.invites = invites.filter((s) => s !== target);
      else if (
        type === "approve" &&
        requests.includes(target) &&
        available(target)
      )
        joined = target;
      else if (type === "reject" && requests.includes(target))
        changed.requests = requests.filter((s) => s !== target);
      else if (members.includes(target) && ["role", "remove"].includes(type)) {
        changed.roles = { ...roles };
        delete changed.roles[target];
        if (type === "remove")
          changed.members = members.filter((s) => s !== target);
        else {
          const title = name?.trim();
          if (
            typeof title !== "string" ||
            title.length > 40 ||
            /^(leader|admin|group leader|group admin)$/i.test(title)
          )
            return db;
          if (title) changed.roles[target] = title;
        }
      } else return db;
    } else return db;
    if (joined) changed.members = [...members, joined];
  }
  const groups = original
    ? db.groups.map((g) => (g === original ? changed : g))
    : [...db.groups, changed];
  const next = {
    ...db,
    groups: groups.map((g) =>
      joined && g.courseId === course.id
        ? prunePending(g, (s) => s !== joined)
        : g,
    ),
  };
  return validStore(next) ? next : db;
}
