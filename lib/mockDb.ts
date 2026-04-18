// In-memory mock database — works without Supabase
// Replace with real Supabase in production

import bcrypt from 'bcryptjs'

export interface User {
  id: string
  email: string
  password_hash: string
  full_name: string
  role: string
  subscription_plan: string | null
  subscription_status: string
  subscription_start_date: string | null
  subscription_end_date: string | null
  charity_id: string | null
  charity_contribution_pct: number
  created_at: string
}

export interface Score {
  id: string
  user_id: string
  score: number
  score_date: string
  course_name: string
  created_at: string
}

export interface Charity {
  id: string
  name: string
  description: string
  cause_category: string
  icon_emoji: string
  total_raised: number
  is_active: boolean
  is_featured: boolean
}

export interface Draw {
  id: string
  draw_month: number
  draw_year: number
  draw_mode: string
  winning_numbers: number[]
  total_pool: number
  jackpot_pool: number
  four_match_pool: number
  three_match_pool: number
  jackpot_rolled_over: boolean
  status: string
  published_at: string | null
  created_at: string
}

export interface Winner {
  id: string
  draw_id: string
  user_id: string
  match_type: string
  prize_amount: number
  proof_screenshot_url: string | null
  verification_status: string
  payment_status: string
  created_at: string
}

// ── Seed Data ──────────────────────────────────────────────
const adminHash = '$2a$10$kuXkl4vfVb1TjdTti9xqBOCwJ1JKdKC7XPF3i6b.wIRxiw8FHMhcG' // Admin@123

export const db = {
  users: [
    {
      id: 'admin-001',
      email: 'admin@golfdraw.com',
      password_hash: adminHash,
      full_name: 'GolfDraw Admin',
      role: 'admin',
      subscription_plan: 'yearly',
      subscription_status: 'active',
      subscription_start_date: '2026-01-01',
      subscription_end_date: '2027-01-01',
      charity_id: 'charity-001',
      charity_contribution_pct: 10,
      created_at: '2026-01-01T00:00:00Z',
    },
    {
      id: 'user-001',
      email: 'james@golfdraw.com',
      password_hash: adminHash, // same password for demo: Admin@123
      full_name: 'James Thornton',
      role: 'subscriber',
      subscription_plan: 'yearly',
      subscription_status: 'active',
      subscription_start_date: '2026-01-01',
      subscription_end_date: '2027-01-01',
      charity_id: 'charity-001',
      charity_contribution_pct: 15,
      created_at: '2026-01-15T00:00:00Z',
    },
    {
      id: 'user-002',
      email: 'sarah@golfdraw.com',
      password_hash: adminHash,
      full_name: 'Sarah Mitchell',
      role: 'subscriber',
      subscription_plan: 'monthly',
      subscription_status: 'active',
      subscription_start_date: '2026-02-01',
      subscription_end_date: '2026-05-01',
      charity_id: 'charity-002',
      charity_contribution_pct: 20,
      created_at: '2026-02-01T00:00:00Z',
    },
    {
      id: 'user-003',
      email: 'david@golfdraw.com',
      password_hash: adminHash,
      full_name: 'David Chen',
      role: 'subscriber',
      subscription_plan: 'monthly',
      subscription_status: 'lapsed',
      subscription_start_date: '2025-12-01',
      subscription_end_date: '2026-01-01',
      charity_id: 'charity-003',
      charity_contribution_pct: 10,
      created_at: '2025-12-01T00:00:00Z',
    },
  ] as User[],

  scores: [
    { id: 's1', user_id: 'user-001', score: 34, score_date: '2026-04-15', course_name: 'St Andrews Links', created_at: '2026-04-15T10:00:00Z' },
    { id: 's2', user_id: 'user-001', score: 28, score_date: '2026-04-08', course_name: 'Wentworth Club', created_at: '2026-04-08T10:00:00Z' },
    { id: 's3', user_id: 'user-001', score: 31, score_date: '2026-04-01', course_name: 'Augusta National', created_at: '2026-04-01T10:00:00Z' },
    { id: 's4', user_id: 'user-001', score: 22, score_date: '2026-03-25', course_name: 'Royal Birkdale', created_at: '2026-03-25T10:00:00Z' },
    { id: 's5', user_id: 'user-001', score: 37, score_date: '2026-03-18', course_name: 'Carnoustie Golf', created_at: '2026-03-18T10:00:00Z' },
    { id: 's6', user_id: 'user-002', score: 29, score_date: '2026-04-10', course_name: 'Gleneagles', created_at: '2026-04-10T10:00:00Z' },
    { id: 's7', user_id: 'user-002', score: 33, score_date: '2026-04-03', course_name: 'Turnberry', created_at: '2026-04-03T10:00:00Z' },
    { id: 's8', user_id: 'user-002', score: 25, score_date: '2026-03-27', course_name: 'Muirfield', created_at: '2026-03-27T10:00:00Z' },
  ] as Score[],

  charities: [
    { id: 'charity-001', name: 'Golf Cares Foundation', description: 'Providing healthcare access through golf community fundraising worldwide.', cause_category: 'Healthcare', icon_emoji: '🏥', total_raised: 42800, is_active: true, is_featured: true },
    { id: 'charity-002', name: 'Green Earth Initiative', description: 'Environmental conservation powered by sport communities across the globe.', cause_category: 'Environment', icon_emoji: '🌿', total_raised: 31200, is_active: true, is_featured: false },
    { id: 'charity-003', name: 'Youth Golf Academy', description: 'Giving underprivileged youth access to golf, mentorship, and education.', cause_category: 'Education', icon_emoji: '🌱', total_raised: 28500, is_active: true, is_featured: true },
    { id: 'charity-004', name: 'Veterans on the Fairway', description: 'Supporting veterans with therapeutic golf programmes and peer support.', cause_category: 'Veterans', icon_emoji: '🎗️', total_raised: 19700, is_active: true, is_featured: false },
  ] as Charity[],

  draws: [
    {
      id: 'draw-001',
      draw_month: 3,
      draw_year: 2026,
      draw_mode: 'random',
      winning_numbers: [7, 14, 22, 31, 34],
      total_pool: 10500,
      jackpot_pool: 4200,
      four_match_pool: 3675,
      three_match_pool: 2625,
      jackpot_rolled_over: true,
      status: 'published',
      published_at: '2026-03-31T18:00:00Z',
      created_at: '2026-03-31T18:00:00Z',
    },
  ] as Draw[],

  winners: [
    { id: 'win-001', draw_id: 'draw-001', user_id: 'user-001', match_type: '4_match', prize_amount: 1837.50, proof_screenshot_url: null, verification_status: 'approved', payment_status: 'paid', created_at: '2026-03-31T18:00:00Z' },
    { id: 'win-002', draw_id: 'draw-001', user_id: 'user-002', match_type: '3_match', prize_amount: 875.00, proof_screenshot_url: null, verification_status: 'pending', payment_status: 'pending', created_at: '2026-03-31T18:00:00Z' },
  ] as Winner[],
}

// ── Helper CRUD functions ──────────────────────────────────

export function findUserByEmail(email: string) {
  return db.users.find(u => u.email === email.toLowerCase()) || null
}

export function findUserById(id: string) {
  return db.users.find(u => u.id === id) || null
}

export function createUser(data: Omit<User, 'id' | 'created_at'>) {
  const user: User = { ...data, id: `user-${Date.now()}`, created_at: new Date().toISOString() }
  db.users.push(user)
  return user
}

export function updateUser(id: string, updates: Partial<User>) {
  const i = db.users.findIndex(u => u.id === id)
  if (i === -1) return null
  db.users[i] = { ...db.users[i], ...updates }
  return db.users[i]
}

export function getUserScores(userId: string) {
  return db.scores
    .filter(s => s.user_id === userId)
    .sort((a, b) => new Date(b.score_date).getTime() - new Date(a.score_date).getTime())
    .slice(0, 5)
}

export function addScore(data: Omit<Score, 'id' | 'created_at'>) {
  // Check duplicate date
  const dup = db.scores.find(s => s.user_id === data.user_id && s.score_date === data.score_date)
  if (dup) return { error: 'A score already exists for this date. Please edit or delete it.' }

  const score: Score = { ...data, id: `score-${Date.now()}`, created_at: new Date().toISOString() }
  db.scores.push(score)

  // Enforce max 5 — remove oldest
  const userScores = db.scores
    .filter(s => s.user_id === data.user_id)
    .sort((a, b) => new Date(b.score_date).getTime() - new Date(a.score_date).getTime())

  if (userScores.length > 5) {
    const toRemove = userScores.slice(5).map(s => s.id)
    toRemove.forEach(rid => {
      const idx = db.scores.findIndex(s => s.id === rid)
      if (idx !== -1) db.scores.splice(idx, 1)
    })
  }

  return { score }
}

export function updateScore(id: string, userId: string, updates: Partial<Score>) {
  const i = db.scores.findIndex(s => s.id === id && s.user_id === userId)
  if (i === -1) return null
  db.scores[i] = { ...db.scores[i], ...updates }
  return db.scores[i]
}

export function deleteScore(id: string, userId: string) {
  const i = db.scores.findIndex(s => s.id === id && s.user_id === userId)
  if (i === -1) return false
  db.scores.splice(i, 1)
  return true
}

export function getPublishedDraws() {
  return db.draws
    .filter(d => d.status === 'published')
    .sort((a, b) => b.draw_year - a.draw_year || b.draw_month - a.draw_month)
}

export function addDraw(draw: Omit<Draw, 'id' | 'created_at'>) {
  const d: Draw = { ...draw, id: `draw-${Date.now()}`, created_at: new Date().toISOString() }
  db.draws.push(d)
  return d
}

export function getWinners() {
  return db.winners.map(w => ({
    ...w,
    users: findUserById(w.user_id),
    draws: db.draws.find(d => d.id === w.draw_id),
  }))
}

export function addWinner(data: Omit<Winner, 'id' | 'created_at'>) {
  const w: Winner = { ...data, id: `win-${Date.now()}`, created_at: new Date().toISOString() }
  db.winners.push(w)
  return w
}

export function updateWinner(id: string, updates: Partial<Winner>) {
  const i = db.winners.findIndex(w => w.id === id)
  if (i === -1) return null
  db.winners[i] = { ...db.winners[i], ...updates }
  return db.winners[i]
}
