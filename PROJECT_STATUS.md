# Joineazy Round 2 handover

## Compact layout update

The header now includes course navigation. Forms, course cards, group panels and assignment rows use tighter spacing. Chromium checked 11 views including registration, course creation, assignment dialogs, both roles and long unbroken names at 320, 375, 640, 768, 1024 and 1366 pixels. No page-level horizontal overflow was detected. Screenshots in docs use the local root build and fictional fixtures. All 15 tests, lint and both production builds passed.

## Group management update

The creator serves as group admin. utils/groups.js checks course enrollment, leader authority and consent. Students request or withdraw, leaders approve or decline, and invitees accept or decline. Joining or creating clears other pending entries for that student in the course. Removing a member clears their role and access to group history without deleting the group confirmation. Custom roles are labels only. Existing groups default to empty pending lists and role maps.

Latest verification passed 15 Node tests, lint and the production build. Chromium exercised creation, invitation, request approval, role editing, invitation acceptance and removal with refresh. Checked the team panel at 375, 768 and 1366 pixels.

## Course management update

Fresh profiles and new accounts start without courses. Existing saved courses remain intact. Courses.jsx and admin/CourseDialog.jsx handle creating, editing, enrolling and confirming deletion. actions.changeCourse scopes names and writes to the owning professor. Empty enrollment is allowed before publishing. Enrollment edits preserve individual rosters and group membership, rejecting changes that would orphan either. Group assignments follow enrollment. Deletion cascades to that course's groups, assignments and acknowledgements. Empty lists persist across refresh.

Previous checks passed npm test (13/13), lint and the root production build. Chromium exercised course creation, renaming, enrollment, assignment creation and editing, student confirmation, professor progress, both deletion flows and refresh. The earlier browser checks below describe the previous populated demo.

## Scope and state

The internship brief calls for responsive professor and student dashboards, mock registration and login, course isolation, timed assignments, external OneDrive submissions and auditable individual and group acknowledgements. Implemented locally on main. No commit, push, hosted deployment, visibility change or Firebase work was performed during the upgrade.

Round 1 used a flat assignment list per account, a sessionStorage ID, Google Drive or Docs URLs, date-only deadlines and optional student links. Round 2 moves the application into frontend, adds registration and persistent mock sessions, inserts a course overview before the existing dashboards, adds group creation and joining, replaces the link workflow and counts acknowledgements by assignment type. It keeps the seven demo users, six sample assignments, original branding, roster editing, filters, sorting, dialogs and deletion. Accessibility audit is now group work. Five new Node cases supplement the six adapted regressions.

## Directory map
```text
README.md, PROJECT_STATUS.md
.github/workflows/pages.yml
docs/  team.png, empty.png, login.png, courses.png, dashboard.png, groups.png, member.png
frontend/
  package.json, package-lock.json, vite.config.js, .oxlintrc.json, index.html
  public/  favicon.svg, study.svg
  src/
    main.jsx, App.jsx, index.css
    pages/  Login, Courses, AdminDashboard, StudentDashboard
    components/
      layout/  DashboardHeader
      common/  AssignmentDetails, AssignmentList, Modal, ProgressBar, StatusBadge
      admin/   AdminAssignmentCard, AssignmentForm, CourseDialog, StudentRoster
      student/ StudentAssignmentCard, Groups
    context/  AppContext.jsx, useApp.js, useNow.js
    data/     seedData.js
    utils/    actions.js, auth.js, dates.js, groups.js, selectors.js, storage.js, validation.js
  tests/dashboard.test.js
```

## Control flow

- index.html supplies initial loading text. main mounts React StrictMode and imports the local font and Tailwind theme. App keys the main view by account, gates anonymous users and chooses a dashboard by the stored account role. Navigation uses state, so refresh opens My courses and requires no hosting rewrites.
- Login renders sign-in and registration modes with the same illustrated shell. auth normalizes email, rejects duplicates and checks role, name and password. Registration automatically signs in. The internal professor role remains admin. Enrollment is explicit.
- AppContext initializes storage once, manages account, selected course, warnings and toast messages. useApp reads it. selectors filters courses and builds assignment views. Courses summarizes those views. DashboardHeader shows the current identity. AdminDashboard and StudentDashboard supply role-specific actions and cards to AssignmentList.
- AssignmentList handles search, status and sorting. AssignmentDetails uses dates and useNow to check deadlines every 15 seconds. Times display in the local timezone. Pending includes overdue. Modal uses the native dialog element. StatusBadge and ProgressBar supply text alongside visual indicators.
- AssignmentForm collects OneDrive URL, local datetime, instructions, type and recipients. AdminAssignmentCard coordinates editing, deletion and StudentRoster filters. StudentAssignmentCard opens a final confirmation. Groups displays course membership and the create/join modal.
- actions.update receives the database, actor ID and action, looks up the account and course, checks access, constructs a replacement state and validates it. Denied operations return the existing object. The provider saves accepted updates and triggers feedback. validation checks stored records, relationships, membership and HTTPS hosts. seedData defines course examples relative to first launch.

## Persistence contract

localStorage key `joineazy.round2` stores a JSON object with four arrays.

| Collection | Fields and relationships |
| --- | --- |
| users | id, name, email, role, password for registrations. Demo records use Class123. |
| courses | id, name, adminId referencing the professor, studentIds for enrollment |
| groups | id, courseId, name, leader student ID, members including leader, optional requests and invites (student IDs), roles (student ID to title) |
| assignments | id, courseId, adminId, title, description, dueDate (local YYYY-MM-DDTHH:mm), driveLink, kind, studentIds, submissions |

localStorage key `joineazy.session` holds a deterministic unsigned JWT-style header and payload with sub and role. Restore compares the token with those derived from the directory. A legacy sessionStorage ID under that name is promoted when no local token exists. Logout clears both session locations and navigation state. No expiry or server verification exists.

When the new database is absent, storage.initialize reads `joineazy.assignments`. It keeps the original key, imports old records as individual assignments in owner-specific legacy courses, uses 23:59 deadlines, retains submittedAt values and drops student URLs from the new copy. Old professor links become OneDrive home placeholders. Replace these through Edit. Only owners with previous work get legacy courses. Examples remain as test fixtures. Invalid data produces a temporary dataset and warning without overwriting the source. Failed writes leave changes in memory. For clean verification use a fresh private browser session.

## Counting and permissions

A professor sees owned courses. Students see enrolled courses and individual assignments targeting them, plus all group tasks there. The same course access check gates writes. Individual submissions map student IDs to ISO submittedAt values. Removal from the assignment hides the acknowledgement and excludes it from counts. Reassignment restores it. Duplicate writes are ignored. Deleting an assignment deletes its history.

Group submissions use group IDs in the assignment's submissions object. The type cannot change on edit. The current course groups determine eligibility independently of the stored studentIds snapshot. Membership is unique per course, with leader-managed removal and no leadership transfer. The creator is the permanent leader, so the group record supplies the acknowledging name. Joining inherits all group history. Only that leader can create the timestamp. Creating a group increases the denominator for every group assignment in that course. A zero-group task is pending at 0%. Ungrouped students can see and join but cannot confirm.

For each assignment the professor count is the number of current roster IDs with a timestamp. Progress rounds count divided by total to a whole percentage. Course cards count complete assignments. Professor completion requires a nonempty fully acknowledged roster. Student completion looks up only the current individual or group key. Filters leave totals unchanged.

## Earlier verification before course management

- Node 22.22.1. Clean temporary install with npm ci --ignore-scripts using the relocated package files succeeded. npm test passed 11 of 11. npm run lint finished without diagnostics. npm run build and npm run build -- --base=/joineazy-assignment-dashboard/ both passed. The final frontend/dist is the root build.
- Tests cover the six original areas plus registration, course ownership and creation, group authority and shared timestamps, joining and creation, persistence and migration. Run from frontend.
- Temporary Playwright checks served both static builds under their intended paths. Chromium exercised Sharma, Sara joining Pixel Club, Aman confirming individual and group tasks, refresh, Priya seeing the leader timestamp, and Sharma seeing 4/5 and 1/2. Registered a professor, created, edited and deleted an assignment and signed in again. Checked page width at 375, 768 and 1366 pixels and saved desktop captures in docs. The browser script was temporary and is outside npm test. No live host or physical phone verification.

## Release and next work

1. Review the diff and screenshots. In the existing Vercel project set frontend as Root Directory, Vite as Framework Preset, Node 22.x, npm ci, npm run build and dist. No secrets. Keep main as production branch.
2. Confirm GitHub Pages uses GitHub Actions. The workflow caches frontend/package-lock.json, runs commands inside frontend and uploads frontend/dist with the repository base path. Vite defaults to / on Vercel.
3. Commit and push when ready. Check both deployments and run the README walkthrough in separate fresh sessions. Record the demo. Existing URLs are linked in README.
4. Known limitations include plaintext demo passwords, editable local data, no cross-device sync, possible competing tab writes, no upload verification and no Microsoft API. Use fictional data only. Future work could add committed browser tests, real server permissions and explicit enrollment and membership history if required.
