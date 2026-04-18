import type { NextApiRequest, NextApiResponse } from 'next'
import { getUserScores, addScore } from '@/lib/mockDb'
import { requireAuth } from '@/lib/auth'

export default async function handler(req: NextApiRequest, res: NextApiResponse) {
  const user = requireAuth(req, res)
  if (!user) return
  if (req.method === 'GET') {
    return res.status(200).json({ scores: getUserScores(user.userId) })
  }
  if (req.method === 'POST') {
    const { score, score_date, course_name } = req.body
    if (!score || !score_date || !course_name) return res.status(400).json({ error: 'Score, date, and course name are required' })
    const scoreNum = parseInt(score)
    if (isNaN(scoreNum) || scoreNum < 1 || scoreNum > 45) return res.status(400).json({ error: 'Score must be between 1 and 45 (Stableford format)' })
    const result = addScore({ user_id: user.userId, score: scoreNum, score_date, course_name })
    if ('error' in result) return res.status(409).json({ error: result.error })
    return res.status(201).json({ score: result.score })
  }
  return res.status(405).json({ error: 'Method not allowed' })
}
