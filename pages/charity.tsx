import Head from 'next/head'
import { useEffect, useState } from 'react'
import Layout from '@/components/Layout'
import Toast, { useToast } from '@/components/Toast'
import { useAuth } from './_app'

export default function CharityPage() {
  const { user, refreshUser } = useAuth()
  const { toast, showToast, hideToast } = useToast()
  const [charities, setCharities] = useState<any[]>([])
  const [selected, setSelected] = useState<string>('')
  const [pct, setPct] = useState(10)
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)

  useEffect(() => {
    if (user) {
      setSelected(user.charityId || '')
      setPct(user.charityContributionPct || 10)
    }
    fetch('/api/charity').then(r => r.ok ? r.json() : { charities: [] }).then(d => {
      setCharities(d.charities || [])
      setLoading(false)
    }).catch(() => setLoading(false))
  }, [user])

  const handleSave = async () => {
    if (!selected) { showToast('Please select a charity', 'error'); return }
    setSaving(true)
    try {
      const res = await fetch('/api/charity', { method: 'PATCH', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ charity_id: selected, charity_contribution_pct: pct }) })
      const data = await res.json()
      if (!res.ok) throw new Error(data.error)
      await refreshUser()
      showToast('Charity preference saved!')
    } catch (err: any) { showToast(err.message, 'error') }
    finally { setSaving(false) }
  }

  const monthlyFee = user?.subscriptionPlan === 'yearly' ? 7.50 : 11.99
  const charityAmount = (monthlyFee * pct / 100).toFixed(2)

  return (
    <>
      <Head><title>Charity — GolfDraw</title></Head>
      {toast && <Toast message={toast.message} type={toast.type} onClose={hideToast} />}
      <Layout title="Charity Selection">
        <div className="card" style={{ marginBottom: 24 }}>
          <h2 style={{ fontFamily: 'DM Serif Display, serif', fontSize: 20, marginBottom: 16 }}>Your Contribution</h2>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 10 }}>
            <span style={{ fontSize: 14, color: 'var(--text2)' }}>Percentage of subscription to charity</span>
            <span style={{ fontSize: 22, fontWeight: 700, color: 'var(--green3)' }}>{pct}%</span>
          </div>
          <input type="range" min={10} max={50} step={1} value={pct} onChange={e => setPct(Number(e.target.value))} />
          <div style={{ display: 'flex', justifyContent: 'space-between', marginTop: 8, fontSize: 12, color: 'var(--text3)' }}>
            <span>Min 10%</span>
            <span style={{ color: 'var(--green3)', fontWeight: 600 }}>≈ £{charityAmount}/month donated</span>
            <span>Max 50%</span>
          </div>
        </div>

        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 18 }}>
          <h2 style={{ fontFamily: 'DM Serif Display, serif', fontSize: 20 }}>Choose a Charity</h2>
          <button className="btn btn-primary" onClick={handleSave} disabled={saving || !selected}>
            {saving ? 'Saving…' : 'Save Selection'}
          </button>
        </div>

        {loading ? <div style={{ textAlign: 'center', padding: 40 }}><div className="spinner" /></div> : (
          <div className="grid2">
            {charities.map(c => (
              <div key={c.id} onClick={() => setSelected(c.id)} className="card" style={{ cursor: 'pointer', border: `2px solid ${selected === c.id ? 'var(--green)' : 'var(--border)'}`, background: selected === c.id ? 'var(--card2)' : 'var(--card)', transition: 'all 0.15s' }}>
                <div style={{ display: 'flex', alignItems: 'flex-start', gap: 14 }}>
                  <div style={{ fontSize: 38 }}>{c.icon_emoji}</div>
                  <div style={{ flex: 1 }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 6, flexWrap: 'wrap' }}>
                      <div style={{ fontWeight: 600, fontSize: 15 }}>{c.name}</div>
                      {selected === c.id && <span className="badge badge-green">✓ Selected</span>}
                    </div>
                    <span className="badge badge-blue" style={{ marginBottom: 10 }}>{c.cause_category}</span>
                    <p style={{ fontSize: 13, color: 'var(--text2)', lineHeight: 1.7, marginBottom: 12 }}>{c.description}</p>
                    <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 12 }}>
                      <span style={{ color: 'var(--text3)' }}>Total raised</span>
                      <span style={{ fontWeight: 700, color: 'var(--green3)' }}>£{parseFloat(c.total_raised || 0).toLocaleString()}</span>
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </Layout>
    </>
  )
}
