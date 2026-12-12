# Job Application Tracker

A focused job search tracker built by Ibrahim Khalil Ullah as a portfolio project in December 2026. It keeps saved roles, live applications, interviews and offers in one calm pipeline with a dated next step for every record.

Live demo: https://job-application-tracker-umber-nine.vercel.app

Source code: https://github.com/ibrahimkhalilullah0007/job-application-tracker

## What it does

Each application records the company, role, stage, priority, salary range, applied date, next step, location, work type and source. A board view shows all six stages side by side, cards move by drag and drop or by button, and a list view pairs the same records with a detail panel. Every number on the page is computed live from the records, so the dashboard always tells the truth about the pipeline.

## Customer journey

Who it is for: a professional tracking many applications at once, who wants every next step dated and visible.

1. Add a role with company, stage, priority, salary range, location, work type, source and a dated next step.
2. Move it through Saved, Applied, Screening, Interview, Offer and Closed by dragging cards or using the move buttons.
3. Start with reminders for overdue steps, steps due today and steps due within three days.
4. Find anything fast with search, stage, source and work type filters, and sorting by date, recency, company or priority.
5. Read the conversion funnel, interview rate by source and weekly activity, all computed live from the records. Companies shown are sample companies.

Usability touches include undo after a delete, active filter chips with clear all, a slash key shortcut to search, and Escape to close the form.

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
4. ESLint and Prettier for consistent, checked code, with Vitest unit tests for the core logic.
5. Browser local storage for persistence, with no server and no account needed.

## How to run

1. Open a terminal in this project folder.
2. Run `npm install` to install the packages.
3. Run `npm run dev` to start the local site.
4. Open the local address shown in the terminal.
5. Run `npm run lint` and `npm run format:check` to check the code.
6. Run `npm run build` to check the production build.

## Architecture

The interface lives in `src/App.tsx` and renders the board, list, charts, reminders and the add and edit modal. All pure business logic lives in `src/lib/logic.ts`, separate from React, so it can be tested on its own. That module owns the typed application model, the six stage list, conversion statistics, due date classification, reminder grouping, source performance, weekly activity, stage transitions and form validation. The component keeps only view state such as filters, sorting, the selected record and the open modal, and every number on screen comes from the logic module applied to the current records.

The data model is one typed record per application with company, role, stage, priority, salary range, applied date, next step, next step date, location, work type, source and notes. Dates are stored as plain calendar strings, which keeps sorting and due date comparison simple and free of timezone surprises. Records persist in browser local storage under a versioned key, so a future shape change can migrate cleanly instead of breaking saved data.

Key decisions worth noting. Statistics are always computed from the records and never stored, so they cannot drift from the truth. Overdue and due soon states are derived from the next step date at render time rather than saved as flags. Drag and drop uses the native browser events with button alternatives beside every card, so the pipeline still works with a keyboard or on a touch screen.

Honest limitations. This is a portfolio build with sample data and no account system, so records live in one browser only. A production version would add authentication, a hosted database so the pipeline follows the user across devices, email or push reminders before a next step falls due, calendar sync for interviews, and a server side audit trail of stage changes.

## Tests

Automated unit tests cover the logic module, including conversion statistics, stage transitions at both ends of the pipeline, due date classification, reminder grouping, source performance, weekly activity and validation rules. Run them with `npm test`. Lint, format and the production build run with `npm run lint`, `npm run format:check` and `npm run build`.

## Sample data note

All companies and application records are sample data created for this portfolio build. Company names say Sample Company in full, salaries and dates are invented for demonstration, and no real application history or result is shown. No data leaves the browser.
