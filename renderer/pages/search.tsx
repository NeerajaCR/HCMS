import React, { useState, useEffect } from 'react'
import Head from 'next/head'
import Link from 'next/link'
import Layout from '../components/Layout'
import { Search as SearchIcon, Users, Calendar, ArrowRight, UserPlus } from 'lucide-react'

export default function SearchPage() {
  const [query, setQuery] = useState('')
  const [results, setResults] = useState([])
  const [loading, setLoading] = useState(false)

  const handleSearch = async (e?: React.FormEvent) => {
    if (e) e.preventDefault()
    if (!query.trim()) {
      setResults([])
      return
    }
    
    setLoading(true)
    try {
      const data = await window.ipc.invoke('search-patients', query)
      setResults(data as any)
    } catch (err) {
      console.error('Search failed:', err)
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    const delayDebounceFn = setTimeout(() => {
      handleSearch()
    }, 300)

    return () => clearTimeout(delayDebounceFn)
  }, [query])

  return (
    <Layout title="Advanced Search">
      <Head>
        <title>Search - HomeoClinic</title>
      </Head>

      <div className="max-w-4xl mx-auto space-y-8">
        {/* Large Search Box */}
        <div className="card shadow-lg p-8">
          <form onSubmit={handleSearch} className="relative">
            <SearchIcon className="absolute left-6 top-1/2 -translate-y-1/2 text-gray-400" size={32} />
            <input 
              type="text" 
              autoFocus
              placeholder="Search by Name, Phone, Patient Code..." 
              className="pl-16 py-6 text-2xl w-full"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
            />
          </form>
          <div className="mt-4 flex gap-4 text-sm text-gray-400">
            <span>Examples: "John", "PT-0005", "987654"</span>
          </div>
        </div>

        {/* Results */}
        <div className="space-y-4">
          <h3 className="text-xl font-bold flex items-center gap-2">
            <Users className="text-primary" />
            {loading ? 'Searching...' : `Results (${results.length})`}
          </h3>

          {results.length > 0 ? (
            <div className="grid grid-cols-1 gap-4">
              {results.map((p: any) => (
                <Link key={p.id} href={`/patients/${p.id}`} className="block">
                  <div className="card hover:border-primary transition-colors flex justify-between items-center group">
                    <div className="flex gap-6 items-center">
                      <div className="w-16 h-16 bg-gray-100 rounded-full flex items-center justify-center text-primary group-hover:bg-green-50">
                        <Users size={32} />
                      </div>
                      <div>
                        <div className="flex items-center gap-2 mb-1">
                          <span className="text-xs font-bold bg-green-50 text-primary px-2 py-0.5 rounded uppercase">
                            {p.patient_code}
                          </span>
                          <span className="text-gray-400 text-xs">
                            Registered {new Date(p.created_at).toLocaleDateString()}
                          </span>
                        </div>
                        <h4 className="text-2xl font-bold text-gray-800 group-hover:text-primary">
                          {p.first_name} {p.last_name}
                        </h4>
                        <p className="text-gray-500">
                          {p.age} yrs • {p.gender} • {p.phone || 'No phone'}
                        </p>
                      </div>
                    </div>
                    <div className="text-primary opacity-0 group-hover:opacity-100 transition-opacity">
                      <ArrowRight size={32} />
                    </div>
                  </div>
                </Link>
              ))}
            </div>
          ) : query && !loading ? (
            <div className="text-center py-20 bg-white rounded-xl border border-dashed border-gray-200">
              <SearchIcon size={48} className="mx-auto text-gray-200 mb-4" />
              <p className="text-xl text-gray-500">No matching patients found</p>
              <Link href="/patients/new" className="text-primary font-bold hover:underline mt-4 inline-block">
                Register as new patient?
              </Link>
            </div>
          ) : (
            <div className="text-center py-20 bg-white rounded-xl border border-dashed border-gray-200">
              <p className="text-gray-400 italic">Start typing to search across the database...</p>
            </div>
          )}
        </div>
      </div>
    </Layout>
  )
}
