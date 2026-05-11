// free  = basic score only
// full  = full breakdown + celebrity match + share card (4.99 EUR one-time)
// pro   = full + progress plan + photo uploads (12.99 EUR/month)
export type PlanId = 'free' | 'full' | 'pro'

export interface UserProfile {
  id: string
  name: string
  email: string
  passwordHash: string
  gender: 'male' | 'female' | 'other' | ''
  age: number | ''
  createdAt: string
  analysisPublic: boolean
  plan: PlanId
  freeAnalysesUsed: number
}

export interface FeatureScoreItem {
  id: string
  label: string
  labelEn: string
  score: number       // 0-100
  rank: 'top' | 'low' | null
}

export interface AnalysisRecord {
  id: string
  userId: string
  date: string
  overall: number
  symmetry: number
  facialThirds: number
  goldenRatio: number
  fiveFifths: number
  intercanthalRule: number
  jawProportion: number
  lipHarmony: number
  featureScores: FeatureScoreItem[]
  details: Record<string, string>
  imageDataUrl?: string
}

const USERS_KEY      = 'aura_users'
const SESSION_KEY    = 'aura_session'
const ANALYSES_KEY   = 'aura_analyses'

// Keep legacy keys for backwards compat
const LEGACY_PROFILE_KEY  = 'visage_profile'
const LEGACY_ANALYSIS_KEY = 'visage_last_analysis'

// ── Simple deterministic hash for demo (NOT cryptographically safe) ──
function simpleHash(str: string): string {
  let h = 5381
  for (let i = 0; i < str.length; i++) {
    h = ((h << 5) + h) ^ str.charCodeAt(i)
    h = h >>> 0
  }
  return h.toString(36)
}

// ── Users ──────────────────────────────────────────────────────────────
function getAllUsers(): UserProfile[] {
  try {
    const raw = localStorage.getItem(USERS_KEY)
    return raw ? JSON.parse(raw) : []
  } catch { return [] }
}

function saveAllUsers(users: UserProfile[]) {
  localStorage.setItem(USERS_KEY, JSON.stringify(users))
}

export function registerUser(
  name: string, email: string, password: string
): { success: boolean; error?: string } {
  const users = getAllUsers()
  if (users.find(u => u.email.toLowerCase() === email.toLowerCase())) {
    return { success: false, error: 'email_exists' }
  }
  const user: UserProfile = {
    id: typeof crypto !== 'undefined' && crypto.randomUUID
      ? crypto.randomUUID()
      : Math.random().toString(36).slice(2),
    name,
    email,
    passwordHash: simpleHash(password),
    gender: '',
    age: '',
    createdAt: new Date().toISOString(),
    analysisPublic: false,
    plan: 'free',
    freeAnalysesUsed: 0,
  }
  users.push(user)
  saveAllUsers(users)
  localStorage.setItem(SESSION_KEY, user.id)
  return { success: true }
}

export function loginUser(
  email: string, password: string
): { success: boolean; error?: string } {
  migrateLegacyIfNeeded(email, password)

  const users = getAllUsers()
  const user = users.find(u => u.email.toLowerCase() === email.toLowerCase())
  // Never distinguish "not found" from "wrong password" — prevents user enumeration
  if (!user || user.passwordHash !== simpleHash(password)) {
    return { success: false, error: 'invalid_credentials' }
  }
  localStorage.setItem(SESSION_KEY, user.id)
  return { success: true }
}

export function requestPasswordReset(
  _email: string
): { success: true } {
  // Always return success — never reveal whether an account exists with this email
  return { success: true }
}

export function deleteAccount(): void {
  const id = getCurrentUserId()
  if (!id) return
  const users = getAllUsers().filter(u => u.id !== id)
  saveAllUsers(users)
  const analyses = getAllAnalyses().filter(r => r.userId !== id)
  saveAllAnalyses(analyses)
  localStorage.removeItem(SESSION_KEY)
}

export function logoutUser() {
  localStorage.removeItem(SESSION_KEY)
}

export function getCurrentUserId(): string | null {
  return localStorage.getItem(SESSION_KEY)
}

export function loadProfile(): UserProfile | null {
  const id = getCurrentUserId()
  if (!id) return null
  const users = getAllUsers()
  return users.find(u => u.id === id) ?? null
}

export function saveProfile(p: UserProfile) {
  const users = getAllUsers()
  const idx = users.findIndex(u => u.id === p.id)
  if (idx >= 0) {
    users[idx] = p
  } else {
    users.push(p)
  }
  saveAllUsers(users)
}

// ── Plan / subscription helpers ───────────────────────────────────────
const FREE_ANALYSIS_LIMIT = 1

export function getUserPlan(): PlanId {
  return loadProfile()?.plan ?? 'free'
}

export function isPaidPlan(): boolean {
  const p = getUserPlan()
  return p === 'full' || p === 'pro'
}

export function canRunAnalysis(): { allowed: boolean; reason: 'ok' | 'not_logged_in' | 'limit_reached' } {
  const profile = loadProfile()
  if (!profile) return { allowed: false, reason: 'not_logged_in' }
  if (profile.plan !== 'free') return { allowed: true, reason: 'ok' }
  if ((profile.freeAnalysesUsed ?? 0) < FREE_ANALYSIS_LIMIT) return { allowed: true, reason: 'ok' }
  return { allowed: false, reason: 'limit_reached' }
}

export function upgradePlan(plan: PlanId): void {
  const profile = loadProfile()
  if (!profile) return
  saveProfile({ ...profile, plan })
}

export function incrementFreeAnalysisCount(): void {
  const profile = loadProfile()
  if (!profile || profile.plan !== 'free') return
  saveProfile({ ...profile, freeAnalysesUsed: (profile.freeAnalysesUsed ?? 0) + 1 })
}

// ── Analyses history ───────────────────────────────────────────────────
function getAllAnalyses(): AnalysisRecord[] {
  try {
    const raw = localStorage.getItem(ANALYSES_KEY)
    return raw ? JSON.parse(raw) : []
  } catch { return [] }
}

function saveAllAnalyses(list: AnalysisRecord[]) {
  // Keep at most 200 total records
  const trimmed = list.slice(-200)
  localStorage.setItem(ANALYSES_KEY, JSON.stringify(trimmed))
}

export function saveAnalysis(a: Omit<AnalysisRecord, 'id' | 'userId'> & { date: string }) {
  const userId = getCurrentUserId() ?? 'anonymous'
  // Never store imageDataUrl — ephemeral image data must not persist (Gemini #1, #5)
  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  const { imageDataUrl: _drop, ...safeData } = a as AnalysisRecord
  const record: AnalysisRecord = {
    ...safeData,
    id: typeof crypto !== 'undefined' && crypto.randomUUID
      ? crypto.randomUUID()
      : Math.random().toString(36).slice(2),
    userId,
    featureScores: (a as AnalysisRecord).featureScores ?? [],
  }
  const all = getAllAnalyses()
  // Keep last 10 per user
  const others = all.filter(r => r.userId !== userId)
  const mine   = all.filter(r => r.userId === userId)
  mine.push(record)
  if (mine.length > 10) mine.splice(0, mine.length - 10)
  saveAllAnalyses([...others, ...mine])
  incrementFreeAnalysisCount()
}

export function loadAnalysis(): AnalysisRecord | null {
  const userId = getCurrentUserId()
  if (!userId) return null
  const all = getAllAnalyses()
  const mine = all.filter(r => r.userId === userId)
  if (!mine.length) return null
  return mine[mine.length - 1]
}

export function loadUserAnalyses(): AnalysisRecord[] {
  const userId = getCurrentUserId()
  if (!userId) return []
  return getAllAnalyses()
    .filter(r => r.userId === userId)
    .reverse()
}

export function loadPublicAnalyses(): AnalysisRecord[] {
  const all = getAllAnalyses()
  const users = getAllUsers()
  const publicUserIds = new Set(
    users.filter(u => u.analysisPublic).map(u => u.id)
  )
  return all
    .filter(r => publicUserIds.has(r.userId))
    .reverse()
    .slice(0, 50)
}

// Returns analyses for public results page with user name attached
export interface PublicEntry {
  analysis: AnalysisRecord
  userName: string
}

export function loadPublicEntries(): PublicEntry[] {
  const all = getAllAnalyses()
  const users = getAllUsers()
  const userMap = new Map(users.map(u => [u.id, u]))
  return all
    .filter(r => userMap.get(r.userId)?.analysisPublic)
    .reverse()
    .slice(0, 50)
    .map(r => ({
      analysis: r,
      userName: userMap.get(r.userId)?.name || 'Anonymous',
    }))
}

// ── Legacy migration ───────────────────────────────────────────────────
function migrateLegacyIfNeeded(email: string, password: string) {
  try {
    const legacyRaw = localStorage.getItem(LEGACY_PROFILE_KEY)
    if (!legacyRaw) return
    const legacy = JSON.parse(legacyRaw)
    if (!legacy?.email) return

    // Only migrate if email matches
    if (legacy.email.toLowerCase() !== email.toLowerCase()) return

    const users = getAllUsers()
    if (users.find(u => u.email.toLowerCase() === email.toLowerCase())) return

    const user: UserProfile = {
      id: typeof crypto !== 'undefined' && crypto.randomUUID
        ? crypto.randomUUID()
        : Math.random().toString(36).slice(2),
      name: legacy.name ?? '',
      email: legacy.email,
      passwordHash: simpleHash(password),
      gender: legacy.gender ?? '',
      age: legacy.age ?? '',
      createdAt: legacy.createdAt ?? new Date().toISOString(),
      analysisPublic: false,
    }
    users.push(user)
    saveAllUsers(users)
    localStorage.setItem(SESSION_KEY, user.id)

    // Migrate last analysis
    const legacyAn = localStorage.getItem(LEGACY_ANALYSIS_KEY)
    if (legacyAn) {
      const an = JSON.parse(legacyAn)
      const record: AnalysisRecord = {
        ...an,
        id: Math.random().toString(36).slice(2),
        userId: user.id,
        featureScores: an.featureScores ?? [],
      }
      const all = getAllAnalyses()
      saveAllAnalyses([...all, record])
    }
  } catch { /* ignore migration errors */ }
}
