import React from 'react'
import { RemedyScore } from '../lib/remedyMatcher'
import { Check, Info } from 'lucide-react'

interface RemedyResultsProps {
  results: RemedyScore[]
  selectedRemedies: string[]
  onToggleRemedy: (remedyName: string) => void
}

const KEYNOTES: Record<string, string> = {
  'Arsenicum Album': 'Prostration, fear of death, restlessness. Burning pains relieved by heat.',
  'Pulsatilla': 'Changeable symptoms, weeping mood, thirstless. Better in open air.',
  'Nux Vomica': 'Irritable, oversensitive to noise/light, sedentary. Ineffectual urging.',
  'Lycopodium': 'Right-sided complaints, flatulence, lacks confidence. Better from warm drinks.',
  'Sulphur': 'Dirty skin, ragged philosopher, burning heat. Worse standing.',
  'Natrum Muriaticum': 'Introverted, craves salt, headache like little hammers. Worse from sun.',
  'Belladonna': 'Sudden onset, red face, dilated pupils, throbbing pains. Worse from touch.',
  'Phosphorus': 'Tall, thin, bleeding tendency, craves cold water. Better from massage.',
  'Sepia': 'Indifference to family, bearing down sensation, sallow skin. Better from exercise.',
  'Bryonia': 'Worse from any motion, extreme thirst for large quantities of cold water. Better from pressure.'
}

const RemedyResults = ({ results, selectedRemedies, onToggleRemedy }: RemedyResultsProps) => {
  const maxScore = results.length > 0 ? results[0].score : 0

  return (
    <div className="space-y-4">
      <h3 className="text-xl font-bold mb-6">Top Recommended Remedies</h3>
      {results.map((remedy, index) => {
        const isSelected = selectedRemedies.includes(remedy.name)
        const scorePercentage = (remedy.score / maxScore) * 100

        return (
          <div 
            key={remedy.name}
            onClick={() => onToggleRemedy(remedy.name)}
            className={`card cursor-pointer border-2 transition-all flex items-center gap-6 ${
              isSelected ? 'border-primary bg-green-50' : 'border-gray-100 hover:border-gray-300'
            }`}
          >
            <div className="flex-shrink-0 w-12 h-12 rounded-full bg-gray-100 flex items-center justify-center text-xl font-bold text-gray-600">
              {index + 1}
            </div>
            
            <div className="flex-1">
              <div className="flex justify-between items-start mb-2">
                <h4 className="text-2xl font-bold text-gray-800">{remedy.name}</h4>
                <div className="text-right">
                  <span className="text-sm font-bold text-primary">Score: {remedy.score}</span>
                </div>
              </div>

              {/* Score Bar */}
              <div className="w-full h-2 bg-gray-100 rounded-full mb-3 overflow-hidden">
                <div 
                  className="h-full bg-primary transition-all duration-500" 
                  style={{ width: `${scorePercentage}%` }}
                ></div>
              </div>

              {/* Keynote */}
              {KEYNOTES[remedy.name] && (
                <p className="text-xs text-gray-500 italic mb-2 border-l-2 border-primary/20 pl-2">
                  {KEYNOTES[remedy.name]}
                </p>
              )}

              {/* Matched Symptoms Tags */}
              <div className="flex flex-wrap gap-1">
                {remedy.matchedSymptoms.map((s, i) => (
                  <span key={i} className="text-[10px] px-2 py-0.5 bg-gray-100 text-gray-600 rounded-full border border-gray-200">
                    {s.split(' > ').pop()}
                  </span>
                ))}
              </div>
            </div>

            <div className={`w-10 h-10 rounded-full flex items-center justify-center border-2 ${
              isSelected ? 'bg-primary border-primary text-white' : 'border-gray-200 text-transparent'
            }`}>
              <Check size={24} />
            </div>
          </div>
        )
      })}

      {results.length === 0 && (
        <div className="p-12 text-center text-gray-400 border-2 border-dashed rounded-xl">
          <Info size={48} className="mx-auto mb-4 opacity-20" />
          <p className="text-lg">No matching remedies found for selected symptoms.</p>
        </div>
      )}
    </div>
  )
}

export default RemedyResults
