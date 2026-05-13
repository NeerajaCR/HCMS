import React, { useState, useEffect } from 'react'
import Head from 'next/head'
import { useRouter } from 'next/router'
import Layout from '../../components/Layout'
import SymptomPicker from '../../components/SymptomPicker'
import RemedyResults from '../../components/RemedyResults'
import { SelectedSymptom, calculateRemedyScores, RemedyScore } from '../../lib/remedyMatcher'
import { 
  ArrowLeft, 
  ArrowRight, 
  Save, 
  Clipboard, 
  Stethoscope, 
  Activity,
  Printer
} from 'lucide-react'

export default function NewVisit() {
  const router = useRouter()
  const { patient: patientId } = router.query
  
  const [patient, setPatient] = useState<any>(null)
  const [step, setStep] = useState(1)
  
  // Step 1 state
  const [visitInfo, setVisitInfo] = useState({
    chief_complaint: '',
    notes: '',
    follow_up_date: ''
  })

  // Step 2 state
  const [selectedSymptoms, setSelectedSymptoms] = useState<SelectedSymptom[]>([])

  // Step 3 state
  const [remedyResults, setRemedyResults] = useState<RemedyScore[]>([])
  const [selectedRemedyNames, setSelectedRemedyNames] = useState<string[]>([])
  const [prescriptions, setPrescriptions] = useState<any[]>([])

  useEffect(() => {
    if (patientId) {
      window.ipc.invoke('get-patient-by-id', patientId).then(setPatient)
    }
  }, [patientId])

  useEffect(() => {
    if (step === 3) {
      const results = calculateRemedyScores(selectedSymptoms)
      setRemedyResults(results)
    }
  }, [step, selectedSymptoms])

  const handleAddSymptom = (s: SelectedSymptom) => {
    setSelectedSymptoms([...selectedSymptoms, s])
  }

  const handleRemoveSymptom = (idx: number) => {
    const newSymptoms = [...selectedSymptoms]
    newSymptoms.splice(idx, 1)
    setSelectedSymptoms(newSymptoms)
  }

  const handleIntensityChange = (idx: number, intensity: number) => {
    const newSymptoms = [...selectedSymptoms]
    newSymptoms[idx].intensity = intensity
    setSelectedSymptoms(newSymptoms)
  }

  const toggleRemedySelection = (name: string) => {
    if (selectedRemedyNames.includes(name)) {
      setSelectedRemedyNames(selectedRemedyNames.filter(n => n !== name))
      setPrescriptions(prescriptions.filter(p => p.name !== name))
    } else {
      setSelectedRemedyNames([...selectedRemedyNames, name])
      setPrescriptions([...prescriptions, { 
        name, 
        potency: '30C', 
        dosage: '3 pills twice daily', 
        duration: '7 days',
        notes: ''
      }])
    }
  }

  const handlePrescriptionChange = (name: string, field: string, value: string) => {
    setPrescriptions(prescriptions.map(p => 
      p.name === name ? { ...p, [field]: value } : p
    ))
  }

  const handleSaveVisit = async () => {
    try {
      await window.ipc.invoke('save-visit', {
        patient_id: patientId,
        ...visitInfo,
        symptoms: selectedSymptoms,
        remedies: prescriptions
      })
      alert('Visit saved successfully!')
      router.push(`/patients/${patientId}`)
    } catch (err) {
      console.error('Failed to save visit:', err)
      alert('Error saving visit.')
    }
  }

  if (!patient) return <div className="p-20 text-center text-2xl">Loading patient info...</div>

  return (
    <Layout title={`New Visit - ${patient.first_name} ${patient.last_name}`}>
      <Head>
        <title>New Visit - HomeoClinic</title>
      </Head>

      {/* Step Indicator */}
      <div className="flex justify-center mb-10 no-print">
        <div className="flex items-center gap-4 max-w-2xl w-full">
          {[
            { n: 1, label: 'Visit Info', icon: <Clipboard size={20} /> },
            { n: 2, label: 'Symptoms', icon: <Activity size={20} /> },
            { n: 3, label: 'Remedy', icon: <Stethoscope size={20} /> }
          ].map((s) => (
            <React.Fragment key={s.n}>
              <div className="flex flex-col items-center flex-1">
                <div className={`w-12 h-12 rounded-full flex items-center justify-center mb-2 transition-colors ${
                  step >= s.n ? 'bg-primary text-white' : 'bg-gray-200 text-gray-500'
                }`}>
                  {s.icon}
                </div>
                <span className={`font-bold ${step >= s.n ? 'text-primary' : 'text-gray-400'}`}>{s.label}</span>
              </div>
              {s.n < 3 && <div className={`h-1 flex-1 mb-6 rounded ${step > s.n ? 'bg-primary' : 'bg-gray-200'}`}></div>}
            </React.Fragment>
          ))}
        </div>
      </div>

      {/* Wizard Steps */}
      <div className="max-w-5xl mx-auto pb-20">
        
        {/* STEP 1: Visit Info */}
        {step === 1 && (
          <div className="card space-y-6">
            <h2 className="border-b pb-4">General Visit Information</h2>
            <div>
              <label className="text-xl">Chief Complaint *</label>
              <textarea 
                className="h-40 text-xl"
                placeholder="Describe patient's main problems..."
                value={visitInfo.chief_complaint}
                onChange={(e) => setVisitInfo({ ...visitInfo, chief_complaint: e.target.value })}
              ></textarea>
            </div>
            <div>
              <label>Additional Notes</label>
              <textarea 
                placeholder="Any other observations..."
                value={visitInfo.notes}
                onChange={(e) => setVisitInfo({ ...visitInfo, notes: e.target.value })}
              ></textarea>
            </div>
            <div className="w-1/3">
              <label>Follow-up Date</label>
              <input 
                type="date" 
                value={visitInfo.follow_up_date}
                onChange={(e) => setVisitInfo({ ...visitInfo, follow_up_date: e.target.value })}
              />
            </div>
            <div className="pt-4 flex justify-end">
              <button 
                onClick={() => setStep(2)}
                disabled={!visitInfo.chief_complaint}
                className="btn-secondary px-12 py-4 text-xl"
              >
                Next: Add Symptoms
                <ArrowRight size={24} />
              </button>
            </div>
          </div>
        )}

        {/* STEP 2: Symptom Picker */}
        {step === 2 && (
          <div className="space-y-6">
            <SymptomPicker 
              onSymptomAdd={handleAddSymptom}
              selectedSymptoms={selectedSymptoms}
              onSymptomRemove={handleRemoveSymptom}
              onIntensityChange={handleIntensityChange}
            />
            <div className="flex justify-between">
              <button onClick={() => setStep(1)} className="btn-secondary">
                <ArrowLeft size={20} />
                Back
              </button>
              <button 
                onClick={() => setStep(3)}
                disabled={selectedSymptoms.length === 0}
                className="btn-secondary px-12"
              >
                Next: Analyze Remedies
                <ArrowRight size={20} />
              </button>
            </div>
          </div>
        )}

        {/* STEP 3: Remedy Results */}
        {step === 3 && (
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
            <div className="space-y-6">
              <RemedyResults 
                results={remedyResults}
                selectedRemedies={selectedRemedyNames}
                onToggleRemedy={toggleRemedySelection}
              />
              <button onClick={() => setStep(2)} className="btn-secondary w-full">
                <ArrowLeft size={20} />
                Back to Symptoms
              </button>
            </div>

            <div className="space-y-6">
              <div className="card sticky top-4">
                <h3 className="font-bold mb-6 flex items-center gap-2">
                  <Stethoscope className="text-primary" />
                  Prescription Details
                </h3>
                
                {prescriptions.length > 0 ? (
                  <div className="space-y-6">
                    {prescriptions.map((p) => (
                      <div key={p.name} className="p-4 border border-gray-100 bg-gray-50 rounded-lg">
                        <p className="font-bold text-xl text-primary mb-4">{p.name}</p>
                        <div className="grid grid-cols-2 gap-4">
                          <div>
                            <label className="text-xs">Potency</label>
                            <select 
                              value={p.potency} 
                              onChange={(e) => handlePrescriptionChange(p.name, 'potency', e.target.value)}
                              className="text-base p-2"
                            >
                              {['Q', '6C', '30C', '200C', '1M', '10M', '50M', 'CM'].map(v => <option key={v} value={v}>{v}</option>)}
                            </select>
                          </div>
                          <div>
                            <label className="text-xs">Duration</label>
                            <input 
                              type="text" 
                              value={p.duration} 
                              onChange={(e) => handlePrescriptionChange(p.name, 'duration', e.target.value)}
                              placeholder="e.g. 7 days"
                              className="text-base p-2"
                            />
                          </div>
                          <div className="col-span-2">
                            <label className="text-xs">Dosage</label>
                            <input 
                              type="text" 
                              value={p.dosage} 
                              onChange={(e) => handlePrescriptionChange(p.name, 'dosage', e.target.value)}
                              placeholder="e.g. 3 pills twice daily"
                              className="text-base p-2"
                            />
                          </div>
                        </div>
                      </div>
                    ))}
                    
                    <div className="pt-4 space-y-3">
                      <button 
                        onClick={handleSaveVisit}
                        className="btn-secondary w-full py-4 text-xl"
                      >
                        <Save size={24} />
                        Save & Finish
                      </button>
                      <button className="btn-secondary w-full">
                        <Printer size={20} />
                        Save & Print
                      </button>
                    </div>
                  </div>
                ) : (
                  <div className="p-12 text-center text-gray-400 italic">
                    Select remedies from the left to prescribe
                  </div>
                )}
              </div>
            </div>
          </div>
        )}
      </div>
    </Layout>
  )
}
