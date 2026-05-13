
import Database from 'better-sqlite3';
import path from 'path';
import { app } from 'electron';
import fs from 'fs';

const isProd = process.env.NODE_ENV === 'production';
const userDataPath = app.getPath('userData');
const dbPath = path.join(userDataPath, 'homeopathy.db');

// Ensure directory exists
if (!fs.existsSync(userDataPath)) {
  fs.mkdirSync(userDataPath, { recursive: true });
}

const db = new Database(dbPath);

// Initialize tables
db.exec(`
  CREATE TABLE IF NOT EXISTS patients (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    patient_code TEXT UNIQUE,
    first_name TEXT NOT NULL,
    last_name TEXT,
    age INTEGER,
    gender TEXT,
    phone TEXT,
    address TEXT,
    occupation TEXT,
    constitution TEXT,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP
  );

  CREATE TABLE IF NOT EXISTS visits (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    patient_id INTEGER REFERENCES patients(id),
    visit_date DATETIME DEFAULT CURRENT_TIMESTAMP,
    chief_complaint TEXT,
    notes TEXT,
    follow_up_date DATE
  );

  CREATE TABLE IF NOT EXISTS symptoms (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    visit_id INTEGER REFERENCES visits(id),
    rubric_chapter TEXT,
    rubric_section TEXT,
    rubric_detail TEXT,
    rubric_full_path TEXT,
    intensity INTEGER
  );

  CREATE TABLE IF NOT EXISTS prescribed_remedies (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    visit_id INTEGER REFERENCES visits(id),
    remedy_name TEXT,
    potency TEXT,
    dosage TEXT,
    duration TEXT,
    notes TEXT
  );

  CREATE TABLE IF NOT EXISTS settings (
    key TEXT PRIMARY KEY,
    value TEXT
  );
`);

export default db;
