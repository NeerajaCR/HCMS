export interface Remedy {
  name: string;
  short: string;
  grade: number;
}

export interface Subsection {
  name: string;
  remedies: Remedy[];
}

export interface Section {
  name: string;
  subsections: Subsection[];
  remedies?: Remedy[];
}

export interface Chapter {
  name: string;
  sections: Section[];
}

export interface RepertoryData {
  chapters: Chapter[];
}

let cachedData: RepertoryData | null = null;

export async function getRepertoryData(): Promise<RepertoryData> {
  if (cachedData) return cachedData;
  
  const response = await fetch('/data/kents-repertory.json');
  const data = await response.json();
  cachedData = data;
  return data;
}
