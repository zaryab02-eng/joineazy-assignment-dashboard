# Joineazy · Assignment & Review Dashboard

Round 2 of a frontend internship project. Professors publish coursework and track acknowledgements by student or group. Students upload outside the dashboard through OneDrive and confirm here.

[Existing Vercel demo](https://joineazy-assignment-dashboard-weld.vercel.app/) · [GitHub Pages mirror](https://zaryab02-eng.github.io/joineazy-assignment-dashboard/) · [Engineering handover](PROJECT_STATUS.md)

The screenshots show local Round 2 builds. The hosted version depends on the latest deployment.

![Fresh professor dashboard](docs/empty.png)

![Professor course overview](docs/courses.png)

## Run on Ubuntu

Install Node.js 22.12 or newer with npm. From the repository root run

```sh
cd frontend
npm ci
npm run dev
```

Open the local URL printed by Vite. Use localhost or HTTPS for browser UUID support. No API keys or environment variables are needed.

## Demo accounts

Choose an email under **Demo accounts** and enter **Class123**. Use the same browser profile and site throughout. Fresh profiles start with no courses. The roles below illustrate a possible setup.

| Email | Role in the demo |
| --- | --- |
| sharma.teacher@demo.test | Professor for Web Design and JavaScript |
| iyer.teacher@demo.test | Professor for Database Systems |
| aman.student@demo.test | Pixel Club leader in Web Design |
| priya.student@demo.test | Pixel Club member |
| sara.student@demo.test | Ungrouped student |
| rahul.student@demo.test | Studio Blue leader |
| vikram.student@demo.test | Studio Blue member |

![Sign-in and account picker](docs/login.png)

**Register a new account** accepts a name, role, unique email and password of eight or more characters. Use invented details and a throwaway password. Registration creates only an account. Professors manage enrollment through **Edit course**. Previously saved courses remain available until their owner deletes them.

## Try the two workflows

![Group leader managing members and custom roles](docs/team.png)

1. As Sharma, choose **New course**, enter Web Design and enroll Aman, Priya and Sara. Save, then try **Edit course** to rename or change enrollment. Empty courses are allowed. Enroll at least one student before publishing.
2. Open Web Design. Choose **New assignment** and enter a title, instructions, deadline and HTTPS OneDrive URL. Create Responsive portfolio as Individual for all three students and Accessibility audit as Group. Try editing the instructions.
3. As Aman, open Web Design and create Pixel Club. As Priya, request to join. As Aman, accept Priya’s request, choose Edit role and enter Designer. Invite Sara. She can accept or decline from the course group dialog.
4. As Aman, confirm both assignments after submitting externally. As Priya, check that the group acknowledgement shows Aman’s name and time.
5. As Sharma, verify 1 of 3 students and 1 of 1 groups. Iyer should see no courses on a fresh profile. Use the trash icon to delete an assignment or, from My courses, delete the course and all its records after confirmation.

Students on individual rosters or in groups must stay enrolled until those dependencies are removed. Group work requires a nonempty enrollment. The screenshots use populated sample data to illustrate both roles.

![Professor roster and progress](docs/dashboard.png)
![Sara choosing a group](docs/groups.png)
![Priya viewing the leader acknowledgement](docs/member.png)

## How it works

React 19 and Context share course data. Vite 8 builds the site. Tailwind CSS 4, Lucide, bundled DM Sans and the original study illustration keep both roles visually consistent. Cards stack on narrow screens. Native dialogs handle confirmation and Escape. Status text accompanies color and icons.

- Course completion counts finished assignments. For professors each requires at least one eligible recipient and all acknowledgements. For students it requires their own or their group's confirmation.
- Individual roster edits preserve earlier confirmations but count current recipients only. Assignment type stays fixed after creation.
- Each student can create or join one group per course. The creator manages invitations, requests, custom role labels and member removal. Members lose group credit on removal but stay enrolled. Only the creator can administer or acknowledge regardless of role labels. Joining inherits group history. Future groups count toward existing group work. Only the leader can confirm. Ungrouped students appear separately.
- Deadlines follow the browser’s local clock. Late acknowledgements are allowed. Link validation cannot verify permissions, file uploads or timestamps from Microsoft.

## Repository layout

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

## Check and deploy

From frontend run

```sh
npm test
npm run lint
npm run build
npm run preview
```

The Node suite covers 15 scenarios. Preview serves the production build. Stop preview with Ctrl+C.

- In the existing Vercel project set Root Directory to **frontend**, Framework Preset to **Vite**, Install Command to **npm ci**, Build Command to **npm run build** and Output Directory to **dist**. Use main and Node 22.x. Save before pushing.
- In GitHub Pages select GitHub Actions. A push to main runs install, tests, lint and `npm run build -- --base=/joineazy-assignment-dashboard/` inside frontend and publishes frontend/dist. Check both URLs in fresh browser sessions for registration, course cards and group work.

## Local data and limitations

This is a browser simulation. Registered passwords are stored in plain text and the JWT-style session is unsigned. Anyone with browser access can inspect or change data. Production use would require server authentication, access checks and shared storage. Separate sites and profiles do not synchronize. Concurrent tabs can overwrite changes.

First launch imports readable Round 1 assignments into separate courses, preserving confirmations and replacing old links with OneDrive home. The original localStorage key remains intact. To inspect fresh examples without disturbing your data, use a new private session.

[Original development history](https://github.com/zaryab02-eng/Projects/commit/84dda49eb0289c4a32d1e0f570b5ff40f18b59e5)

AI tools assisted with implementation, test creation, browser verification and documentation.
