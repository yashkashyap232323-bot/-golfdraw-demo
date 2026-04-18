import type { NextApiRequest, NextApiResponse } from 'next'
import { findUserByEmail, createUser } from '@/lib/mockDb'
import { signToken, setAuthCookie } from '@/lib/auth'

export default async function handler(req: NextApiRequest, res: NextApiResponse) {
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed' })
  }

  try {
    const { email, password, full_name } = req.body

    if (!email || !password || !full_name) {
      return res.status(400).json({ error: 'All fields required' })
    }

    if (password.length < 8) {
      return res.status(400).json({ error: 'Password must be at least 8 characters' })
    }

    if (findUserByEmail(email.toLowerCase().trim())) {
      return res.status(409).json({ error: 'An account with this email already exists' })
    }

    const user = createUser({
      email: email.toLowerCase().trim(),
      password_hash: password, // store plain for demo
      full_name,
      role: 'subscriber',
      subscription_plan: null,
      subscription_status: 'inactive',
      subscription_start_date: null,
      subscription_end_date: null,
      charity_id: null,
      charity_contribution_pct: 10,
    })

    const token = signToken({
      userId: user.id,
      email: user.email,
      role: user.role,
      name: user.full_name,
    })

    setAuthCookie(res, token)

    return res.status(201).json({
      user: {
        id: user.id,
        email: user.email,
        name: user.full_name,
        role: user.role,
        subscriptionStatus: user.subscription_status,
      }
    })
  } catch (err: any) {
    console.error('Register error:', err)
    return res.status(500).json({ error: 'Registration failed: ' + err.message })
  }
}
