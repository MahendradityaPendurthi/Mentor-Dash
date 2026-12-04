# Mentor-Vision

A full-stack web application that lets mentors manage their mentees and follow their competitive programming progress on CodeChef and Codeforces. It is designed for college coding clubs, to make mentoring more data-driven and transparent.

**Live site:** https://mentor-dash-sable.vercel.app

## 🎯 Purpose

A central dashboard where mentors can:

- Sign in securely with Clerk
- Add mentees with their CodeChef and Codeforces usernames
- See each mentee's rating, rank and contest history
- Manage their mentee list (add, search, remove)

## 🔐 Features

### 👨‍🏫 Mentor dashboard
- Sign in and sign up with Clerk
- Totals at a glance: mentees, and how many have CodeChef or Codeforces profiles
- Recently added mentees

### 🧑‍🎓 Mentee management
- Add mentees by name, CodeChef username and Codeforces username
- Search the list, and remove mentees after a confirmation
- Each mentor sees only their own mentees

### 📊 Stats for each mentee
- **CodeChef:** current and highest rating, stars, global and country rank, contest count
- **Codeforces:** current and highest rating, title, contest count
- A rating-over-time chart and the five most recent contests for each platform

<img width="1166" height="730" alt="Screenshot 2025-11-10 185009" src="https://github.com/user-attachments/assets/a71d2f69-8531-4e80-815d-5adddd23f43b" />
<img width="1320" height="576" alt="Screenshot 2025-11-10 185059" src="https://github.com/user-attachments/assets/7868ef03-1a4d-49be-8ad7-6d9b7c127a0b" />
<img width="665" height="532" alt="Screenshot 2025-11-10 185419" src="https://github.com/user-attachments/assets/e857f3d3-bb1e-4a45-803a-6ad7cae4fe34" />

## 🏗️ Tech stack

- **Frontend:** React, React Router, Tailwind CSS, Chart.js, Clerk
- **Backend:** Express (Node 22.18+), MySQL 8, Clerk, Cheerio
- **Stats:** the official Codeforces API, and CodeChef's public profile pages. CodeChef has no public API, so its stats are read from the page, and a CodeChef redesign can break them.
- **Hosting:** Vercel (site and API), TiDB Cloud Serverless (MySQL-compatible database)

## 🚀 Run it locally

1. Run `npm install`.
2. Copy `.env.example` to `.env.local`.
3. Create an application at https://dashboard.clerk.com. Under **Configure → API keys**, copy the publishable and secret keys into `VITE_CLERK_PUBLISHABLE_KEY` and `CLERK_SECRET_KEY`.
4. Start MySQL 8 (on Windows, in an admin PowerShell: `Start-Service MySQL80`), and fill in the `DB_*` values.
5. Run `npm run db:setup` to create the database and table.
6. Run `npm run dev` and open http://127.0.0.1:5173.

Never commit `.env.local`. Anyone can sign up as a mentor unless you restrict sign-ups in the Clerk dashboard.

Other commands: `npm run typecheck`, `npm run lint`, and `npm test` (point `DB_*` at a disposable database first). `npm run build` followed by `npm start` serves the API and built site together on any Node host.

## ☁️ Deploy to Vercel

The site and the API run on Vercel: `api/index.ts` serves every `/api/*` request, and `vercel.json` routes everything else to the React app.

1. Create a MySQL-compatible database that Vercel can reach, for example a free TiDB Cloud Serverless cluster.
2. Put its connection details in `.env.production.local` (`DB_HOST`, `DB_PORT`, `DB_USER`, `DB_PASSWORD`, `DB_NAME`), then run `npm run db:setup:prod` to create the table.
3. In the Vercel project's environment variables (Production), set `VITE_CLERK_PUBLISHABLE_KEY`, `CLERK_SECRET_KEY`, the `DB_*` values, and `APP_ORIGIN` (the site's address, such as `https://mentor-dash-sable.vercel.app`).
4. Deploy with `npx vercel deploy --prod`.

Database connections always use TLS. Certificates are verified for remote hosts such as TiDB; `DB_SSL` overrides this (see `.env.example`).

## 💡 Future enhancements

- Performance comparison charts across mentees
- Email notifications for mentors
- Support for multiple mentors per mentee

## © Copyright

© 2025 [MahendradityaPendurthi](https://www.linkedin.com/in/mahendraditya-pendurthi/). All rights reserved.
