import Head from 'next/head'
import Link from 'next/link'
import { useState } from 'react'
import { useAuth } from './_app'
import Toast, { useToast } from '@/components/Toast'

export default function Register() {
  const { register } = useAuth()
  const { toast, showToast, hideToast } = useToast()
  const [form, setForm] = useState({ name: '', email: '', password: '', confirm: '' })
  const [loading, setLoading] = useState(false)

  const set = (k: string) => (e: React.ChangeEvent<HTMLInputElement>) =>
    setForm(f => ({ ...f, [k]: e.target.value }))

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (form.password !== form.confirm) {
      showToast('Passwords do not match', 'error')
      return
    }
    if (form.password.length < 8) {
      showToast('Password must be at least 8 characters', 'error')
      return
    }
    setLoading(true)
    try {
      await register(form.email, form.password, form.name)
    } catch (err: any) {
      showToast(err.message || 'Registration failed', 'error')
    } finally {
      setLoading(false)
    }
  }

  return (
    <>
      <Head><title>Create Account — GolfDraw</title></Head>
      {toast && <Toast message={toast.message} type={toast.type} onClose={hideToast} />}

      <div style={{ minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center', background: 'var(--bg)', padding: 20 }}>
        <div style={{ width: '100%', maxWidth: 460 }}>
          <div style={{ textAlign: 'center', marginBottom: 36 }}>
            <div style={{ fontFamily: 'DM Serif Display, serif', fontSize: 28, color: 'var(--green3)', marginBottom: 6 }}>⛳ GolfDraw</div>
            <div style={{ fontSize: 14, color: 'var(--text2)' }}>Create your account</div>
          </div>

          <div className="card" style={{ padding: 32 }}>
            <form onSubmit={handleSubmit}>
              <div className="form-group">
                <label>Full Name</label>
                <input type="text" value={form.name} onChange={set('name')} placeholder="James Thornton" required autoFocus />
              </div>
              <div className="form-group">
                <label>Email Address</label>
                <input type="email" value={form.email} onChange={set('email')} placeholder="you@example.com" required />
              </div>
              <div className="form-row">
                <div className="form-group">
                  <label>Password</label>
                  <input type="password" value={form.password} onChange={set('password')} placeholder="Min 8 characters" required />
                </div>
                <div className="form-group">
                  <label>Confirm Password</label>
                  <input type="password" value={form.confirm} onChange={set('confirm')} placeholder="Repeat password" required />
                </div>
              </div>

              <div style={{ padding: '12px 14px', background: 'var(--card2)', borderRadius: 8, fontSize: 12, color: 'var(--text2)', marginBottom: 16, lineHeight: 1.7 }}>
                💳 After creating your account, you'll be prompted to choose a subscription plan. Monthly (£11.99) or Yearly (£89.99 — save 37%).
              </div>

              <button type="submit" className="btn btn-primary" style={{ width: '100%' }} disabled={loading}>
                {loading ? <><span className="spinner" style={{ width: 16, height: 16 }} /> Creating account…</> : 'Create Account'}
              </button>
            </form>

            <div className="divider" />

            <div style={{ textAlign: 'center', fontSize: 13, color: 'var(--text2)' }}>
              Already have an account?{' '}
              <Link href="/login" style={{ color: 'var(--green3)', fontWeight: 600 }}>Sign in</Link>
            </div>
          </div>
        </div>
      </div>
    </>
  )
}
