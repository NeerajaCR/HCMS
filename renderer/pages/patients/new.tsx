import React, { useState } from 'react'
import Head from 'next/head'
import { useRouter } from 'next/router'
import Layout from '../../components/Layout'
import { Save, ArrowLeft } from 'lucide-react'

export default function NewPatient() {
  const router = useRouter()
  const [formData, setFormData] = useState({
    first_name: '',
    last_name: '',
    age: '',
    gender: 'Male',
    phone: '',
    address: '',
    occupation: '',
    constitution: 'Unknown'
  })

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => {
    setFormData({ ...formData, [e.target.name]: e.target.value })
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    try {
      const result: any = await window.ipc.invoke('save-patient', formData)
      router.push(`/visits/new?patient=${result.id}`)
    } catch (err) {
      console.error('Failed to save patient:', err)
      alert('Error saving patient. Please try again.')
    }
  }

  return (
    <Layout title="Register New Patient">
      <Head>
        <title>New Patient - Homeopathy Clinic</title>
      </Head>

      <button 
        onClick={() => router.back()}
        className="btn-ghost mb-6"
      >
        <ArrowLeft size={20} />
        Back
      </button>

      <form onSubmit={handleSubmit} className="card max-w-4xl mx-auto">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-8">
          <div>
            <label htmlFor="first_name">First Name *</label>
            <input 
              type="text" 
              id="first_name" 
              name="first_name" 
              required 
              value={formData.first_name}
              onChange={handleChange}
              placeholder="e.g. John"
            />
          </div>
          <div>
            <label htmlFor="last_name">Last Name</label>
            <input 
              type="text" 
              id="last_name" 
              name="last_name" 
              value={formData.last_name}
              onChange={handleChange}
              placeholder="e.g. Doe"
            />
          </div>
          <div>
            <label htmlFor="age">Age *</label>
            <input 
              type="number" 
              id="age" 
              name="age" 
              required 
              value={formData.age}
              onChange={handleChange}
              placeholder="e.g. 45"
            />
          </div>
          <div>
            <label htmlFor="gender">Gender *</label>
            <select id="gender" name="gender" required value={formData.gender} onChange={handleChange}>
              <option value="Male">Male</option>
              <option value="Female">Female</option>
              <option value="Other">Other</option>
            </select>
          </div>
          <div>
            <label htmlFor="phone">Phone Number</label>
            <input 
              type="tel" 
              id="phone" 
              name="phone" 
              value={formData.phone}
              onChange={handleChange}
              placeholder="e.g. 9876543210"
            />
          </div>
          <div>
            <label htmlFor="occupation">Occupation</label>
            <input 
              type="text" 
              id="occupation" 
              name="occupation" 
              value={formData.occupation}
              onChange={handleChange}
              placeholder="e.g. Teacher"
            />
          </div>
          <div className="md:col-span-2">
            <label htmlFor="constitution">Constitution</label>
            <select id="constitution" name="constitution" value={formData.constitution} onChange={handleChange}>
              <option value="Unknown">Unknown</option>
              <option value="Psoric">Psoric</option>
              <option value="Sycotic">Sycotic</option>
              <option value="Syphilitic">Syphilitic</option>
              <option value="Tubercular">Tubercular</option>
            </select>
          </div>
          <div className="md:col-span-2">
            <label htmlFor="address">Address</label>
            <textarea 
              id="address" 
              name="address" 
              rows={3} 
              value={formData.address}
              onChange={handleChange}
              placeholder="Full address here..."
            ></textarea>
          </div>
        </div>

        <div className="flex justify-end">
          <button type="submit" className="btn-primary w-full text-green-500
           md:w-auto px-12 text-xl py-4">
            <Save size={24} />
            Save Patient & Start Visit
          </button>
        </div>
      </form>
    </Layout>
  )
}
