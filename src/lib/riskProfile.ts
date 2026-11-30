import { QUESTIONS } from '@/content/riskProfileContent'

export interface ProfileOption {
  id: string
  label: string
  score: number
  detail: string
}

export interface ProfileQuestion {
  id: string
  dimension: string
  text: string
  options: ProfileOption[]
}

export type ProfileLevel = 'standard' | 'elevated' | 'high-risk'

export interface RiskProfile {
  level: ProfileLevel
  label: string
  summary: string
  priorityLevels: string[]
  startWith: string[]
  color: string
}

export type Answers = Record<string, string>

export const scoreAnswers = (answers: Answers): ProfileLevel => {
  // high-risk overrides
  const adversary = answers['adversary']
  const consequences = answers['consequences']
  const likelihood = answers['likelihood']
  const assets = answers['assets']

  if (assets === 'safety' && adversary === 'individual') return 'high-risk'
  if (consequences === 'physical') return 'high-risk'
  if (likelihood === 'active') return 'high-risk'

  let total = 0
  for (const question of QUESTIONS) {
    const selectedId = answers[question.id]
    const option = question.options.find((o) => o.id === selectedId)
    if (option) total += option.score
  }

  if (total >= 8) return 'high-risk'
  if (total >= 3) return 'elevated'
  return 'standard'
}

const STORAGE_KEY = 'ptp_risk_profile'

export interface StoredProfile {
  answers: Answers
  level: ProfileLevel
  savedAt: string
}

export const saveProfile = (answers: Answers, level: ProfileLevel): void => {
  try {
    const data: StoredProfile = { answers, level, savedAt: new Date().toISOString() }
    localStorage.setItem(STORAGE_KEY, JSON.stringify(data))
  } catch {
    // localStorage unavailable, fail silently
  }
}

export const loadProfile = (): StoredProfile | null => {
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    if (!raw) return null
    return JSON.parse(raw) as StoredProfile
  } catch {
    return null
  }
}

export const clearProfile = (): void => {
  try {
    localStorage.removeItem(STORAGE_KEY)
  } catch {
    /* ignore */
  }
}
