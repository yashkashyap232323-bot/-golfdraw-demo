import Head from 'next/head'
import Link from 'next/link'
import { useState } from 'react'
import { useAuth } from './_app'
import Toast, { useToast } from '@/components/Toast'

export default function Login() {
  const { login } = useAuth()
  const { toast, showToast, hideToast } = useToast()
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [loading, setLoading] = useState(false)

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setLoading(true)
    try {
      await login(email, password)
    } catch (err: any) {
      showToast(err.message || 'Login failed', 'error')
    } finally {
      setLoading(false)
    }
  }

  return (
    <>
      <Head><title>Sign In — GolfDraw</title></Head>
      {toast && <Toast message={toast.message} type={toast.type} onClose={hideToast} />}

      <div style={{ minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center', background: 'var(--bg)', padding: 20 }}>
        <div style={{ width: '100%', maxWidth: 420 }}>
          {/* Logo */}
          <div style={{ textAlign: 'center', marginBottom: 36 }}>
            <div style={{ fontFamily: 'DM Serif Display, serif', fontSize: 28, color: 'var(--green3)', marginBottom: 6 }}>⛳ GolfDraw</div>
            <div style={{ fontSize: 14, color: 'var(--text2)' }}>Sign in to your account</div>
          </div>

          <div className="card" style={{ padding: 32 }}>
            <form onSubmit={handleSubmit}>
              <div className="form-group">
                <label>Email address</label>
                <input type="email" value={email} onChange={e => setEmail(e.target.value)} placeholder="you@example.com" required autoFocus />
              </div>
              <div className="form-group">
                <label>Password</label>
                <input type="password" value={password} onChange={e => setPassword(e.target.value)} placeholder="••••••••" required />
              </div>
              <button type="submit" className="btn btn-primary" style={{ width: '100%', marginTop: 8 }} disabled={loading}>
                {loading ? <><span className="spinner" style={{ width: 16, height: 16 }} /> Signing in…</> : 'Sign In'}
              </button>
            </form>

            <div className="divider" />

            <div style={{ textAlign: 'center', fontSize: 13, color: 'var(--text2)' }}>
              Don't have an account?{' '}
              <Link href="/register" style={{ color: 'var(--green3)', fontWeight: 600 }}>Create one</Link>
            </div>

            {/* Demo credentials hint */}
            <div style={{ marginTop: 16, padding: '12px 14px', background: 'var(--card2)', borderRadius: 8, fontSize: 12, color: 'var(--text3)' }}>
              <strong style={{ color: 'var(--text2)' }}>Demo credentials:</strong><br />
              Admin: admin@golfdraw.com / Admin@123<br />
              Or register a new account below
            </div>
          </div>

          <div style={{ textAlign: 'center', marginTop: 20 }}>
            <Link href="/" style={{ fontSize: 13, color: 'var(--text3)' }}>← Back to home</Link>
          </div>
        </div>
      </div>
    </>
  )
}
