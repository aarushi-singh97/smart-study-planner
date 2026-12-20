# StudyNest

A study planner I built to keep my semester under control. It handles tasks and deadlines, runs a Pomodoro timer, tracks my daily focus goal, and has a distraction-free Focus Mode. It's built with plain HTML, CSS and JavaScript, with no frameworks and no libraries.

🔗 **Live demo:** https://aarushi-singh97.github.io/smart-study-planner/

## Why I made it

I kept losing track of deadlines across subjects and ended up using five different apps. I wanted one page that shows what to study next, how long I've focused today, and whether I'm keeping my streak going.

## Features

**Tasks**
- Add, edit and delete tasks with a subject, a priority (High, Medium, Low) and a deadline
- Live countdowns and red overdue badges
- Filter by status, subject and priority, and search by title
- One-click completion with a small animation
- Clear all completed tasks in one go

**Focus tools**
- Pomodoro timer with 25 minute focus and 5 minute break modes
- Animated progress ring, a chime when time is up, and a browser notification
- Focus minutes are logged automatically
- Daily goal bar: set your own target in minutes
- Focus Mode hides everything except the timer and your top priority task

**Progress**
- Daily completion ring with a motivational message that changes as you finish more tasks
- Study streak counter with the last 7 days shown as dots
- Weekly chart switchable between hours and tasks, drawn with plain SVG

**Other**
- Light and dark themes, following your system setting until you pick one
- Everything saves in the browser with `localStorage`
- Works offline once loaded (only the Google Fonts need internet)

## Keyboard shortcuts

| Key | What it does |
|-----|--------------|
| `N` | Jump to the new task box |
| `F` | Turn Focus Mode on or off |
| `Space` | Start or pause the timer (in Focus Mode) |
| `Esc` | Leave Focus Mode |
| `Enter` | Add the task (when typing in the task box) |

## Run it locally

1. Download or clone this repository
2. Open `index.html` in any modern browser

```bash
git clone https://github.com/aarushi-singh97/smart-study-planner.git
cd smart-study-planner
```

There is nothing to install and no build step.

## Project structure

```
index.html   page layout
style.css    colours, layout, light and dark themes
planner.js   tasks, timer, stats, focus mode
```

## Built with

- HTML5
- CSS3 (variables, grid, flexbox, keyframe animations)
- JavaScript (ES6+)
- Web Audio API for the timer chime
- Notification API for session alerts
- `localStorage` for saving data

## Make it your own

To change the subjects, edit this line at the top of `planner.js`:

```javascript
const SUBJ = {DSA:"#E4572E", DBMS:"#2F7D6B", OS:"#8E5BD6", Networks:"#C99700", AI:"#3B82C4"};
```

Then update the `subject:` values in the `seed()` function so the sample tasks match. To reset the sample data, change the `KEY` value (for example to `"studynest.v2"`) or clear the site data in your browser.

## Things I want to add

- Custom timer lengths
- Drag and drop to reorder tasks
- Notes on each task
- Export and import of data

## Known limits

- Data lives in one browser, so it doesn't sync between devices
- Browser notifications need permission, which the app asks for the first time you press Start

## Author

Made by [Aarushi Singh](https://github.com/aarushi-singh97)