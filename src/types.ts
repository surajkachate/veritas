export interface AnalysisResult {
  label: "LABEL_0" | "LABEL_1";
  score: number;
  status?: "supported" | "untrained";
  message?: string;
  sourceName?: string;
}

export interface HistoryItem {
  id: string;
  text: string;
  label: "LABEL_0" | "LABEL_1";
  score: number;
  timestamp: number;
  inputType?: "text" | "image" | "audio" | "video";
  fileName?: string;
  status?: "supported" | "untrained";
  message?: string;
}

export const SUGGESTIONS = [
  {
    type: "REAL",
    text: "The Indian government on Tuesday announced a new policy aimed at boosting domestic semiconductor manufacturing. The initiative includes tax incentives, infrastructure support, and partnerships with global technology firms to reduce reliance on imports.",
  },
  {
    type: "FAKE",
    text: "Scientists have confirmed that drinking boiled mango leaves every night can completely cure diabetes within 15 days. Hospitals are hiding this information to protect pharmaceutical companies.",
  },
  {
    type: "FAKE",
    text: "Breaking news: The Election Commission has secretly decided to cancel all future elections and allow the current government to rule indefinitely. This information was leaked by a senior official late last night.",
  },
  {
    type: "REAL",
    text: "The United Nations has called for an immediate ceasefire after renewed violence in the region displaced thousands of civilians. Aid agencies warned that food and medical supplies are running critically low.",
  },
  {
    type: "FAKE",
    text: "A famous Bollywood actor was arrested for running an international money laundering operation involving aliens and secret offshore accounts on Mars.",
  },
  {
    type: "BORDERLINE",
    text: "A leaked report claims that major tech companies are listening to private conversations through smartphone microphones even when apps are closed, raising serious privacy concerns.",
  },
];
