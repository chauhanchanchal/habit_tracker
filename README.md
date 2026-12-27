# HabitFlow — Premium Habit Tracker Dashboard

HabitFlow is a fully responsive, modern Habit Tracker Web App inspired by premium Notion dashboards, Linear, and Excel productivity systems. It is styled with soft shadows, glassmorphism, responsive grids, and pastel gradients.

## 🚀 Live Demo & Build Preview
To start the application locally:
```bash
npm install
npm run dev
```
https://navirazplanner.netlify.app

To run a production build:
```bash
npm run build
npm run preview
```

---

## 💎 Features Included

### 1. Monthly Habit Tracker Log
- **Dynamic Calendar Grid**: Generates the exact number of days for any selected month/year (handling leap years dynamically).
- **Flexible Management**: Create unlimited habits, customize category, select popular icons, or edit/delete existing ones.
- **CSV Data Export**: Download your entire month's check-in status as a clean CSV with a single click.
- **Reordering controls**: Easily sort your habits using the action column up/down button handlers.
- **Dynamic Progress Calculations**:
  - Completion % of the month
  - Active check-in streaks (auto-recalculated)
  - Total completed count
  - Missed days tracker

### 2. Premium Analytics & Dashboards
- **Progress Widgets**: Animated circular progress rings indicating consistency score, total check-ins, current streaks, and weekly consistency metrics.
- **Smart Insights**: Automatically highlights the month's **Best Performer** habit and the **Most Missed Habit**.
- **Interactive Visuals (Recharts)**:
  - **Weekly Progress**: Color-coded Bar Chart comparing check-ins by week.
  - **Habit Comparison**: Radar Chart displaying completion percentages across habits.
  - **Monthly Trajectory**: Smooth line graph displaying historical performance.
  - **Consistency Heatmap**: Github-style contribution grid displaying daily checklist completion intensities.

### 3. Theme Toggle & Custom Styling
- **Dark/Light Mode**: Seamless, fluid transition with custom CSS properties, neon accents, soft glows, and slate backgrounds.
- **Persistence**: Selected theme persists instantly across reloads using `localStorage`.
- **Aesthetic Cards**: High-end rounded containers with premium border gradients, custom checkmarks, and hover scaled checkboxes.

### 4. Weekly + Monthly Reflections
- **Emoji Mood Selector**: Log daily mood using animated emojis. Selecting mood pops a confetti explosion using `canvas-confetti`.
- **Autosave Notes**: Automatically syncs reflections, biggest wins, lessons, and focus goals to `localStorage` with a debounced autosave state.
- **Achievements & Badges**: Unlock badges (e.g. *First Step*, *Halfway*, *On Fire*, *Week Warrior*) as consistency landmarks are reached.

---

## 📁 File Structure

```text
/src
  ├── /components
  │     ├── AchievementCard.jsx     # Badges/Milestones renderer
  │     ├── HabitDialog.jsx         # Add/Edit Dialog modal
  │     ├── Header.jsx              # Top bar, rotating quotes, and theme toggle
  │     ├── MonthSelector.jsx       # Month & Year calendar navigator
  │     ├── ProgressRing.jsx        # SVG circular progress component
  │     ├── ReflectionsWidget.jsx   # Mood & Reflection input forms with autosave
  │     └── Sidebar.jsx             # Sidebar menu for section routing
  ├── /context
  │     ├── HabitContext.jsx        # Central habit, completions, and reflections state
  │     └── ThemeContext.jsx        # Dark/Light theme provider
  ├── /data
  │     ├── categories.js           # Habit categories & pastel theme colors
  │     └── quotes.js               # Daily rotating motivational quotes
  ├── /pages
  │     ├── Analytics.jsx           # Recharts analytics line/bar/radar visualizations
  │     ├── Dashboard.jsx           # Main overview, smart insights, and achievements
  │     ├── HabitTracker.jsx        # Monthly check-in grid & CSV export table
  │     └── Reflection.jsx          # Reflection log & mood dashboard wrapper
  ├── App.jsx                       # Main workspace router
  ├── index.css                     # Base design system and variables
  └── main.jsx                      # App entry point
```

---

## 🛠️ Tech Stack & Dependencies
- **Core**: React 19 + Vite 8
- **Styling**: Tailwind CSS v4 + Vanilla CSS Custom Tokens
- **Animations**: Framer Motion
- **Graphs**: Recharts
- **Icons**: Lucide React
- **Celebration**: Canvas Confetti
- **Helper Libraries**: UUID for secure unique identifiers

---

## ☁️ Deployment ready
- **Netlify**: Built-in configuration. Simply connect repository, use `npm run build` as build command, and `dist` as publish directory.
- **Vercel**: Simply import the root folder and Vercel will automatically auto-configure the React + Vite presets.
