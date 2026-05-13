import React, { useEffect, useState } from 'react'
import Head from 'next/head'
import Link from 'next/link'
import Layout from '../components/Layout'
import StatCard from '../components/StatCard'
import {
  Users,
  Calendar,
  ClipboardList,
  Plus,
  UserPlus,
  Clock
} from 'lucide-react'

export default function Dashboard() {
  const [stats, setStats] = useState({
    totalPatients: 0,
    todayVisits: 0,
    monthVisits: 0,
    totalPrescriptions: 0,
    recentPatients: [],
    todaysPatients: [],
    followUpsToday: []
  })

  useEffect(() => {
    const fetchStats = async () => {
      try {
        const data = await window.ipc.invoke('get-dashboard-stats')
        setStats(data as any)
      } catch (err) {
        console.error('Failed to fetch stats:', err)
      }
    }
    fetchStats()
  }, [])

  return (
    <Layout title="Dashboard">
      <Head>
        <title>Homeopathy Clinic - Dashboard</title>
      </Head>

      {/* Date Header */}
      <div className="flex justify-between items-center mb-8">
        <div>
          <h2 className="text-gray-500 mb-0">Welcome back, Doctor</h2>
          <p className="text-xl font-medium">{new Date().toLocaleDateString('en-US', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })}</p>
        </div>
        <div className="flex gap-4">
          <Link href="/patients/new" className="btn-secondary">
            <UserPlus size={20} />
            New Patient
          </Link>
          <Link href="/patients" className="btn-secondary">
            <Plus size={20} />
            New Visit
          </Link>
        </div>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-10">
        <StatCard
          label="Total Patients"
          value={stats.totalPatients}
          icon={<Users size={28} />}
          colorClass="border-blue-500"
        />
        <StatCard
          label="Today's Visits"
          value={stats.todayVisits}
          icon={<Calendar size={28} />}
          colorClass="border-green-500"
        />
        <StatCard
          label="This Month"
          value={stats.monthVisits}
          icon={<Clock size={28} />}
          colorClass="border-amber-500"
        />
        <StatCard
          label="Prescriptions"
          value={stats.totalPrescriptions}
          icon={<ClipboardList size={28} />}
          colorClass="border-purple-500"
        />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        {/* Today's Patients */}
        <section className="card">
          <h3 className="flex items-center gap-2 mb-6">
            <Calendar className="text-primary" />
            Today's Visits
          </h3>
          <div className="space-y-4">
            {stats.todaysPatients.length > 0 ? (
              stats.todaysPatients.map((patient: any) => (
                <div key={patient.id} className="flex justify-between items-center p-4 bg-gray-50 rounded-lg border border-gray-100">
                  <div>
                    <p className="font-bold text-lg">{patient.first_name} {patient.last_name}</p>
                    <p className="text-sm text-gray-500">{patient.patient_code} • {patient.chief_complaint}</p>
                  </div>
                  <Link href={`/patients/${patient.id}`} className="text-primary font-medium hover:underline">
                    View
                  </Link>
                </div>
              ))
            ) : (
              <p className="text-gray-400 text-center py-8">No visits recorded today</p>
            )}
          </div>
        </section>

        {/* Follow-ups due today */}
        <section className="card bg-amber-50 border-amber-100">
          <h3 className="flex items-center gap-2 mb-6 text-amber-800">
            <Clock className="text-amber-600" />
            Follow-ups Due Today
          </h3>
          <div className="space-y-4">
            {stats.followUpsToday && stats.followUpsToday.length > 0 ? (
              stats.followUpsToday.map((patient: any) => (
                <div key={patient.id} className="flex justify-between items-center p-4 bg-white rounded-lg border border-amber-200">
                  <div>
                    <p className="font-bold text-lg text-amber-900">{patient.first_name} {patient.last_name}</p>
                    <p className="text-sm text-amber-700">{patient.patient_code}</p>
                  </div>
                  <Link href={`/visits/new?patient=${patient.id}`} className="btn-primary text-sm px-4">
                    New Visit
                  </Link>
                </div>
              ))
            ) : (
              <p className="text-amber-600/50 text-center py-8 italic">No follow-ups scheduled for today</p>
            )}
          </div>
        </section>

        {/* Recent Patients */}
        <section className="card">
          <h3 className="flex items-center gap-2 mb-6">
            <Users className="text-primary" />
            Recently Registered
          </h3>
          <div className="space-y-4">
            {stats.recentPatients.length > 0 ? (
              stats.recentPatients.map((patient: any) => (
                <div key={patient.id} className="flex justify-between items-center p-4 bg-gray-50 rounded-lg border border-gray-100">
                  <div>
                    <p className="font-bold text-lg">{patient.first_name} {patient.last_name}</p>
                    <p className="text-sm text-gray-500">{patient.patient_code} • {patient.phone || 'No phone'}</p>
                  </div>
                  <div className="flex gap-2">
                    <Link
                      title="New Visit"
                      href={`/visits/new?patient=${patient.id}`} className="p-2 text-green-600 hover:bg-green-50 rounded">
                      <Plus size={20} />
                    </Link>
                    <Link
                      title="History"
                      href={`/patients/${patient.id}`} className="p-2 text-blue-600 hover:bg-blue-50 rounded">
                      <Clock size={20} />
                    </Link>
                  </div>
                </div>
              ))
            ) : (
              <p className="text-gray-400 text-center py-8">No patients registered yet</p>
            )}
          </div>
        </section>
      </div>
    </Layout>
  )
}
