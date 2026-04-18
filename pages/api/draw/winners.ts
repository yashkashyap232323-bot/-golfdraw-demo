import type { NextApiRequest, NextApiResponse } from 'next'
import { getWinners, updateWinner } from '@/lib/mockDb'
import { requireAuth, requireAdmin } from '@/lib/auth'

export default async function handler(req: NextApiRequest, res: NextApiResponse) {
  if (req.method === 'GET') return res.status(200).json({ winners: getWinners() })
  if (req.method === 'PATCH') {
    const admin = requireAdmin(req, res)
    if (!admin) return
    const { winner_id, verification_status, payment_status, admin_notes } = req.body
    if (!winner_id) return res.status(400).json({ error: 'winner_id required' })
    const updates: any = {}
    if (verification_status) updates.verification_status = verification_status
    if (payment_status) updates.payment_status = payment_status
    if (admin_notes) updates.admin_notes = admin_notes
    const w = updateWinner(winner_id, updates)
    return res.status(200).json({ winner: w })
  }
  if (req.method === 'POST') {
    const user = requireAuth(req, res)
    if (!user) return
    const { winner_id, proof_url } = req.body
    const w = updateWinner(winner_id, { proof_screenshot_url: proof_url })
    return res.status(200).json({ winner: w })
  }
  return res.status(405).json({ error: 'Method not allowed' })
}
