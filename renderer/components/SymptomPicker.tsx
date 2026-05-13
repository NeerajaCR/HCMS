import React, { useState, useEffect } from 'react'
import { getRepertoryData, Chapter, Section, Subsection } from '../lib/repertory'
import { SelectedSymptom } from '../lib/remedyMatcher'
import { Search, X, ChevronRight, Plus } from 'lucide-react'

interface SymptomPickerProps {
  onSymptomAdd: (symptom: SelectedSymptom) => void
  selectedSymptoms: SelectedSymptom[]
  onSymptomRemove: (index: number) => void
  onIntensityChange: (index: number, intensity: number) => void
}

const SymptomPicker = ({ 
  onSymptomAdd, 
  selectedSymptoms, 
  onSymptomRemove,
  onIntensityChange
}: SymptomPickerProps) => {
  const [data, setData] = useState<{ chapters: Chapter[] } | null>(null)
  const [selectedChapter, setSelectedChapter] = useState<Chapter | null>(null)
  const [selectedSection, setSelectedSection] = useState<Section | null>(null)
  const [searchTerm, setSearchTerm] = useState('')

  useEffect(() => {
    getRepertoryData().then(setData)
  }, [])

  const handleAddSymptom = (subsection: Subsection) => {
    if (!selectedChapter || !selectedSection) return
    
    const newSymptom: SelectedSymptom = {
      chapter: selectedChapter.name,
      section: selectedSection.name,
      detail: subsection.name,
      fullPath: `${selectedChapter.name} > ${selectedSection.name} > ${subsection.name}`,
      intensity: 1,
      remedies: subsection.remedies
    }
    onSymptomAdd(newSymptom)
  }

  if (!data) return <div className="p-8 text-center">Loading Repertory...</div>

  return (
    <div className="flex flex-col h-[600px] bg-white border border-gray-200 rounded-xl overflow-hidden shadow-lg">
      {/* Search Bar */}
      <div className="p-4 border-b border-gray-100 bg-gray-50 flex gap-4">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={20} />
          <input 
            type="text" 
            placeholder="Search rubrics (e.g. Anxiety, Headache...)" 
            className="pl-10 py-2"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
        </div>
        <div className="bg-primary text-white px-4 py-2 rounded-lg font-bold">
          {selectedSymptoms.length} Symptoms Selected
        </div>
      </div>

      <div className="flex flex-1 overflow-hidden">
        {/* LEFT: Chapters */}
        <div className="w-1/4 border-r border-gray-200 overflow-y-auto bg-gray-50">
          {data.chapters.map((chapter) => (
            <button
              key={chapter.name}
              onClick={() => { setSelectedChapter(chapter); setSelectedSection(null); }}
              className={`w-full text-left p-4 hover:bg-white transition-colors border-b border-gray-100 flex justify-between items-center ${
                selectedChapter?.name === chapter.name ? 'bg-white border-l-4 border-primary font-bold text-primary' : 'text-gray-600'
              }`}
            >
              <span className="text-lg">{chapter.name}</span>
              <ChevronRight size={16} />
            </button>
          ))}
        </div>

        {/* MIDDLE: Sections & Subsections */}
        <div className="w-2/4 border-r border-gray-200 overflow-y-auto p-4">
          {selectedChapter ? (
            <div className="space-y-6">
              <h3 className="text-xl font-bold text-gray-800 border-b pb-2">{selectedChapter.name}</h3>
              {selectedChapter.sections.map((section) => (
                <div key={section.name} className="space-y-2">
                  <button 
                    onClick={() => setSelectedSection(section === selectedSection ? null : section)}
                    className={`w-full text-left font-semibold p-2 rounded hover:bg-gray-100 flex justify-between items-center ${
                      selectedSection?.name === section.name ? 'text-primary bg-green-50' : 'text-gray-700'
                    }`}
                  >
                    <span className="text-lg">{section.name}</span>
                    <ChevronRight size={18} className={`transition-transform ${selectedSection?.name === section.name ? 'rotate-90' : ''}`} />
                  </button>
                  
                  {selectedSection?.name === section.name && (
                    <div className="pl-4 space-y-1">
                      {section.subsections.map((sub) => (
                        <button
                          key={sub.name}
                          onClick={() => handleAddSymptom(sub)}
                          className="w-full text-left p-2 text-gray-600 hover:text-primary hover:bg-green-50 rounded flex justify-between items-center group"
                        >
                          <span className="text-base">{sub.name}</span>
                          <Plus size={16} className="opacity-0 group-hover:opacity-100 text-primary" />
                        </button>
                      ))}
                    </div>
                  )}
                </div>
              ))}
            </div>
          ) : (
            <div className="h-full flex flex-col items-center justify-center text-gray-400">
              <Plus size={48} className="mb-4 opacity-20" />
              <p>Select a chapter from the left</p>
            </div>
          )}
        </div>

        {/* RIGHT: Basket */}
        <div className="w-1/4 bg-gray-50 overflow-y-auto p-4">
          <h3 className="font-bold mb-4 flex items-center gap-2">
            Selected Basket
          </h3>
          <div className="space-y-3">
            {selectedSymptoms.map((s, idx) => (
              <div key={idx} className="bg-white p-3 rounded-lg border border-gray-200 shadow-sm relative group">
                <button 
                  onClick={() => onSymptomRemove(idx)}
                  className="absolute -top-2 -right-2 bg-red-500 text-white rounded-full p-1 opacity-0 group-hover:opacity-100 transition-opacity"
                >
                  <X size={12} />
                </button>
                <p className="text-[10px] uppercase font-bold text-gray-400">{s.chapter}</p>
                <p className="text-sm font-bold text-gray-800 leading-tight mb-2">{s.section} {'>'} {s.detail}</p>
                
                <div className="flex gap-1">
                  {[1, 2, 3].map((v) => (
                    <button
                      key={v}
                      onClick={() => onIntensityChange(idx, v)}
                      className={`flex-1 text-[10px] py-1 rounded border ${
                        s.intensity === v ? 'bg-primary text-white border-primary' : 'bg-gray-50 text-gray-400 border-gray-200'
                      }`}
                    >
                      {v === 1 ? 'Mild' : v === 2 ? 'Mod' : 'Sev'}
                    </button>
                  ))}
                </div>
              </div>
            ))}
            {selectedSymptoms.length === 0 && (
              <p className="text-sm text-gray-400 italic text-center py-10">No symptoms added yet</p>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}

export default SymptomPicker
