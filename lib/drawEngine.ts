// Draw engine — random and weighted algorithm modes

export type DrawMode = 'random' | 'weighted_high' | 'weighted_low'

/**
 * Generate 5 winning numbers using specified mode
 * Numbers are drawn from the range of valid Stableford scores (1–45)
 */
export function generateDrawNumbers(
  mode: DrawMode,
  allUserScores?: number[]
): number[] {
  if (mode === 'random' || !allUserScores || allUserScores.length === 0) {
    return generateRandom()
  }
  if (mode === 'weighted_high') {
    return generateWeighted(allUserScores, 'high')
  }
  if (mode === 'weighted_low') {
    return generateWeighted(allUserScores, 'low')
  }
  return generateRandom()
}

function generateRandom(): number[] {
  const nums = new Set<number>()
  while (nums.size < 5) {
    nums.add(Math.floor(Math.random() * 45) + 1)
  }
  return Array.from(nums).sort((a, b) => a - b)
}

function generateWeighted(scores: number[], bias: 'high' | 'low'): number[] {
  // Count frequency of each score
  const freq: Record<number, number> = {}
  scores.forEach(s => { freq[s] = (freq[s] || 0) + 1 })

  // Build weighted pool
  const pool: number[] = []
  Object.entries(freq).forEach(([score, count]) => {
    const weight = bias === 'high' ? count : Math.max(1, 10 - count)
    for (let i = 0; i < weight * 3; i++) {
      pool.push(Number(score))
    }
  })

  // Fill remaining with random if pool too small
  while (pool.length < 5) {
    pool.push(Math.floor(Math.random() * 45) + 1)
  }

  // Pick 5 unique from pool
  const picked = new Set<number>()
  let attempts = 0
  while (picked.size < 5 && attempts < 200) {
    const idx = Math.floor(Math.random() * pool.length)
    picked.add(pool[idx])
    attempts++
  }
  // Fallback if not enough unique
  while (picked.size < 5) {
    picked.add(Math.floor(Math.random() * 45) + 1)
  }

  return Array.from(picked).sort((a, b) => a - b)
}

/**
 * Count how many of a user's scores match the winning numbers
 */
export function countMatches(userNumbers: number[], winningNumbers: number[]): number {
  const winSet = new Set(winningNumbers)
  return userNumbers.filter(n => winSet.has(n)).length
}

/**
 * Determine match tier from match count
 */
export function getMatchTier(matchCount: number): '5_match' | '4_match' | '3_match' | null {
  if (matchCount >= 5) return '5_match'
  if (matchCount === 4) return '4_match'
  if (matchCount === 3) return '3_match'
  return null
}

/**
 * Calculate prize pool distribution from total subscribers
 */
export function calculatePrizePools(
  totalSubscribers: number,
  monthlyRate = 11.99,
  yearlyMonthlyRate = 7.50,
  yearlyRatio = 0.45,
  rolloverAmount = 0
) {
  const avgRate = monthlyRate * (1 - yearlyRatio) + yearlyMonthlyRate * yearlyRatio
  const totalRevenue = totalSubscribers * avgRate
  // 70% of revenue goes to prize pool (remainder: 20% ops, 10% charity base)
  const prizePool = totalRevenue * 0.70 + rolloverAmount

  return {
    total: Math.round(prizePool * 100) / 100,
    jackpot: Math.round(prizePool * 0.40 * 100) / 100,
    fourMatch: Math.round(prizePool * 0.35 * 100) / 100,
    threeMatch: Math.round(prizePool * 0.25 * 100) / 100,
  }
}

/**
 * Calculate individual prize per winner in a tier
 */
export function calcPrizePerWinner(tierPool: number, winnerCount: number): number {
  if (winnerCount === 0) return 0
  return Math.round((tierPool / winnerCount) * 100) / 100
}
