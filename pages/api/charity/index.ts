import type { NextApiRequest, NextApiResponse } from 'next'
import { db, updateUser } from '@/lib/mockDb'
import { requireAuth } from '@/lib/auth'

export default async function handler(req: NextApiRequest, res: NextApiResponse) {
  if (req.method === 'GET') {
    return res.status(200).json({ charities: db.charities.filter(c => c.is_active) })
  }
  if (req.method === 'PATCH') {
    const user = requireAuth(req, res)
    if (!user) return
    const { charity_id, charity_contribution_pct } = req.body
    if (!charity_id) return res.status(400).json({ error: 'Charity ID required' })
    const pct = parseInt(charity_contribution_pct || 10)
    if (pct < 10 || pct > 50) return res.status(400).json({ error: 'Contribution must be 10–50%' })
    updateUser(user.userId, { charity_id, charity_contribution_pct: pct })
    return res.status(200).json({ message: 'Charity updated' })
  }
  return res.status(405).json({ error: 'Method not allowed' })
}
