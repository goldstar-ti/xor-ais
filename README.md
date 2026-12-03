# XO (React Prototype)

The executive officer runs the ship's day so the captain can think.

A private day planner with check-ins, tasks, diary buffer times, routine tracking, expenses, Markdown notes, duties, and a Relapse Prevention Plan, rebuilt as a React + TypeScript + Vite prototype.

## Features

- **Today**: time-of-day greeting, rotating daily line, Next up with get-ready and leave buffer countdowns, Today's three tasks (with 1.5x time buffers), chronological Day timeline with one-click routine ticks, Upcoming 7 days, and a My plan progress nudge.
- **Tasks**: quick-add parser (e.g. `Call the bank friday !high 20m`), List / Board / Table views, category/place/focus filters, Today's three picking, subtasks, and 1.5x buffer calculation.
- **Diary**: upcoming appointments with computed get-ready and leave times, Google Calendar export links, and past appointments.
- **Routine**: daily routine items with today's tick and a 7-day tick history strip.
- **Expenses**: 30-day due totals, automatic vs manual labels, and a Paid button that advances recurring expenses to their next due date.
- **Check-ins**: Morning check-in, Evening check-in (with grouped non-scored choices and early warning signs reveal from My plan), Weekly review (5 Concept 17 questions), and a 10-day history table.
- **My plan & Plan card**: both Relapse Prevention Plan variants (internet/device and situational safety), privacy guard reminder, box progress, auto-saving text boxes, and a global Plan card modal one click from every screen.
- **Notes**: Markdown notes with folder filters, search, pinning, live preview, and autosave.
- **Duties**: court dates, court tasks, recurring conditions with daily ticks, and a reporting record.
- **Appearance & Settings**: Light/Dark/System scheme, 6 OKLCH themes, bundled local font pairings, base size and spacing controls, shareable `XO2-` look codes, sample week toggle, and JSON backup export/import.

## Running locally

```bash
npm install
npm run dev
```

The Vite dev server runs on `http://0.0.0.0:3000`. All entries and appearance preferences are persisted in browser `localStorage` for this prototype.
