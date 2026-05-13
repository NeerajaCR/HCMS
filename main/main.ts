import path from 'path'
import fs from 'fs'
import { app, ipcMain } from 'electron'
import serve from 'electron-serve'
import { createWindow } from './helpers/create-window'
import db from './db'

const isProd = process.env.NODE_ENV === 'production'

if (isProd) {
  serve({ directory: 'app' })
} else {
  app.setPath('userData', `${app.getPath('userData')} (development)`)
}

;(async () => {
  await app.whenReady()

  const mainWindow = createWindow('main', {
    width: 1200,
    height: 800,
    webPreferences: {
      preload: path.join(import.meta.dirname, 'preload.js'),
    },
  })

  if (isProd) {
    await mainWindow.loadURL('app://./home')
  } else {
    const port = process.argv[2]
    await mainWindow.loadURL(`http://localhost:${port}/home`)
    // mainWindow.webContents.openDevTools()
  }
})()

app.on('window-all-closed', () => {
  app.quit()
})

// IPC Handlers
ipcMain.handle('get-patients', () => {
  return db.prepare('SELECT * FROM patients ORDER BY created_at DESC').all()
})

ipcMain.handle('get-patient-by-id', (_, id) => {
  return db.prepare('SELECT * FROM patients WHERE id = ?').get(id)
})

ipcMain.handle('save-patient', (_, patient) => {
  const { first_name, last_name, age, gender, phone, address, occupation, constitution } = patient
  
  // Generate patient code
  const lastPatient = db.prepare('SELECT patient_code FROM patients ORDER BY id DESC LIMIT 1').get()
  let nextCode = 'PT-0001'
  if (lastPatient && lastPatient.patient_code) {
    const lastNum = parseInt(lastPatient.patient_code.split('-')[1])
    nextCode = `PT-${String(lastNum + 1).padStart(4, '0')}`
  }

  const result = db.prepare(`
    INSERT INTO patients (patient_code, first_name, last_name, age, gender, phone, address, occupation, constitution)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
  `).run(nextCode, first_name, last_name, age, gender, phone, address, occupation, constitution)
  
  return { id: result.lastInsertRowid, patient_code: nextCode }
})

ipcMain.handle('save-visit', (_, visit) => {
  const { patient_id, chief_complaint, notes, follow_up_date, symptoms, remedies } = visit
  
  const transaction = db.transaction(() => {
    const result = db.prepare(`
      INSERT INTO visits (patient_id, chief_complaint, notes, follow_up_date)
      VALUES (?, ?, ?, ?)
    `).run(patient_id, chief_complaint, notes, follow_up_date)
    
    const visitId = result.lastInsertRowid

    // Save symptoms
    const symptomStmt = db.prepare(`
      INSERT INTO symptoms (visit_id, rubric_chapter, rubric_section, rubric_detail, rubric_full_path, intensity)
      VALUES (?, ?, ?, ?, ?, ?)
    `)
    for (const s of symptoms) {
      symptomStmt.run(visitId, s.chapter, s.section, s.detail, s.fullPath, s.intensity)
    }

    // Save remedies
    const remedyStmt = db.prepare(`
      INSERT INTO prescribed_remedies (visit_id, remedy_name, potency, dosage, duration, notes)
      VALUES (?, ?, ?, ?, ?, ?)
    `)
    for (const r of remedies) {
      remedyStmt.run(visitId, r.name, r.potency, r.dosage, r.duration, r.notes)
    }

    return visitId
  })

  return transaction()
})

ipcMain.handle('get-patient-history', (_, patientId) => {
  const visits = db.prepare('SELECT * FROM visits WHERE patient_id = ? ORDER BY visit_date DESC').all(patientId)
  
  const history = visits.map(visit => {
    const symptoms = db.prepare('SELECT * FROM symptoms WHERE visit_id = ?').all(visit.id)
    const remedies = db.prepare('SELECT * FROM prescribed_remedies WHERE visit_id = ?').all(visit.id)
    return { ...visit, symptoms, remedies }
  })
  
  return history
})

ipcMain.handle('get-dashboard-stats', () => {
  const totalPatients = db.prepare('SELECT COUNT(*) as count FROM patients').get().count
  const todayVisits = db.prepare("SELECT COUNT(*) as count FROM visits WHERE date(visit_date) = date('now')").get().count
  const monthVisits = db.prepare("SELECT COUNT(*) as count FROM visits WHERE strftime('%m', visit_date) = strftime('%m', 'now')").get().count
  const totalPrescriptions = db.prepare('SELECT COUNT(*) as count FROM prescribed_remedies').get().count
  
  const recentPatients = db.prepare('SELECT * FROM patients ORDER BY created_at DESC LIMIT 10').all()
  const todaysPatients = db.prepare(`
    SELECT p.*, v.chief_complaint, v.visit_date 
    FROM patients p 
    JOIN visits v ON p.id = v.patient_id 
    WHERE date(v.visit_date) = date('now')
    ORDER BY v.visit_date DESC
  `).all()

  const followUpsToday = db.prepare(`
    SELECT p.*, v.follow_up_date 
    FROM patients p 
    JOIN visits v ON p.id = v.patient_id 
    WHERE date(v.follow_up_date) = date('now')
    ORDER BY p.first_name ASC
  `).all()

  return { totalPatients, todayVisits, monthVisits, totalPrescriptions, recentPatients, todaysPatients, followUpsToday }
})

ipcMain.handle('search-patients', (_, query) => {
  const sql = `
    SELECT * FROM patients 
    WHERE first_name LIKE ? 
    OR last_name LIKE ? 
    OR phone LIKE ? 
    OR patient_code LIKE ?
  `
  const searchTerm = `%${query}%`
  return db.prepare(sql).all(searchTerm, searchTerm, searchTerm, searchTerm)
})

ipcMain.handle('get-settings', () => {
  const rows = db.prepare('SELECT * FROM settings').all()
  const settings = {}
  rows.forEach(row => settings[row.key] = row.value)
  return settings
})

ipcMain.handle('save-settings', (_, settings) => {
  const stmt = db.prepare('INSERT OR REPLACE INTO settings (key, value) VALUES (?, ?)')
  for (const [key, value] of Object.entries(settings)) {
    stmt.run(key, String(value))
  }
  return true
})

ipcMain.handle('backup-database', async () => {
  try {
    const userDataPath = app.getPath('userData')
    const dbPath = path.join(userDataPath, 'homeopathy.db')
    const backupDir = path.join(app.getPath('documents'), 'HomeoClinic_Backups')
    
    if (!fs.existsSync(backupDir)) {
      fs.mkdirSync(backupDir, { recursive: true })
    }

    const timestamp = new Date().toISOString().replace(/[:.]/g, '-')
    const backupPath = path.join(backupDir, `homeopathy_backup_${timestamp}.db`)
    
    fs.copyFileSync(dbPath, backupPath)
    
    // Also save last backup date in settings
    db.prepare('INSERT OR REPLACE INTO settings (key, value) VALUES (?, ?)').run('last_backup_date', new Date().toISOString())
    
    return { success: true, path: backupPath }
  } catch (err) {
    console.error('Backup failed:', err)
    return { success: false, error: err.message }
  }
})

// Auto-backup function
function performAutoBackup() {
  const lastBackup = db.prepare('SELECT value FROM settings WHERE key = ?').get('last_backup_date')
  const today = new Date().toISOString().split('T')[0]
  
  if (!lastBackup || !lastBackup.value.startsWith(today)) {
    console.log('Performing daily auto-backup...')
    const userDataPath = app.getPath('userData')
    const dbPath = path.join(userDataPath, 'homeopathy.db')
    const autoBackupDir = path.join(userDataPath, 'backups')
    
    if (!fs.existsSync(autoBackupDir)) {
      fs.mkdirSync(autoBackupDir, { recursive: true })
    }

    const backupPath = path.join(autoBackupDir, `auto_backup_${today}.db`)
    try {
      fs.copyFileSync(dbPath, backupPath)
      db.prepare('INSERT OR REPLACE INTO settings (key, value) VALUES (?, ?)').run('last_backup_date', new Date().toISOString())
    } catch (e) {
      console.error('Auto backup failed', e)
    }
  }
}

// Run auto-backup on launch
setTimeout(performAutoBackup, 5000)
