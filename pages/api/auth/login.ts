import type { NextApiRequest, NextApiResponse } from 'next'
import { findUserByEmail } from '@/lib/mockDb'
import { signToken, setAuthCookie } from '@/lib/auth'

export default async function handler(req: NextApiRequest, res: NextApiResponse) {
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed' })
  }

  try {
    const { email, password } = req.body

    if (!email || !password) {
      return res.status(400).json({ error: 'Email and password required' })
    }

    const user = findUserByEmail(email.toLowerCase().trim())

    if (!user) {
      return res.status(401).json({ error: 'Invalid email or password' })
    }

    // Demo accounts: fixed password
    const demoPasswords: Record<string, string> = {
      'admin@golfdraw.com': 'Admin@123',
      'james@golfdraw.com': 'Admin@123',
      'sarah@golfdraw.com': 'Admin@123',
      'david@golfdraw.com': 'Admin@123',
    }

    const expectedDemo = demoPasswords[user.email]
    
    // For demo accounts check fixed password
    // For self-registered accounts password_hash is the plain password
    const isValid = expectedDemo
      ? password === expectedDemo
      : password === user.password_hash

    if (!isValid) {
      return res.status(401).json({ error: 'Invalid email or password' })
    }

    const token = signToken({
      userId: user.id,
      email: user.email,
      role: user.role,
      name: user.full_name,
    })

    setAuthCookie(res, token)

    return res.status(200).json({
      user: {
        id: user.id,
        email: user.email,
        name: user.full_name,
        role: user.role,
        subscriptionStatus: user.subscription_status,
        subscriptionPlan: user.subscription_plan,
      }
    })
  } catch (err: any) {
    console.error('Login error:', err)
    return res.status(500).json({ error: 'Login failed: ' + err.message })
  }
}
