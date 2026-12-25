import type { AppSettings, ChatSession, UserProfile } from "../types";

const PROFILE_KEY = "apexbot.profile.v1";
const CHATS_KEY = "apexbot.chats.v1";
const SETTINGS_KEY = "apexbot.settings.v1";

export const DEFAULT_SETTINGS: AppSettings = {
  playIntro: true,
  playSound: true,
  apiEndpoint: "",
};

function readJson<T>(key: string, fallback: T): T {
  try {
    const raw = window.localStorage.getItem(key);
    if (!raw) return fallback;
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

function writeJson(key: string, value: unknown): void {
  try {
    window.localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // Ignore storage quota errors safely
  }
}

export function loadProfile(): UserProfile | null {
  const data = readJson<UserProfile | null>(PROFILE_KEY, null);
  if (!data || typeof data.name !== "string" || !data.name.trim()) return null;
  return data;
}

export function saveProfile(profile: UserProfile): void {
  writeJson(PROFILE_KEY, profile);
}

export function loadChats(): ChatSession[] {
  const data = readJson<ChatSession[]>(CHATS_KEY, []);
  return Array.isArray(data) ? data : [];
}

export function saveChats(chats: ChatSession[]): void {
  writeJson(CHATS_KEY, chats);
}

export function loadSettings(): AppSettings {
  return { ...DEFAULT_SETTINGS, ...readJson<Partial<AppSettings>>(SETTINGS_KEY, {}) };
}

export function saveSettings(settings: AppSettings): void {
  writeJson(SETTINGS_KEY, settings);
}

export function clearAllApexData(): void {
  try {
    window.localStorage.removeItem(PROFILE_KEY);
    window.localStorage.removeItem(CHATS_KEY);
    window.localStorage.removeItem(SETTINGS_KEY);
  } catch {
    // Ignore safely
  }
}
