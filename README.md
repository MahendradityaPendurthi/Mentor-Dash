# MentorDash

MentorDash helps mentors in college coding clubs keep track of their mentees' competitive programming(cp) progress. A mentor signs in, adds each mentee with their CodeChef and Codeforces usernames, and sees everyone's ratings, ranks and contest history in one place, without opening each profile separately.

**Live site:** https://mentor-dash-sable.vercel.app

![MentorDash dashboard](docs/screenshots/dashboard.png)

## What it is meant to do

Mentoring a group of competitive programmers usually means checking several profiles on several sites and remembering how each student was doing last month. MentorDash brings that together:

- **One list of mentees per mentor.** Each mentor has a private account and sees only their own mentees.
- **Up-to-date stats.** Ratings and contest results come straight from CodeChef and Codeforces each time you look (cached for 15 minutes), so nothing has to be entered by hand.
- **Progress over time.** A rating chart and the latest contests show whether a mentee is improving, so you know who needs attention.

## Features

### Sign in
Mentors sign up and sign in with Clerk, using email or Google.

![Sign-in page](docs/screenshots/sign-in.png)

### Dashboard
Totals at a glance (mentees, and how many have CodeChef or Codeforces profiles), plus the most recently added mentees. See the screenshot at the top.

### Mentee management
Add a mentee with their name and CodeChef and/or Codeforces username, search the list, and remove mentees after a confirmation.

![Mentees page](docs/screenshots/mentees.png)

### Stats for each mentee
- **CodeChef:** current and highest rating, stars, global and country rank, number of rated contests
- **Codeforces:** current and highest rating, title, number of rated contests
- A rating-over-time chart (hover for each contest's details) and the five most recent contests for each platform

![Mentee statistics page](docs/screenshots/mentee-stats.png)

### Works on phones
Every page adapts to small screens.

<img src="docs/screenshots/mobile.png" alt="Mentees page on a phone" width="300" />

*The screenshots use demo mentees linked to public CodeChef and Codeforces profiles.*

## What's new in this version

The first version (November 2025) was a React app built on Supabase. It had sign-in and a mentee list, but its stats pages were placeholders that showed no data. This version rebuilds it:

| | First version | This version |
|---|---|---|
| **Sign-in** | Supabase email and password | Clerk, with email or Google sign-in |
| **Database** | Supabase (hosted Postgres) | MySQL 8 locally; TiDB Cloud (MySQL-compatible) for the live site |
| **Backend** | None; the browser talked to Supabase directly | Express API that checks every request and only ever returns the signed-in mentor's own mentees |
| **CodeChef stats** | Placeholder text | Live rating, stars, ranks, rating chart and recent contests |
| **Codeforces stats** | Placeholder text | Live rating, title, rating chart and recent contests, from the official Codeforces API |
| **Design** | Basic layout | Redesigned pages, mentee search, a confirmation before removing a mentee, and a layout that works on phones |
| **Hosting** | Not deployed | Live on Vercel; every update to `main` redeploys automatically |
| **Reliability** | No tests | Automated tests for sign-in checks, input validation, mentors' data staying separate, and reading CodeChef pages |

## Tech stack

- **Frontend:** React, React Router, Tailwind CSS, Chart.js, Clerk
- **Backend:** Express (Node 22.18+), MySQL 8, Clerk, Cheerio
- **Stats sources:** the official Codeforces API, and CodeChef's public profile pages. CodeChef has no public API, so its stats are read from the page, and a CodeChef redesign can break them.
- **Hosting:** Vercel (site and API), TiDB Cloud Serverless (database)

## Run it locally

1. Run `npm install`.
2. Copy `.env.example` to `.env.local`.
3. Create an application at https://dashboard.clerk.com. Under **Configure → API keys**, copy the publishable and secret keys into `VITE_CLERK_PUBLISHABLE_KEY` and `CLERK_SECRET_KEY`.
4. Start MySQL 8 (on Windows, in an admin PowerShell: `Start-Service MySQL80`), and fill in the `DB_*` values.
5. Run `npm run db:setup` to create the database and table.
6. Run `npm run dev` and open http://127.0.0.1:5173.

Never commit `.env.local`. Anyone can sign up as a mentor unless you restrict sign-ups in the Clerk dashboard.

Other commands: `npm run typecheck`, `npm run lint`, and `npm test` (point `DB_*` at a disposable database first). `npm run build` followed by `npm start` serves the API and built site together on any Node host.

## Deploy to Vercel

The site and the API both run on Vercel: `api/index.ts` serves every `/api/*` request, and `vercel.json` sends every other path to the React app.

1. Create a MySQL-compatible database that Vercel can reach, for example a free TiDB Cloud Serverless cluster.
2. Put its connection details in `.env.production.local` (`DB_HOST`, `DB_PORT`, `DB_USER`, `DB_PASSWORD`, `DB_NAME`), then run `npm run db:setup:prod` to create the table.
3. In the Vercel project's environment variables (Production), set `VITE_CLERK_PUBLISHABLE_KEY`, `CLERK_SECRET_KEY`, the `DB_*` values, and `APP_ORIGIN` (the site's address, such as `https://mentor-dash-sable.vercel.app`).
4. Deploy with `npx vercel deploy --prod`, or connect the GitHub repository in Vercel so every push to `main` deploys.

Database connections always use TLS. Certificates are verified for remote hosts such as TiDB; `DB_SSL` overrides this (see `.env.example`).

## Future enhancements

- Performance comparisons across mentees
- Email notifications for mentors
- More than one mentor per mentee
- More platforms, such as LeetCode and AtCoder

## Copyright

© 2025 [MahendradityaPendurthi](https://www.linkedin.com/in/mahendraditya-pendurthi/). All rights reserved.
