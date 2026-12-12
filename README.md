# Job Application Tracker

A focused job search tracker built by Ibrahim Khalil Ullah as a portfolio project. It keeps saved roles, live applications, interviews and offers in one calm pipeline with a dated next step for every record.

Live demo: link will be added after Vercel connection.

GitHub: link will be added after GitHub connection.

## What it does

Each application records the company, role, stage, applied date, next step, location, work type and source. A pipeline strip shows counts by stage, stat cards show conversion through the search, and a detail panel keeps notes and preparation points close to the record.

## Features

1. Application cards with company, role, stage, applied date, next step, location, work type and source.
2. Six stage pipeline covering Saved, Applied, Screening, Interview, Offer and Closed, with click to filter on each stage.
3. Add, edit and delete applications, plus a move to next stage action on each card.
4. Search with stage and work type filters, and sorting by next step date, recent application or company name.
5. Stat cards with conversion counts from tracked roles to screening, interview and offer.
6. Form validation for company, role, applied date and next step, including a guard against future applied dates.
7. Detail panel with full record facts and notes, plus overdue highlighting for next steps.
8. Browser storage persistence, a restore sample data action and a clear empty state.

## Stack

1. React with TypeScript for the interface and state.
2. Vite for local development and the production build.
3. Plain CSS for the responsive cards, pipeline and panels.

## How to run

1. Open a terminal in this project folder.
2. Run `npm install` to install the packages.
3. Run `npm run dev` to start the local site.
4. Open the local address shown in the terminal.
5. Run `npm run build` to check the production build.

## What it proves to an employer

This project proves that real workflow problems can become clear software. Pipeline thinking, conversion maths, validation, filtering and saved state all serve one goal, which is helping a job seeker act on the right next step at the right time.

## Honesty note

All companies and application records are sample data created for this portfolio build. Company names say Sample Company in full, and no real application history is shown. No data leaves the browser.
