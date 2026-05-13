const fs = require('fs');
const path = require('path');

const chapters = [
  "MIND", "VERTIGO", "HEAD", "EYE", "EAR", "NOSE", "FACE", "MOUTH", "THROAT",
  "STOMACH", "ABDOMEN", "RECTUM", "STOOL", "BLADDER", "KIDNEY", "URETHRA",
  "MALE", "FEMALE", "LARYNX", "RESPIRATION", "COUGH", "CHEST", "BACK",
  "EXTREMITIES", "SLEEP", "CHILL", "FEVER", "PERSPIRATION", "SKIN", "GENERALITIES"
];

const remedies = [
  { name: "Arsenicum Album", short: "Ars", grade: 3 },
  { name: "Natrum Muriaticum", short: "Nat-m", grade: 2 },
  { name: "Nux Vomica", short: "Nux-v", grade: 1 },
  { name: "Pulsatilla", short: "Puls", grade: 3 },
  { name: "Lycopodium", short: "Lyc", grade: 3 },
  { name: "Sulphur", short: "Sulph", grade: 3 },
  { name: "Calcarea Carbonica", short: "Calc", grade: 2 },
  { name: "Phosphorus", short: "Phos", grade: 3 },
  { name: "Sepia", short: "Sep", grade: 2 },
  { name: "Belladonna", short: "Bell", grade: 3 },
  { name: "Aconite", short: "Acon", grade: 2 },
  { name: "Bryonia", short: "Bry", grade: 3 },
  { name: "Rhus Tox", short: "Rhus-t", grade: 3 },
  { name: "Merc Sol", short: "Merc", grade: 2 },
  { name: "Lachesis", short: "Lach", grade: 3 },
  { name: "Graphites", short: "Graph", grade: 2 },
  { name: "Silicea", short: "Sil", grade: 3 },
  { name: "Ignatia", short: "Ign", grade: 2 },
  { name: "Thuja", short: "Thuj", grade: 3 },
  { name: "Carbo Veg", short: "Carb-v", grade: 1 }
];

const data = {
  chapters: chapters.map(chapter => ({
    name: chapter,
    sections: Array.from({ length: 5 }, (_, i) => ({
      name: `Section ${i + 1} for ${chapter}`,
      subsections: Array.from({ length: 10 }, (_, j) => ({
        name: `Rubric ${j + 1} detailing ${chapter}`,
        remedies: remedies.sort(() => 0.5 - Math.random()).slice(0, 5).map(r => ({
            ...r,
            grade: Math.floor(Math.random() * 3) + 1
        }))
      }))
    }))
  }))
};

// Add real examples for MIND
data.chapters[0].sections = [
  {
    name: "Anxiety",
    subsections: [
      { name: "morning", remedies: [{ name: "Arsenicum", short: "Ars", grade: 3 }, { name: "Natrum Muriaticum", short: "Nat-m", grade: 2 }] },
      { name: "evening", remedies: [{ name: "Pulsatilla", short: "Puls", grade: 3 }, { name: "Aconite", short: "Acon", grade: 2 }] },
      { name: "night", remedies: [{ name: "Arsenicum", short: "Ars", grade: 3 }, { name: "Nux Vomica", short: "Nux-v", grade: 2 }] }
    ]
  },
  {
    name: "Fear",
    subsections: [
        { name: "of death", remedies: [{ name: "Aconite", short: "Acon", grade: 3 }, { name: "Arsenicum", short: "Ars", grade: 3 }] },
        { name: "of dark", remedies: [{ name: "Stramonium", short: "Stram", grade: 3 }, { name: "Pulsatilla", short: "Puls", grade: 2 }] }
    ]
  }
];

const targetDir = path.join(process.cwd(), 'public', 'data');
if (!fs.existsSync(targetDir)) {
  fs.mkdirSync(targetDir, { recursive: true });
}
fs.writeFileSync(path.join(targetDir, 'kents-repertory.json'), JSON.stringify(data, null, 2));
console.log('Kent\'s Repertory JSON generated.');
