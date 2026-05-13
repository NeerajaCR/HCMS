import React from 'react'
import QRCode from 'react-qr-code'
import { User, Phone, MapPin } from 'lucide-react'

interface PatientIDCardProps {
  patient: any
}

const PatientIDCard = ({ patient }: PatientIDCardProps) => {
  return (
    <div className="w-[400px] h-[250px] bg-white border-2 border-primary rounded-2xl overflow-hidden shadow-2xl flex flex-col print:shadow-none print:border-black">
      {/* Header */}
      <div className="bg-primary p-4 text-white flex justify-between items-center print:bg-black">
        <h2 className="text-xl font-bold uppercase tracking-wider">Patient ID Card</h2>
        <span className="text-sm opacity-80">Homeopathy Clinic</span>
      </div>

      {/* Content */}
      <div className="flex-1 flex p-4 gap-4">
        {/* Left: Info */}
        <div className="flex-1 space-y-2">
          <h3 className="text-2xl font-bold text-gray-800 leading-tight">
            {patient.first_name} {patient.last_name}
          </h3>
          <div className="inline-block bg-green-50 text-primary font-bold px-3 py-1 rounded-full text-sm border border-primary/20">
            {patient.patient_code}
          </div>
          
          <div className="pt-2 space-y-1">
            <div className="flex items-center gap-2 text-sm text-gray-600">
              <User size={14} className="text-gray-400" />
              <span>{patient.age} yrs • {patient.gender}</span>
            </div>
            <div className="flex items-center gap-2 text-sm text-gray-600">
              <Phone size={14} className="text-gray-400" />
              <span>{patient.phone || 'N/A'}</span>
            </div>
            <div className="flex items-start gap-2 text-xs text-gray-400 italic">
              <MapPin size={12} className="mt-0.5" />
              <span className="truncate">{patient.address || 'No address registered'}</span>
            </div>
          </div>
        </div>

        {/* Right: QR Code */}
        <div className="w-24 flex flex-col items-center justify-center gap-2">
          <div className="bg-white p-2 border border-gray-100 rounded-lg">
            <QRCode 
              value={patient.patient_code || ''} 
              size={80}
              style={{ height: "auto", maxWidth: "100%", width: "100%" }}
            />
          </div>
          <span className="text-[10px] text-gray-400 font-bold uppercase">Scan to Find</span>
        </div>
      </div>

      {/* Footer */}
      <div className="bg-gray-50 border-t border-gray-100 p-2 text-center">
        <p className="text-[10px] text-gray-400 uppercase font-medium">Valid for all future visits. Please bring this card.</p>
      </div>
    </div>
  )
}

export default PatientIDCard
