import Head from 'next/head'
import { useState } from 'react'
import { useRouter } from 'next/router'
import Layout from '@/components/Layout'
import Toast, { useToast } from '@/components/Toast'
import { useAuth } from './_app'

export default function Subscribe() {
  const { user, refreshUser } = useAuth()
  const router = useRouter()
  const { toast, showToast, hideToast } = useToast()
  const [plan, setPlan] = useState<'monthly' | 'yearly'>('yearly')
  const [loading, setLoading] = useState(false)

  const handleSubscribe = async () => {
    setLoading(true)
    try {
      const res = await fetch('/api/auth/subscription', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ plan }),
      })
      const data = await res.json()
      if (!res.ok) throw new Error(data.error)
      await refreshUser()
      showToast('Subscription activated! Welcome to GolfDraw 🎉')
      setTimeout(() => router.push('/dashboard'), 1500)
    } catch (err: any) {
      showToast(err.message, 'error')
    } finally {
      setLoading(false)
    }
  }

  return (
    <>
      <Head><title>Subscribe — GolfDraw</title></Head>
      {toast && <Toast message={toast.message} type={toast.type} onClose={hideToast} />}
      <Layout title="Choose Your Plan">
        <div style={{ maxWidth: 640, margin: '0 auto' }}>
          <div style={{ textAlign: 'center', marginBottom: 40 }}>
            <h2 style={{ fontSize: 32, fontFamily: 'DM Serif Display, serif', marginBottom: 12 }}>Choose Your Plan</h2>
            <p style={{ color: 'var(--text2)', fontSize: 15 }}>Subscribe to enter monthly draws and support your chosen charity.</p>
          </div>

          <div className="grid2" style={{ marginBottom: 28 }}>
            {([
              { id: 'monthly', label: 'Monthly', price: '£11.99', period: '/month', desc: 'Billed monthly. Cancel anytime.', badge: null },
              { id: 'yearly', label: 'Yearly', price: '£89.99', period: '/year', desc: 'That\'s just £7.50/month. Save 37%!', badge: '⭐ Best Value' },
            ] as const).map(p => (
              <div
                key={p.id}
                onClick={() => setPlan(p.id)}
                className="card"
                style={{
                  cursor: 'pointer',
                  border: `2px solid ${plan === p.id ? 'var(--green)' : 'var(--border)'}`,
                  background: plan === p.id ? 'var(--card2)' : 'var(--card)',
                  textAlign: 'center',
                  padding: 28,
                  transition: 'all 0.15s',
                }}
              >
                {p.badge && <div style={{ fontSize: 11, color: 'var(--gold2)', marginBottom: 10, fontWeight: 600 }}>{p.badge}</div>}
                <div style={{ fontSize: 16, fontWeight: 600, marginBottom: 10 }}>{p.label}</div>
                <div style={{ fontSize: 36, fontWeight: 800, color: 'var(--green3)', lineHeight: 1 }}>{p.price}</div>
                <div style={{ fontSize: 13, color: 'var(--text3)', marginBottom: 10 }}>{p.period}</div>
                <div style={{ fontSize: 13, color: 'var(--text2)' }}>{p.desc}</div>
                {plan === p.id && <div style={{ marginTop: 14, fontSize: 13, color: 'var(--green3)', fontWeight: 600 }}>✓ Selected</div>}
              </div>
            ))}
          </div>

          <div className="card" style={{ marginBottom: 24 }}>
            <h3 style={{ fontSize: 14, marginBottom: 14, color: 'var(--text2)', textTransform: 'uppercase', letterSpacing: 1 }}>What's included</h3>
            {[
              '✓ Enter every monthly prize draw',
              '✓ Match 3, 4, or 5 numbers to win',
              '✓ 10–50% of your subscription to charity',
              '✓ Full score tracking & history',
              '✓ Winner verification & payout system',
              '✓ Cancel anytime',
            ].map(f => (
              <div key={f} style={{ padding: '8px 0', borderBottom: '1px solid var(--border)', fontSize: 14, color: 'var(--text2)' }}>{f}</div>
            ))}
          </div>

          <button
            onClick={handleSubscribe}
            className="btn btn-gold"
            style={{ width: '100%', fontSize: 15, padding: '14px' }}
            disabled={loading}
          >
            {loading ? <><span className="spinner" style={{ width: 16, height: 16 }} /> Processing…</> : `Subscribe — ${plan === 'yearly' ? '£89.99/yr' : '£11.99/mo'}`}
          </button>

          <div style={{ textAlign: 'center', marginTop: 14, fontSize: 12, color: 'var(--text3)' }}>
            🔒 Secure payment via Stripe · No hidden fees
          </div>
        </div>
      </Layout>
    </>
  )
}
