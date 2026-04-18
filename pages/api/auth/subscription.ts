import type { NextApiRequest, NextApiResponse } from 'next'
import { findUserById, updateUser } from '@/lib/mockDb'
import { requireAuth } from '@/lib/auth'

const PLANS: any = { monthly: { price: 11.99, months: 1 }, yearly: { price: 89.99, months: 12 } }

export default async function handler(req: NextApiRequest, res: NextApiResponse) {
  const user = requireAuth(req, res)
  if (!user) return
  if (req.method === 'GET') {
    const u = findUserById(user.userId)
    return res.status(200).json({ subscription: { subscription_plan: u?.subscription_plan, subscription_status: u?.subscription_status, subscription_end_date: u?.subscription_end_date } })
  }
  if (req.method === 'POST') {
    const { plan } = req.body
    if (!plan || !PLANS[plan]) return res.status(400).json({ error: 'Plan must be monthly or yearly' })
    const end = new Date(); end.setMonth(end.getMonth() + PLANS[plan].months)
    updateUser(user.userId, { subscription_plan: plan, subscription_status: 'active', subscription_start_date: new Date().toISOString(), subscription_end_date: end.toISOString() })
    return res.status(200).json({ message: 'Subscription activated!', plan, endDate: end.toISOString() })
  }
  if (req.method === 'DELETE') {
    updateUser(user.userId, { subscription_status: 'cancelled' })
    return res.status(200).json({ message: 'Subscription cancelled' })
  }
  return res.status(405).json({ error: 'Method not allowed' })
}
