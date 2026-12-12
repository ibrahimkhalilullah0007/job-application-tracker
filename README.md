# Job Application Tracker

A focused job search tracker built by Ibrahim Khalil Ullah as a portfolio project in December 2026. It keeps saved roles, live applications, interviews and offers in one calm pipeline with a dated next step for every record.

Live demo: https://job-application-tracker-umber-nine.vercel.app

Source code: https://github.com/ibrahimkhalilullah0007/job-application-tracker

## What it does

Each application records the company, role, stage, priority, salary range, applied date, next step, location, work type and source. A board view shows all six stages side by side, cards move by drag and drop or by button, and a list view pairs the same records with a detail panel. Every number on the page is computed live from the records, so the dashboard always tells the truth about the pipeline.

## Key features

1. Six stage pipeline covering Saved, Applied, Screening, Interview, Offer and Closed, with drag and drop cards plus move back and move forward buttons.
2. Dashboard header with total tracked, applications sent, screening, interview and offer counts, each with its conversion rate.
3. Conversion funnel chart and an interview rate table grouped by application source.
4. Weekly activity chart showing applications sent and next steps due for each of the last seven days.
5. Reminders panel that highlights overdue steps, steps due today and steps due within three days.
6. Search across company, role, place, salary and next step, with filters for stage, source and work type.
7. Sorting by next step date, recent application, company name or priority.
8. Add and edit modal with validation for company, role, applied date and next step, including a guard against future applied dates.
9. Rich sample data with eighteen varied records across roles, stages, sources, salaries and priorities.
10. Browser storage persistence, a restore sample data action, clear empty states and a responsive layout with no sideways scrolling on phones.

## Stack

1. React with TypeScript for the interface and the typed application model.
2. Vite for local development and the production build.
3. Plain CSS for the design system, board, charts and panels, with no chart library needed.
4. ESLint and Prettier for consistent, checked code.
5. Browser local storage for persistence, with no server and no account needed.

## How to run

1. Open a terminal in this project folder.
2. Run `npm install` to install the packages.
3. Run `npm run dev` to start the local site.
4. Open the local address shown in the terminal.
5. Run `npm run lint` and `npm run format:check` to check the code.
6. Run `npm run build` to check the production build.

## Sample data note

All companies and application records are sample data created for this portfolio build. Company names say Sample Company in full, salaries and dates are invented for demonstration, and no real application history or result is shown. No data leaves the browser.
