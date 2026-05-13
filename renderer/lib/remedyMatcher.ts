export interface SelectedSymptom {
  chapter: string;
  section: string;
  detail: string;
  fullPath: string;
  intensity: number;
  remedies: { name: string; short: string; grade: number }[];
}

export interface RemedyScore {
  name: string;
  score: number;
  matchedSymptoms: string[];
  totalGrade: number;
}

export function calculateRemedyScores(selectedSymptoms: SelectedSymptom[]): RemedyScore[] {
  const remedyScores: Record<string, RemedyScore> = {}
 
  selectedSymptoms.forEach(symptom => {
    symptom.remedies.forEach(remedy => {
      if (!remedyScores[remedy.name]) {
        remedyScores[remedy.name] = {
          name: remedy.name,
          score: 0,
          matchedSymptoms: [],
          totalGrade: 0
        }
      }
      // Grade 3 = 3 points, Grade 2 = 2 points, Grade 1 = 1 point
      // Multiply by symptom intensity (1/2/3)
      const points = remedy.grade * symptom.intensity
      remedyScores[remedy.name].score += points
      remedyScores[remedy.name].matchedSymptoms.push(symptom.fullPath)
    })
  })
 
  return Object.values(remedyScores)
    .sort((a, b) => b.score - a.score)
    .slice(0, 10)
}
