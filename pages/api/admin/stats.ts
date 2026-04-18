import type { NextApiRequest, NextApiResponse } from 'next'
import { db, getWinners } from '@/lib/mockDb'
import { requireAdmin } from '@/lib/auth'

export default async function handler(req: NextApiRequest, res: NextApiResponse) {
  const admin = requireAdmin(req, res)
  if (!admin) return
  if (req.method === 'GET') {
    const totalUsers = db.users.filter(u => u.role !== 'admin').length
    const activeUsers = db.users.filter(u => u.subscription_status === 'active').length
    const lapsedUsers = db.users.filter(u => u.subscription_status === 'lapsed').length
    const totalCharityRaised = db.charities.reduce((s, c) => s + c.total_raised, 0)
    const latestDraw = db.draws.sort((a,b) => b.draw_year - a.draw_year || b.draw_month - a.draw_month)[0]
    return res.status(200).json({
      stats: { totalUsers, activeUsers, lapsedUsers, totalCharityRaised, prizePool: latestDraw?.total_pool || 0, jackpotPool: latestDraw?.jackpot_pool || 0 },
      recentWinners: getWinners().slice(0, 10),
      draws: db.draws,
      charityTotals: db.charities.map(c => ({ name: c.name, total_raised: c.total_raised })),
    })
  }
  return res.status(405).json({ error: 'Method not allowed' })
}
