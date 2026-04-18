import type { NextApiRequest, NextApiResponse } from 'next'
import { db, updateUser } from '@/lib/mockDb'
import { requireAdmin } from '@/lib/auth'

export default async function handler(req: NextApiRequest, res: NextApiResponse) {
  const admin = requireAdmin(req, res)
  if (!admin) return
  if (req.method === 'GET') {
    const { search = '' } = req.query
    let users = db.users.map(u => ({ ...u, charities: db.charities.find(c => c.id === u.charity_id) }))
    if (search) users = users.filter(u => u.email.includes(search as string) || u.full_name.toLowerCase().includes((search as string).toLowerCase()))
    return res.status(200).json({ users, total: users.length })
  }
  if (req.method === 'PATCH') {
    const { user_id, subscription_status, subscription_plan } = req.body
    if (!user_id) return res.status(400).json({ error: 'user_id required' })
    const updates: any = {}
    if (subscription_status) updates.subscription_status = subscription_status
    if (subscription_plan) updates.subscription_plan = subscription_plan
    updateUser(user_id, updates)
    return res.status(200).json({ message: 'User updated' })
  }
  return res.status(405).json({ error: 'Method not allowed' })
}
