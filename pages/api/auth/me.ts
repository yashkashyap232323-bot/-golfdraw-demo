import type { NextApiRequest, NextApiResponse } from 'next'
import { findUserById } from '@/lib/mockDb'
import { getAuthUser, clearAuthCookie } from '@/lib/auth'

export default async function handler(req: NextApiRequest, res: NextApiResponse) {
  if (req.method === 'DELETE') { clearAuthCookie(res); return res.status(200).json({ message: 'Logged out' }) }
  if (req.method === 'GET') {
    const tokenUser = getAuthUser(req)
    if (!tokenUser) return res.status(401).json({ error: 'Not authenticated' })
    const user = findUserById(tokenUser.userId)
    if (!user) return res.status(404).json({ error: 'User not found' })
    return res.status(200).json({ user: { id: user.id, email: user.email, name: user.full_name, role: user.role, subscriptionStatus: user.subscription_status, subscriptionPlan: user.subscription_plan, subscriptionEndDate: user.subscription_end_date, charityId: user.charity_id, charityContributionPct: user.charity_contribution_pct } })
  }
  return res.status(405).json({ error: 'Method not allowed' })
}
