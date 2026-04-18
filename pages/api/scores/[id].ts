import type { NextApiRequest, NextApiResponse } from 'next'
import { db, updateScore, deleteScore } from '@/lib/mockDb'
import { requireAuth } from '@/lib/auth'

export default async function handler(req: NextApiRequest, res: NextApiResponse) {
  const user = requireAuth(req, res)
  if (!user) return
  const { id } = req.query as { id: string }
  const score = db.scores.find(s => s.id === id)
  if (!score) return res.status(404).json({ error: 'Score not found' })
  if (score.user_id !== user.userId) return res.status(403).json({ error: 'Forbidden' })
  if (req.method === 'PUT') {
    const { score: newScore, course_name } = req.body
    const scoreNum = parseInt(newScore)
    if (isNaN(scoreNum) || scoreNum < 1 || scoreNum > 45) return res.status(400).json({ error: 'Score must be between 1 and 45' })
    const updated = updateScore(id, user.userId, { score: scoreNum, course_name })
    return res.status(200).json({ score: updated })
  }
  if (req.method === 'DELETE') {
    deleteScore(id, user.userId)
    return res.status(200).json({ message: 'Score deleted' })
  }
  return res.status(405).json({ error: 'Method not allowed' })
}
