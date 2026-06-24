# Greenfield School Management System

A role-based school management system built around the school's actual
committee charter — Principal, Vice Principal, School Coordinator,
Teachers' Association, Department Heads, and 11 student/staff clubs and
committees (Girls' Club, Student Council, Mini-media, Environmental,
Science & Tech, Anti-Corruption, Reading, Sports, etc.), plus School
Security and the Finance Officer.

The **Principal** is the only role that can create accounts for every
other role. Each role gets its own dashboard, sidebar navigation, and
profile describing its responsibilities — and every responsibility from
the charter is tracked as an assignable task on the **Tasks** page, with
status (Pending / In progress / Done) and an assignee.

## Getting started

Requires Node.js 18+.

```bash
npm install
npm run dev
```

Then open the printed local URL (typically `http://localhost:5173`).

## Demo logins

| Username      | Password       | Role              |
|----------------|----------------|-------------------|
| `principal`    | `principal123` | Principal         |
| `vprincipal`   | `password123`  | Vice Principal    |
| `coordinator`  | `password123`  | School Coordinator|
| `finance`      | `password123`  | Finance Officer   |
| `girlsclub`    | `password123`  | Girls' Club       |
| `security1`    | `password123`  | School Security (suspended — try this to see the suspended-account error) |

Sign in as `principal` to access **Accounts** in the sidebar and create
new accounts for any of the 16 roles.

## Project structure

```
src/
  components/
    layout/        Header, Sidebar, AppLayout (the shell every page sits inside)
    ui/             Button, Card, Badge, Input, Select, Icon, StatusPill — shared primitives
    auth/           CreateAccountModal (principal-only account creation)
    dashboard/      StatCard, CommitteeCard, TaskRow — dashboard-specific composites
  pages/
    Login.jsx
    Dashboard.jsx
    Committees.jsx     full charter directory, grouped by category
    Accounts.jsx       principal-only account management (create/suspend/delete)
    Tasks.jsx          every committee's responsibilities as assignable, trackable tasks
    Announcements.jsx
    Reports.jsx
    Profile.jsx
  context/
    AuthContext.jsx  login/logout, current user, account CRUD, permission helpers
    TaskContext.jsx  task state, status cycling, assignment, progress calculations
  data/
    roles.js   the 16 roles/committees, their category, icon, and responsibilities
    users.js   seed/demo accounts
    tasks.js   auto-generates one task per responsibility, for every role
  router/
    ProtectedRoute.jsx   redirects to /login if signed out; PrincipalRoute gates principal-only pages
  App.jsx        route definitions
  main.jsx       React entry point
```

## How task assignment works

Every responsibility line in `src/data/roles.js` becomes one task
(`src/data/tasks.js` builds this list automatically — add a responsibility
to a role and it shows up as a task with no further wiring needed).

- **Principal** sees every committee's tasks on the **Tasks** page, can
  click a task's status pill to cycle Pending → In progress → Done, and
  can open the assign menu to check off **any number of people** who hold
  that committee's role — a single task can be shared by multiple people.
- **Everyone else** sees only their own committee's tasks, both on their
  Dashboard and on the Tasks page, and can update status on their own
  tasks but cannot reassign them.
- Each task stores `assignedUserIds` (an array). `TaskContext` exposes
  `toggleAssignee(taskId, userId)` to add/remove one person at a time, and
  `setAssignees(taskId, userIds)` if you want to set the full list at once
  (e.g. from a "select all" control).

## Notes on this being a frontend-only demo

There is no backend here. Accounts, session state, tasks, and announcements
are persisted in the browser's `localStorage` so the demo survives refreshes
on the same device/browser.

- **Local-only data.** Clearing browser storage, using a different browser, or
  deploying to another device starts from the seed data again. To share data
  across users, wire the contexts up to a real API (e.g. swap the state
  setters for `fetch` calls to your backend).
- **Passwords are stored in plain text** in `src/data/users.js` and
  compared directly in `AuthContext.login`. This is fine for a local demo
  but must never ship to production — use a real backend with hashed
  passwords (e.g. bcrypt) and a proper session/JWT mechanism.
- **No database.** `src/data/users.js`, `src/data/tasks.js`, and browser
  storage are the demo "database." Replace with real API calls when you're
  ready.

## Extending it

- **Add a new committee/role:** add an entry to `ROLES` in `src/data/roles.js`
  with an `id`, `category`, `icon` (see the key list in
  `src/components/ui/Icon.jsx`), `summary`, and `responsibilities`. It will
  automatically appear in the Committees page, the role dropdown when
  creating accounts, and the login page's badge cluster.
- **Add a new page:** create a file in `src/pages/`, add a route in
  `src/App.jsx`, and add a nav entry in `NAV_SECTIONS` inside
  `src/components/layout/Sidebar.jsx`.
- **Restrict a page to specific roles:** wrap the route's element the same
  way `Accounts` is wrapped in `PrincipalRoute` inside `src/App.jsx`, or
  write a more general `RoleRoute` that takes an allowed-roles list.
