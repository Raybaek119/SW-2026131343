# GreenHabit — Minimalist Habit Tracker

GreenHabit is a clean, aesthetically pleasing, and highly functional Habit Tracker web application built using standard web technologies.

It operates entirely in the browser, storing all user details, habit lists, and progress logs locally using `localStorage`.

## 📁 File Structure

This project consists of exactly four files:
- `index.html` — The main layout, structured with standard semantic HTML.
- `style.css` — Custom modern design system featuring rounded cards, soft shadows, custom form controls, and an Emerald Green color palette.
- `app.js` — All application logic (state management, authentication, weekday filtering, calendar construction, and streak tracking).
- `README.md` — Project documentation and setup guide.

## 🚀 Getting Started

Since this is a client-side web application, running it is simple:

1. Locate the files in your project directory.
2. Double-click `index.html` to open the application in any modern web browser.
3. Alternatively, you can run a local server in the project directory:
   ```bash
   npx serve .
   # or
   python -m http.server 8000
   ```
   Then open `http://localhost:8000` (or the port specified) in your browser.

## ✨ Features Implemented

### 1. User Authentication (Signup & Login)
- **Local accounts**: Create multiple accounts and switch between them. User details are saved in `localStorage`.
- **Validation**: Username uniqueness is checked, and passwords must be at least **8 characters** long.
- **Feedback**: Immediate validation alerts and success status messages are displayed directly in the authentication card.

### 2. Today's Habit Management
- **Automatic Day Filtering**: The application dynamically determines the current day of the week (e.g., Monday, Tuesday) and **only shows habits scheduled for today**.
- **Metadata**: Add habits with specific names, categories (Health, Work, Personal, Finance, Social, Study), and custom weekday schedule filters.
- **Interactive Checklist**: Check off today's habits to mark completion. Completed habits display with a strikethrough and a soft green background highlight.
- **CRUD Operations**: Add, Edit (inline form fields for name, category, and weekday schedules), and Delete habits easily.

### 3. Realtime Progress Tracking
- A sleek, top-aligned progress bar updates in real-time.
- Shows the current completion percentage of today's scheduled habits.

### 4. Monthly Calendar Heatmap
- A grid calendar styled like GitHub's contribution board.
- Color coding matches daily completion ratios:
  - **Dark Green**: 100% of the scheduled habits for that day were completed.
  - **Light Green**: 50% or more (but less than 100%) of the scheduled habits were completed.
  - **Gray**: Less than 50% completed, or no habits scheduled/active.
- Clean tooltip popovers show the date and detailed completion statistics when hovering over any cell.
- Fully navigatable across past and future months.

### 5. Smart Streak Counter
- Track consecutive successful days.
- **Rule**: A day is considered successful if completion progress is **>= 50%**.
- **Rest Days**: If no habits are scheduled for a specific day (e.g., weekends), that day is treated as a rest day, skipped, and **does not break your streak**.
- **Failure**: If a day has scheduled habits but completion progress falls below 50%, the streak resets to 0.
- **Current Day**: Today's progress is included in the streak if it's already successful (>=50%), but it won't break the streak yet if the day isn't finished.

## 🎨 Design Systems
- **Color Accent**: Emerald green (`#22c55e` and `#16a34a`) for success and motivation.
- **Cards**: Cards feature rounded corners (`16px`) and soft, modern drop-shadows.
- **Animations**: Subtle, smooth transition transitions for buttons, checkmarks, inputs, and hover scale events on calendar cells.
