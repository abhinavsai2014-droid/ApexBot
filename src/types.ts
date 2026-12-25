export type ChatMode = "Auto" | "Fast" | "Code" | "Image" | "Diagram";

export interface UserProfile {
  name: string;
  day: number;
  month: number;
  year: number;
  purpose: string;
}

export interface AppSettings {
  playIntro: boolean;
  playSound: boolean;
  apiEndpoint: string;
}

export interface Message {
  id: string;
  role: "user" | "assistant";
  mode: ChatMode;
  text: string;
  code?: string;
  htmlPreview?: string;
  diagram?: string;
  imageDataUrl?: string;
  createdAt: number;
}

export interface ChatSession {
  id: string;
  title: string;
  createdAt: number;
  messages: Message[];
}

export const PURPOSES = [
  "Coding & Software Engineering",
  "Study & Exam Prep",
  "Creative Writing & Content",
  "Business & Strategy",
  "Design & Visuals",
  "Data & Research",
  "Daily Productivity",
  "General Exploration",
] as const;

export const MONTHS = [
  "January",
  "February",
  "March",
  "April",
  "May",
  "June",
  "July",
  "August",
  "September",
  "October",
  "November",
  "December",
] as const;

export function daysInMonth(month: number, year: number): number {
  return new Date(year, month, 0).getDate();
}
