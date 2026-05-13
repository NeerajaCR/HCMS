import React, { useState, useEffect } from 'react'
import Head from 'next/head'
import { useRouter } from 'next/router'
import Link from 'next/link'
import Layout from '../../components/Layout'
import PatientIDCard from '../../components/PatientIDCard'
import { 
  ArrowLeft, 
  Calendar, 
  PlusCircle, 
  Clock, 
  User, 
  MapPin, 
  Phone,
  Briefcase,
  Activity,
  Clipboard,
  Printer
} from 'lucide-react'

export default function PatientDetail() {
  const router = useRouter()
  const { id } = router.query
  const [patient, setPatient] = useState<any>(null)
  const [history, setHistory] = useState<any[]>([])
  const [showIDCard, setShowIDCard] = useState(false)

  useEffect(() => {
    if (id) {
      window.ipc.invoke('get-patient-by-id', id).then(setPatient)
      window.ipc.invoke('get-patient-history', id).then(setHistory)
    }
  }, [id])

  if (!patient) return <div className="p-20 text-center">Loading patient...</div>

  return (
    <Layout title={`Patient History - ${patient.first_name}`}>
      <Head>
        <title>{patient.first_name} {patient.last_name} - HomeoClinic</title>
      </Head>

      <div className="flex justify-between items-center mb-8 no-print">
        <button onClick={() => router.back()} className="btn-ghost">
          <ArrowLeft size={20} />
          Back
        </button>
        <div className="flex gap-4">
          <button 
            onClick={() => setShowIDCard(true)}
            className="btn-secondary"
          >
            <Printer size={20} />
            Print ID Card
          </button>
          <Link href={`/visits/new?patient=${patient.id}`} className="btn-primary">
            <PlusCircle size={20} />
            New Visit
          </Link>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Patient Info Sidebar */}
        <div className="lg:col-span-1 space-y-6">
          <div className="card border-t-4 border-primary">
            <div className="flex flex-col items-center mb-6">
              <div className="w-24 h-24 bg-gray-100 rounded-full flex items-center justify-center text-primary mb-4">
                <User size={48} />
              </div>
              <h2 className="text-2xl font-bold">{patient.first_name} {patient.last_name}</h2>
              <span className="text-primary font-bold bg-green-50 px-3 py-1 rounded-full text-sm">
                {patient.patient_code}
              </span>
            </div>
            
            <div className="space-y-4">
              <div className="flex items-center gap-3 text-gray-600">
                <Activity size={20} className="text-gray-400" />
                <span>{patient.age} years • {patient.gender}</span>
              </div>
              <div className="flex items-center gap-3 text-gray-600">
                <Phone size={20} className="text-gray-400" />
                <span>{patient.phone || 'No phone'}</span>
              </div>
              <div className="flex items-center gap-3 text-gray-600">
                <Briefcase size={20} className="text-gray-400" />
                <span>{patient.occupation || 'N/A'}</span>
              </div>
              <div className="flex items-start gap-3 text-gray-600">
                <MapPin size={20} className="text-gray-400 mt-1" />
                <span>{patient.address || 'No address registered'}</span>
              </div>
              <div className="pt-4 border-t border-gray-100">
                <p className="text-xs font-bold text-gray-400 uppercase mb-1">Constitution</p>
                <p className="font-semibold text-primary">{patient.constitution}</p>
              </div>
            </div>
          </div>
        </div>

        {/* Visit History Timeline */}
        <div className="lg:col-span-2 space-y-6">
          <h3 className="flex items-center gap-2 text-2xl font-bold">
            <Clock className="text-primary" />
            Visit History
          </h3>
          
          {history.length > 0 ? (
            <div className="space-y-8">
              {history.map((visit, vIdx) => (
                <div key={visit.id} className="relative pl-8 border-l-2 border-gray-200 ml-4 pb-8">
                  {/* Timeline Dot */}
                  <div className="absolute -left-[11px] top-0 w-5 h-5 rounded-full bg-primary border-4 border-white shadow-sm"></div>
                  
                  <div className="card hover:shadow-lg transition-shadow">
                    <div className="flex justify-between items-start mb-4">
                      <div>
                        <span className="text-sm font-bold text-gray-400">{new Date(visit.visit_date).toLocaleDateString()}</span>
                        <h4 className="text-xl font-bold text-gray-800">{visit.chief_complaint}</h4>
                      </div>
                      <button className="p-2 hover:bg-gray-100 rounded-full text-gray-400">
                        <Printer size={20} />
                      </button>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6 pt-4 border-t border-gray-50">
                      {/* Symptoms */}
                      <div>
                        <p className="text-xs font-bold text-gray-400 uppercase mb-3 flex items-center gap-1">
                          <Activity size={14} />
                          Symptoms
                        </p>
                        <div className="space-y-2">
                          {visit.symptoms.map((s: any, sIdx: number) => (
                            <div key={sIdx} className="text-sm bg-gray-50 p-2 rounded flex justify-between">
                              <span className="text-gray-700">{s.rubric_full_path}</span>
                              <span className={`font-bold ${s.intensity === 3 ? 'text-red-500' : s.intensity === 2 ? 'text-amber-500' : 'text-green-500'}`}>
                                {s.intensity === 3 ? '!!!' : s.intensity === 2 ? '!!' : '!'}
                              </span>
                            </div>
                          ))}
                        </div>
                      </div>

                      {/* Remedies */}
                      <div>
                        <p className="text-xs font-bold text-gray-400 uppercase mb-3 flex items-center gap-1">
                          <Clipboard size={14} />
                          Prescription
                        </p>
                        <div className="space-y-3">
                          {visit.remedies.map((r: any, rIdx: number) => (
                            <div key={rIdx} className="border-l-4 border-green-500 bg-green-50 p-2 rounded">
                              <p className="font-bold text-primary">{r.remedy_name} {r.potency}</p>
                              <p className="text-xs text-gray-600">{r.dosage} • {r.duration}</p>
                            </div>
                          ))}
                        </div>
                      </div>
                    </div>
                    
                    {visit.notes && (
                      <div className="mt-4 p-3 bg-blue-50 rounded-lg text-sm text-blue-700 italic">
                        <strong>Doctor's Note:</strong> {visit.notes}
                      </div>
                    )}
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="card p-20 text-center text-gray-400">
              <Clipboard size={48} className="mx-auto mb-4 opacity-20" />
              <p>No visit history found for this patient.</p>
              <Link href={`/visits/new?patient=${patient.id}`} className="btn-primary mt-6 inline-flex">
                <PlusCircle size={20} />
                Start First Visit
              </Link>
            </div>
          )}
        </div>
      </div>

      {/* ID Card Modal */}
      {showIDCard && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 no-print">
          <div className="bg-white p-8 rounded-3xl space-y-6 flex flex-col items-center">
            <PatientIDCard patient={patient} />
            <div className="flex gap-4 w-full">
              <button 
                onClick={() => setShowIDCard(false)}
                className="flex-1 btn-secondary"
              >
                Close
              </button>
              <button 
                onClick={() => window.print()}
                className="flex-1 btn-primary"
              >
                <Printer size={20} />
                Print Now
              </button>
            </div>
          </div>
        </div>
      )}
    </Layout>
  )
}
