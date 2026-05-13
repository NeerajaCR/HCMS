import React, { ReactNode, useEffect, useState } from 'react'
import Link from 'next/link'
import { useRouter } from 'next/router'
import { 
  Home, 
  UserPlus, 
  Users, 
  Search, 
  Settings, 
  PlusCircle,
  Calendar
} from 'lucide-react'

interface LayoutProps {
  children: ReactNode
  title?: string
}

const Layout = ({ children, title }: LayoutProps) => {
  const router = useRouter()
const isActive = (path: string) => {
  return router.pathname === path
}
  const navItems = [
    { icon: <Home size={24} />, label: 'Dashboard', path: '/home' },
    { icon: <UserPlus size={24} />, label: 'New Patient', path: '/patients/new' },
    { icon: <Users size={24} />, label: 'Patient List', path: '/patients' },
    { icon: <Search size={24} />, label: 'Search', path: '/search' },
    { icon: <Settings size={24} />, label: 'Settings', path: '/settings' },
  ]

  const [isFirstLaunch, setIsFirstLaunch] = useState(false)
  const [setupData, setSetupData] = useState({ clinic_name: '', doctor_name: '' })

  useEffect(() => {
    const checkSettings = async () => {
      const settings: any = await window.ipc.invoke('get-settings')
      if (!settings.clinic_name) {
        setIsFirstLaunch(true)
      }
    }
    checkSettings()
  }, [])

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.ctrlKey || e.metaKey) {
        switch (e.key.toLowerCase()) {
          case 'n':
            e.preventDefault();
            router.push('/patients/new');
            break;
          case 'v':
            e.preventDefault();
            router.push('/patients'); // Go to list to select patient
            break;
          case 'f':
            e.preventDefault();
            router.push('/search');
            break;
        }
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [router]);

  return (
    <div className="flex h-screen bg-gray-50">
      {/* Sidebar */}
      <aside className="w-64 bg-white border-r border-gray-200 flex flex-col no-print">
        <div className="p-6 border-b border-gray-100">
          <h1 className="text-xl font-bold text-primary flex items-center gap-2">
            <PlusCircle className="text-primary" />
            HomeoClinic
          </h1>
        </div>
        
        <nav className="flex-1 p-4 space-y-2">
          {navItems.map((item) => (
            <Link 
              key={item.path} 
              href={item.path}
              className={`flex items-center gap-3 p-3 rounded-lg transition-colors font-medium ${
                isActive(item.path) 
                  ? 'bg-primary text-white' 
                  : 'text-gray-600 hover:bg-gray-100'
              }`}
            >
              {item.icon}
              <span className="text-lg">{item.label}</span>
            </Link>
          ))}
        </nav>

        <div className="p-4 border-t border-gray-100 text-sm text-gray-400">
          <p>Logged in as Doctor</p>
          <div className="flex items-center gap-1 mt-1">
            <Calendar size={14} />
            <span>{new Date().toLocaleDateString()}</span>
          </div>
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 flex flex-col overflow-hidden">
        {title && (
          <header className="bg-white border-b border-gray-200 p-6 no-print">
            <h1 className="text-2xl font-bold text-gray-800">{title}</h1>
          </header>
        )}
        <div className="flex-1 overflow-y-auto p-8">
          {children}
        </div>
      </main>

      {/* Onboarding Modal */}
      {isFirstLaunch && (
        <div className="fixed inset-0 bg-black/80 flex items-center justify-center z-[100] backdrop-blur-sm">
          <div className="bg-white p-10 rounded-3xl max-w-lg w-full space-y-8 shadow-2xl border-4 border-primary">
            <div className="text-center">
              <PlusCircle size={64} className="mx-auto text-primary mb-4" />
              <h2 className="text-3xl font-bold">Welcome to HomeoClinic</h2>
              <p className="text-gray-500">Let's set up your clinic profile to get started.</p>
            </div>
            
            <div className="space-y-4">
              <div>
                <label>Clinic Name</label>
                <input 
                  type="text" 
                  placeholder="e.g. Health Homeopathy Clinic"
                  value={setupData.clinic_name}
                  onChange={(e) => setSetupData({ ...setupData, clinic_name: e.target.value })}
                />
              </div>
              <div>
                <label>Doctor's Name</label>
                <input 
                  type="text" 
                  placeholder="e.g. Dr. Samuel Hahnemann"
                  value={setupData.doctor_name}
                  onChange={(e) => setSetupData({ ...setupData, doctor_name: e.target.value })}
                />
              </div>
            </div>

            <button 
              onClick={async () => {
                if (setupData.clinic_name && setupData.doctor_name) {
                  await window.ipc.invoke('save-settings', setupData)
                  setIsFirstLaunch(false)
                }
              }}
              disabled={!setupData.clinic_name || !setupData.doctor_name}
              className="btn-primary w-full py-4 text-xl"
            >
              Get Started
            </button>
          </div>
        </div>
      )}
    </div>
  )
}

export default Layout
