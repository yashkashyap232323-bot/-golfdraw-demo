import type { NextApiRequest, NextApiResponse } from 'next'
import { db } from '@/lib/mockDb'
import { requireAdmin } from '@/lib/auth'

export default async function handler(req: NextApiRequest, res: NextApiResponse) {
  const admin = requireAdmin(req, res)
  if (!admin) return
  if (req.method === 'GET') return res.status(200).json({ charities: db.charities })
  if (req.method === 'POST') {
    const { name, description, cause_category, icon_emoji, website_url, is_featured } = req.body
    if (!name) return res.status(400).json({ error: 'Name required' })
    const c = { id: `charity-${Date.now()}`, name, description, cause_category, icon_emoji: icon_emoji || '💚', total_raised: 0, is_active: true, is_featured: is_featured || false, website_url }
    db.charities.push(c as any)
    return res.status(201).json({ charity: c })
  }
  if (req.method === 'PATCH') {
    const { id, ...updates } = req.body
    const i = db.charities.findIndex(c => c.id === id)
    if (i === -1) return res.status(404).json({ error: 'Not found' })
    db.charities[i] = { ...db.charities[i], ...updates }
    return res.status(200).json({ charity: db.charities[i] })
  }
  if (req.method === 'DELETE') {
    const { id } = req.body
    const i = db.charities.findIndex(c => c.id === id)
    if (i !== -1) db.charities[i].is_active = false
    return res.status(200).json({ message: 'Charity deactivated' })
  }
  return res.status(405).json({ error: 'Method not allowed' })
}
