import React, { useState, useEffect } from 'react'
import Head from 'next/head'
import Link from 'next/link'
import Layout from '../../components/Layout'
import { Search, UserPlus, FileText, PlusCircle, Users } from 'lucide-react'

export default function PatientList() {
  const [patients, setPatients] = useState([])
  const [searchTerm, setSearchTerm] = useState('')
  const [filter, setFilter] = useState('All')

  const fetchPatients = async () => {
    try {
      const data = searchTerm 
        ? await window.ipc.invoke('search-patients', searchTerm)
        : await window.ipc.invoke('get-patients')
      setPatients(data as any)
    } catch (err) {
      console.error('Failed to fetch patients:', err)
    }
  }

  useEffect(() => {
    fetchPatients()
  }, [searchTerm])

  return (
    <Layout title="Patient List">
      <Head>
        <title>Patients - Homeopathy Clinic</title>
      </Head>

      <div className="flex flex-col md:flex-row gap-4 mb-8">
        <div className="flex-1 relative">
          <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400" size={24} />
          <input 
            type="text" 
            placeholder="Search by name, phone or code..." 
            className="pl-12 py-4 text-xl"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
        </div>
        <div className="flex gap-2">
          {['All', 'Male', 'Female', 'Today'].map((f) => (
            <button 
              key={f}
              onClick={() => setFilter(f)}
              className={`px-4 py-2 rounded-lg font-medium ${
                filter === f ? 'bg-primary text-white' : 'bg-white border border-gray-200 text-gray-600 hover:bg-gray-50'
              }`}
            >
              {f}
            </button>
          ))}
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
        {patients.length > 0 ? (
          patients.map((patient: any) => (
            <div key={patient.id} className="card flex flex-col justify-between">
              <div>
                <div className="flex justify-between items-start mb-2">
                  <span className="text-sm font-bold text-primary bg-green-50 px-2 py-1 rounded">
                    {patient.patient_code}
                  </span>
                  <span className="text-gray-500 text-sm">
                    {new Date(patient.created_at).toLocaleDateString()}
                  </span>
                </div>
                <h3 className="text-2xl font-bold mb-1">{patient.first_name} {patient.last_name}</h3>
                <p className="text-gray-600 mb-4">{patient.age} years • {patient.gender}</p>
                
                <div className="space-y-1 text-sm text-gray-500 mb-6">
                  <p>📞 {patient.phone || 'No phone'}</p>
                  <p>📍 {patient.address || 'No address'}</p>
                </div>
              </div>

              <div className="flex gap-2 border-t pt-4">
                <Link href={`/patients/${patient.id}`} className="flex-1 btn-secondary text-sm">
                  <FileText size={18} />
                  History
                </Link>
                <Link href={`/visits/new?patient=${patient.id}`} className="flex-1 btn-primary text-sm">
                  <PlusCircle size={18} />
                  New Visit
                </Link>
              </div>
            </div>
          ))
        ) : (
          <div className="col-span-full text-center py-20 bg-white rounded-xl border border-dashed border-gray-300">
            <Users size={48} className="mx-auto text-gray-300 mb-4" />
            <p className="text-xl text-gray-500 mb-6">No patients found</p>
            <Link href="/patients/new" className="btn-primary inline-flex">
              <UserPlus size={20} />
              Register New Patient
            </Link>
          </div>
        )}
      </div>
    </Layout>
  )
}
