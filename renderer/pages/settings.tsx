import React, { useState, useEffect } from 'react'
import Head from 'next/head'
import Layout from '../components/Layout'
import { 
  Save, 
  Database, 
  Settings as SettingsIcon, 
  Building, 
  Stethoscope, 
  MapPin, 
  Phone,
  Type,
  AlertTriangle
} from 'lucide-react'

export default function Settings() {
  const [settings, setSettings] = useState({
    clinic_name: 'Homeopathy Healing Clinic',
    doctor_name: 'Dr. John Smith',
    address: '123 Medical Plaza, Health City',
    phone: '+1 234 567 8900',
    font_size: 'Normal'
  })
  const [isSaving, setIsSaving] = useState(false)

  useEffect(() => {
    window.ipc.invoke('get-settings').then((data: any) => {
      if (data && Object.keys(data).length > 0) {
        setSettings(prev => ({ ...prev, ...data }))
      }
    })
  }, [])

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => {
    setSettings({ ...settings, [e.target.name]: e.target.value })
  }

  const handleSave = async () => {
    setIsSaving(true)
    try {
      await window.ipc.invoke('save-settings', settings)
      alert('Settings saved successfully!')
    } catch (err) {
      console.error('Failed to save settings:', err)
      alert('Error saving settings.')
    } finally {
      setIsSaving(false)
    }
  }

  return (
    <Layout title="System Settings">
      <Head>
        <title>Settings - HomeoClinic</title>
      </Head>

      <div className="max-w-4xl mx-auto space-y-8">
        {/* Clinic Info Section */}
        <section className="card">
          <h3 className="flex items-center gap-2 mb-8 border-b pb-4">
            <Building className="text-primary" />
            Clinic & Doctor Information
          </h3>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
              <label className="flex items-center gap-2">
                <Building size={14} /> Clinic Name
              </label>
              <input 
                type="text" 
                name="clinic_name" 
                value={settings.clinic_name} 
                onChange={handleChange} 
              />
            </div>
            <div>
              <label className="flex items-center gap-2">
                <Stethoscope size={14} /> Doctor Name
              </label>
              <input 
                type="text" 
                name="doctor_name" 
                value={settings.doctor_name} 
                onChange={handleChange} 
              />
            </div>
            <div>
              <label className="flex items-center gap-2">
                <Phone size={14} /> Contact Number
              </label>
              <input 
                type="text" 
                name="phone" 
                value={settings.phone} 
                onChange={handleChange} 
              />
            </div>
            <div>
              <label className="flex items-center gap-2">
                <MapPin size={14} /> Clinic Address
              </label>
              <textarea 
                name="address" 
                rows={2} 
                value={settings.address} 
                onChange={handleChange}
              ></textarea>
            </div>
          </div>
        </section>

        {/* Display Settings */}
        <section className="card">
          <h3 className="flex items-center gap-2 mb-8 border-b pb-4">
            <Type className="text-primary" />
            Display & Accessibility
          </h3>
          <div className="w-1/2">
            <label>Interface Font Size</label>
            <select 
              name="font_size" 
              value={settings.font_size} 
              onChange={handleChange}
            >
              <option value="Normal">Normal (18px)</option>
              <option value="Large">Large (22px)</option>
              <option value="ExtraLarge">Extra Large (26px)</option>
            </select>
            <p className="mt-2 text-sm text-gray-500 italic">Adjusts text size for better readability by elderly users.</p>
          </div>
        </section>

        {/* Backup Section */}
        <section className="card bg-gray-50">
          <h3 className="flex items-center gap-2 mb-8 border-b pb-4">
            <Database className="text-primary" />
            Data & Backups
          </h3>
          <div className="flex flex-col md:flex-row gap-6">
            <div className="flex-1">
              <p className="text-gray-600 mb-4">
                Your data is stored locally on this computer. It is important to keep regular backups to prevent data loss.
              </p>
              <div className="bg-amber-50 border border-amber-200 p-4 rounded-lg flex items-start gap-3">
                <AlertTriangle className="text-amber-600 shrink-0" />
                <p className="text-sm text-amber-800">
                  <strong>Last Backup:</strong> Never. Please perform a manual backup now.
                </p>
              </div>
            </div>
            <div className="flex flex-col gap-3">
              <button className="btn-secondary whitespace-nowrap">
                <Database size={20} />
                Backup Data Now
              </button>
              <button className="btn-secondary whitespace-nowrap text-red-600 border-red-200 hover:bg-red-50">
                Restore from File
              </button>
            </div>
          </div>
        </section>

        {/* Save Button */}
        <div className="flex justify-end pt-6">
          <button 
            onClick={handleSave}
            disabled={isSaving}
            className="btn-primary px-12 py-4 text-xl"
          >
            <Save size={24} />
            {isSaving ? 'Saving...' : 'Save All Settings'}
          </button>
        </div>
      </div>
    </Layout>
  )
}
