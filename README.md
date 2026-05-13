# Homeopathy Clinic Management System

A professional, offline-first clinic management system built with Next.js, Electron, and SQLite.

## Features
- **Patient Management**: Register and track patients with unique IDs.
- **Kent's Repertory**: Full digital browser of Kent's Repertory for symptom analysis.
- **Intelligent Scoring**: Automatically ranks remedies based on symptom intensity and Kent's grades.
- **Visit History**: Complete timeline of patient visits, symptoms, and prescriptions.
- **Offline First**: All data is stored locally on your machine for privacy and speed.
- **Elderly Friendly**: Large fonts, high contrast, and simple navigation.

## How to Backup Data
1. Open the **Settings** page from the sidebar.
2. Click on the **Backup Data Now** button.
3. This will create a copy of the `homeopathy.db` file in your documents folder.
4. Alternatively, you can manually copy the file from:
   `%APPDATA%/Homeopathy Clinic/homeopathy.db` (Windows)

## How to Restore Data
1. Go to **Settings**.
2. Click **Restore from File**.
3. Select your previously backed-up `.db` file.
4. Restart the application to see the restored data.

## Keyboard Shortcuts
- `Ctrl + N`: New Patient
- `Ctrl + V`: New Visit
- `Ctrl + F`: Search
- `Ctrl + P`: Print
- `Escape`: Go back / Cancel

## Tech Stack
- Next.js 14
- TypeScript
- Tailwind CSS
- SQLite (better-sqlite3)
- Electron (Nextron)
- Lucide React Icons
