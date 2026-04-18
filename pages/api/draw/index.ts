import type { NextApiRequest, NextApiResponse } from 'next'
import { db, addDraw, addWinner, getUserScores } from '@/lib/mockDb'
import { requireAdmin } from '@/lib/auth'
import { generateDrawNumbers, countMatches, getMatchTier, calcPrizePerWinner, calculatePrizePools } from '@/lib/drawEngine'

export default async function handler(req: NextApiRequest, res: NextApiResponse) {
  if (req.method === 'GET') {
    return res.status(200).json({ draws: db.draws.filter(d => d.status === 'published').sort((a,b) => b.draw_year - a.draw_year || b.draw_month - a.draw_month) })
  }
  const admin = requireAdmin(req, res)
  if (!admin) return
  if (req.method === 'POST') {
    const { action, draw_mode, month, year } = req.body
    const drawMonth = month || new Date().getMonth() + 1
    const drawYear = year || new Date().getFullYear()
    const activeUsers = db.users.filter(u => u.subscription_status === 'active')
    const allScores = activeUsers.flatMap(u => getUserScores(u.id).map(s => s.score))
    const winningNumbers = generateDrawNumbers(draw_mode || 'random', allScores)
    const prevMonth = drawMonth === 1 ? 12 : drawMonth - 1
    const prevYear = drawMonth === 1 ? drawYear - 1 : drawYear
    const prevDraw = db.draws.find(d => d.draw_month === prevMonth && d.draw_year === prevYear)
    const rollover = prevDraw?.jackpot_rolled_over ? prevDraw.jackpot_pool : 0
    const pools = calculatePrizePools(activeUsers.length, 11.99, 7.50, 0.45, rollover)
    if (action === 'simulate') {
      return res.status(200).json({ simulation: true, winning_numbers: winningNumbers, pools, total_eligible_users: activeUsers.length, draw_mode })
    }
    // Publish
    const newDraw = addDraw({ draw_month: drawMonth, draw_year: drawYear, draw_mode, winning_numbers: winningNumbers, total_pool: pools.total, jackpot_pool: pools.jackpot, four_match_pool: pools.fourMatch, three_match_pool: pools.threeMatch, jackpot_rolled_over: false, status: 'published', published_at: new Date().toISOString() })
    const tierWinners: Record<string, string[]> = { '5_match': [], '4_match': [], '3_match': [] }
    for (const u of activeUsers) {
      const userNums = getUserScores(u.id).map(s => s.score)
      if (userNums.length < 3) continue
      const matchCount = countMatches(userNums, winningNumbers)
      const tier = getMatchTier(matchCount)
      if (tier) tierWinners[tier].push(u.id)
    }
    for (const [tier, winnerIds] of Object.entries(tierWinners)) {
      const pool = tier === '5_match' ? pools.jackpot : tier === '4_match' ? pools.fourMatch : pools.threeMatch
      const prizeEach = calcPrizePerWinner(pool, winnerIds.length)
      for (const userId of winnerIds) {
        addWinner({ draw_id: newDraw.id, user_id: userId, match_type: tier, prize_amount: prizeEach, proof_screenshot_url: null, verification_status: 'pending', payment_status: 'pending' })
      }
    }
    const jackpotWon = tierWinners['5_match'].length > 0
    newDraw.jackpot_rolled_over = !jackpotWon
    return res.status(200).json({ message: 'Draw published!', draw_id: newDraw.id, winning_numbers: winningNumbers, winners: { '5_match': tierWinners['5_match'].length, '4_match': tierWinners['4_match'].length, '3_match': tierWinners['3_match'].length }, jackpot_rolled_over: !jackpotWon, pools })
  }
  return res.status(405).json({ error: 'Method not allowed' })
}
