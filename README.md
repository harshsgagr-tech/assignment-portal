# Student Assignment Portal

A modern, dark-themed web application for managing student assignments with calendar file import support.

## Features

- **File Upload**: Upload calendar files (`.ics` and `.csv` formats)
- **Smart Parsing**: Automatically extracts event titles, dates, and times
- **Interactive Dashboard**: Clean, modern table with sorting and filtering
- **Status Management**: Track assignments as To-Do, In Progress, or Done
- **Group/Solo Tags**: Categorize assignments by work type
- **Dark Mode**: Beautiful dark theme with GitHub-inspired styling

## Getting Started

### Prerequisites

- Node.js 18+ installed

### Installation

```bash
cd assignment-portal
npm install
```

### Development

```bash
npm run dev
```

Open [http://localhost:5173](http://localhost:5173) to view the app.

### Build for Production

```bash
npm run build
```

## File Format Support

### ICS Files
Standard iCalendar format (`.ics`) exported from:
- Google Calendar
- Apple Calendar
- Outlook
- Canvas LMS
- Blackboard

### CSV Files
CSV files with columns like:
- `Subject` / `Title` / `Summary` - Event name
- `Start Date` / `Date` / `Due Date` - Due date
- `Start Time` / `Time` - Due time
- `Category` - Subject/course name (optional)
- `Status` - Current status (optional)
- `Type` - Group/Solo (optional)

## Tech Stack

- **React** - UI framework
- **Vite** - Build tool
- **Tailwind CSS** - Styling
- **ical.js** - ICS file parsing
- **papaparse** - CSV file parsing
- **lucide-react** - Icons
