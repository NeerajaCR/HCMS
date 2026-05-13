import React from 'react'

interface StatCardProps {
  label: string
  value: string | number
  icon: React.ReactNode
  colorClass: string
}

const StatCard = ({ label, value, icon, colorClass }: StatCardProps) => {
  return (
    <div className={`stat-card ${colorClass}`}>
      <div className="flex justify-between items-start mb-2">
        <span className="text-gray-500 font-medium text-lg">{label}</span>
        <div className="p-2 rounded-lg bg-gray-50 text-gray-700">
          {icon}
        </div>
      </div>
      <div className="text-4xl font-bold text-gray-800">
        {value}
      </div>
    </div>
  )
}

export default StatCard
