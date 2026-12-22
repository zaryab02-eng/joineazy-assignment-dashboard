import test from "node:test";
import assert from "node:assert/strict";
import { seedAssignments as list, users } from "../src/data/seedData.js";
import {
  forAdmin,
  forStudent,
  submittedCount,
} from "../src/utils/selectors.js";
import { update } from "../src/utils/actions.js";
import { validAssignments, isDriveUrl } from "../src/utils/validation.js";
const [owner, other, aman, priya, rahul] = users;
const assignment = list[1];
const id = assignment.id;
import { seed, initialize, key, save } from "../src/utils/storage.js";
import {
  register,
  rememberAccount,
  currentAccount,
} from "../src/utils/auth.js";
import { courseWork } from "../src/utils/selectors.js";
function updateAssignments(assignments, user, action) {
  return update({ ...seed, assignments }, user.id, {
    ...action,
    courseId: "code",
  }).assignments;
}
test("each account sees only its assignments", () => {
  assert.ok(forAdmin(list, owner.id).includes(assignment));
  assert.ok(!forAdmin(list, other.id).includes(assignment));
  assert.ok(forStudent(list, aman.id).includes(assignment));
  assert.ok(!forStudent(list, rahul.id).includes(assignment));
});
test("other accounts cannot modify the assignment", () => {
  for (const type of ["edit", "delete"])
    for (const user of [other, aman])
      assert.deepEqual(
        updateAssignments(list, user, {
          type,
          id,
          fields: { title: "changed" },
        }),
        list,
      );
});
test("only assigned students can confirm, once", () => {
  const submit = { type: "submit", id, timestamp: new Date().toISOString() };
  for (const user of [rahul, aman, owner])
    assert.deepEqual(updateAssignments(list, user, submit), list);
  const next = updateAssignments(list, priya, submit);
  assert.equal(submittedCount(next[1]), 2);
  assert.deepEqual(
    updateAssignments(next, priya, {
      ...submit,
      url: "https://onedrive.live.com/",
    }),
    next,
  );
});
test("editing the roster preserves history and counts current students only", () => {
  const edited = updateAssignments(list, owner, {
    type: "edit",
    id,
    fields: { ...assignment, studentIds: [priya.id] },
  });
  assert.equal(submittedCount(edited[1]), 0);
  assert.deepEqual(edited[1].submissions, assignment.submissions);
  assert.ok(
    !updateAssignments(edited, owner, { type: "delete", id }).some(
      (a) => a.id === id,
    ),
  );
});
test("invalid storage and spoofed links are rejected", () => {
  assert.ok(validAssignments(list, users));
  for (const invalid of [
    null,
    {},
    [null],
    [{ ...assignment, studentIds: [] }],
    [assignment, assignment],
  ])
    assert.equal(validAssignments(invalid, users), false);
  assert.ok(isDriveUrl("https://1drv.ms/example"));
  for (const url of [
    "http://onedrive.live.com",
    "https://onedrive.live.com.example.org",
    "javascript:alert(1)",
  ])
    assert.equal(isDriveUrl(url), false);
});

import { authenticate, demoPassword, accounts } from "../src/utils/auth.js";
test("issued teacher and student emails open their assigned roles", () => {
  for (const account of accounts) {
    const role = account.email.includes(".teacher@") ? "admin" : "student";
    assert.equal(authenticate(account.email, demoPassword).role, role);
    assert.equal(authenticate(account.email, "wrong"), null);
  }
  assert.equal(authenticate("unknown.teacher@demo.test", demoPassword), null);
});
test("registration validates and normalizes email", () => {
  const input = {
    name: "Jia",
    email: "JIA@example.test",
    password: "Demo1234",
    role: "student",
  };
  for (const bad of [
    { name: " " },
    { email: "bad" },
    { password: "short" },
    { role: "root" },
    { email: accounts[0].email.toUpperCase() },
  ])
    assert.throws(() => register(accounts, { ...input, ...bad }));
  const u = register(accounts, input);
  assert.equal(authenticate("jia@example.test", input.password, [u]), u);
});
test("owner creates and edits only within course", () => {
  const action = {
    type: "create",
    courseId: "code",
    fields: assignment,
    id: "new",
  };
  assert.equal(update(seed, other.id, action), seed);
  assert.equal(
    update(seed, owner.id, {
      ...action,
      fields: { ...assignment, studentIds: ["s3"] },
    }),
    seed,
  );
  const next = update(seed, owner.id, action);
  assert.equal(next.assignments[0].id, "new");
  assert.deepEqual(next.assignments[0].submissions, {});
  assert.equal(
    update(next, owner.id, {
      ...action,
      type: "edit",
      fields: { ...assignment, title: "Updated" },
    }).assignments[0].title,
    "Updated",
  );
  assert.deepEqual(courseWork(seed, other, seed.courses[0]), []);
  assert.deepEqual(courseWork(seed, rahul, seed.courses[1]), []);
});
const audit = (db, u) =>
  courseWork(db, u, seed.courses[0]).find((a) => a.id === "audit");
const acknowledge = { type: "submit", courseId: "web", id: "audit" };
test("only leader can acknowledge, members share timestamp", () => {
  for (const id of ["s2", "s4", "a2"])
    assert.equal(update(seed, id, acknowledge), seed);
  const next = update(seed, "s1", acknowledge);
  assert.equal(update(next, "s1", acknowledge), next);
  assert.ok(Date.parse(audit(next, priya).submission.submittedAt));
  assert.equal(audit(next, aman).submission, audit(next, priya).submission);
  assert.equal(audit(next, owner).count, 1);
  assert.equal(audit(next, owner).roster.length, 2);
  assert.equal(audit(next, rahul).submission, undefined);
});
test("course membership gates groups, joining inherits history, creation changes denominator", () => {
  const join = { type: "request", courseId: "web", id: "g1" };
  assert.equal(update(seed, "s2", join), seed);
  assert.equal(update(seed, "s4", { ...join, courseId: "code" }), seed);
  const pending = update(update(seed, "s1", acknowledge), "s4", join);
  assert.ok(!audit(pending, users[5]).complete);
  const next = update(pending, "s1", {
    ...join,
    type: "approve",
    target: "s4",
  });
  assert.ok(audit(next, users[5]).complete);
  const created = update(seed, "s4", {
    ...join,
    id: "new",
    type: "start",
    name: "Orbit",
  });
  assert.equal(audit(created, owner).roster.length, 3);
  assert.equal(audit(update(created, "s4", acknowledge), owner).count, 1);
  assert.equal(update(created, "s4", join), created);
});
test("refresh, session migration, logout and invalid storage", () => {
  function storage() {
    const map = new Map();
    return {
      getItem: (k) => map.get(k) ?? null,
      setItem: (k, v) => map.set(k, v),
      removeItem: (k) => map.delete(k),
    };
  }
  Object.defineProperty(globalThis, "localStorage", {
    value: storage(),
    configurable: true,
  });
  Object.defineProperty(globalThis, "sessionStorage", {
    value: storage(),
    configurable: true,
  });
  sessionStorage.setItem("joineazy.session", "s1");
  assert.equal(currentAccount(accounts).id, "s1");
  assert.equal(currentAccount(accounts).id, "s1");
  const next = update(seed, "s1", acknowledge);
  save(key, next);
  rememberAccount(null);
  assert.equal(currentAccount(accounts), null);
  assert.deepEqual(initialize().data, next);
  localStorage.setItem(key, "broken");
  assert.ok(initialize().error);
  assert.equal(localStorage.getItem(key), "broken");
  localStorage.removeItem(key);
  save("joineazy.assignments", [{ ...assignment, dueDate: "2026-01-01" }]);
  assert.equal(initialize().data.assignments[0].dueDate, "2026-01-01T23:59");
});

test("fresh accounts start empty and only owners manage courses", () => {
  localStorage.removeItem(key);
  localStorage.removeItem("joineazy.assignments");
  const empty = initialize().data;
  assert.deepEqual(empty.courses, []);
  const add = {
    type: "addCourse",
    courseId: "studio",
    name: "Studio",
    studentIds: [],
  };
  assert.equal(update(empty, "s1", add), empty);
  const made = update(empty, "a1", add);
  assert.equal(made.courses.length, 1);
  assert.equal(update(made, "a1", { ...add, courseId: "copy" }), made);
  const edit = {
    ...add,
    type: "editCourse",
    name: "Sketching",
    studentIds: ["s1"],
  };
  assert.equal(update(made, "a2", edit), made);
  const edited = update(made, "a1", edit);
  assert.equal(edited.courses[0].name, "Sketching");
  const cleared = update(edited, "a1", {
    type: "deleteCourse",
    courseId: "studio",
  });
  save(key, cleared);
  assert.deepEqual(initialize().data, empty);
});
test("course deletion is scoped and enrollment cannot orphan records", () => {
  const del = { type: "deleteCourse", courseId: "web" };
  assert.equal(update(seed, "a2", del), seed);
  assert.equal(
    update(seed, "a1", {
      ...del,
      type: "editCourse",
      name: "Test",
      studentIds: ["s1"],
    }),
    seed,
  );
  const next = update(seed, "a1", del);
  assert.equal(next.groups.length, 0);
  assert.deepEqual(
    next.assignments.map((a) => a.id),
    ["js", "sql"],
  );
});
test("leader approves requests, labels and removes members without changing group history", () => {
  const act = (db, actor, type, name) =>
    update(db, actor, { type, name, id: "g1", target: "s4", courseId: "web" });
  const pending = act(seed, "s4", "request");
  assert.equal(act(pending, "s2", "approve"), pending);
  assert.equal(act(pending, "s4", "request"), pending);
  assert.deepEqual(act(pending, "s1", "reject").groups[0].requests, []);
  const joined = act(pending, "s1", "approve");
  assert.equal(act(joined, "s4", "role", "Designer"), joined);
  const labeled = act(joined, "s1", "role", "Designer");
  assert.equal(labeled.groups[0].roles.s4, "Designer");
  assert.equal(update(labeled, "s4", acknowledge), labeled);
  const done = update(labeled, "s1", acknowledge);
  assert.equal(act(done, "s2", "remove"), done);
  const removed = act(done, "s1", "remove");
  assert.equal(removed.groups[0].roles.s4, undefined);
  assert.ok(!audit(removed, users[5]).complete);
  assert.equal(audit(removed, owner).count, 1);
});
test("invites require consent and joining clears competing requests", () => {
  const invite = { type: "invite", id: "g1", target: "s4", courseId: "web" };
  assert.equal(update(seed, "s2", invite), seed);
  assert.equal(update(seed, "s1", { ...invite, target: "s3" }), seed);
  const invited = update(seed, "s1", invite);
  assert.deepEqual(invited.groups[0].invites, ["s4"]);
  for (const [actor, type] of [
    ["s1", "revoke"],
    ["s4", "decline"],
  ])
    assert.deepEqual(
      update(invited, actor, { ...invite, type }).groups[0].invites,
      [],
    );
  const pending = update(invited, "s4", {
    type: "request",
    id: "g2",
    courseId: "web",
  });
  const joined = update(pending, "s4", { ...invite, type: "acceptInvite" });
  assert.ok(joined.groups[0].members.includes("s4"));
  assert.deepEqual(joined.groups[1].requests, []);
});
