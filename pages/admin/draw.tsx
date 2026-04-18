import Head from 'next/head'
import { useState } from 'react'
import Layout from '@/components/Layout'
import Toast, { useToast } from '@/components/Toast'

export default function AdminDraw() {
  const { toast, showToast, hideToast } = useToast()
  const [mode, setMode] = useState('random')
  const [simResult, setSimResult] = useState<any>(null)
  const [loading, setLoading] = useState(false)
  const [publishing, setPublishing] = useState(false)

  const now = new Date()

  const runAction = async (action: 'simulate' | 'publish') => {
    action === 'simulate' ? setLoading(true) : setPublishing(true)
    try {
      const res = await fetch('/api/draw', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ action, draw_mode: mode, month: now.getMonth() + 1, year: now.getFullYear() }),
      })
      const data = await res.json()
      if (!res.ok) throw new Error(data.error)
      setSimResult(data)
      showToast(action === 'simulate' ? 'Simulation complete!' : 'Draw published successfully! 🎉')
    } catch (err: any) {
      showToast(err.message, 'error')
    } finally {
      action === 'simulate' ? setLoading(false) : setPublishing(false)
    }
  }

  return (
    <>
      <Head><title>Draw Engine — Admin</title></Head>
      {toast && <Toast message={toast.message} type={toast.type} onClose={hideToast} />}
      <Layout title="Draw Engine">
        <div className="grid2" style={{ marginBottom: 24 }}>
          {/* Config */}
          <div className="card">
            <h2 style={{ fontFamily: 'DM Serif Display, serif', fontSize: 20, marginBottom: 20 }}>Draw Configuration</h2>
            <div className="form-group">
              <label>Current Month</label>
              <input value={`${['January','February','March','April','May','June','July','August','September','October','November','December'][now.getMonth()]} ${now.getFullYear()}`} readOnly />
            </div>
            <div className="form-group">
              <label>Draw Mode</label>
              <select value={mode} onChange={e => setMode(e.target.value)}>
                <option value="random">Random (Standard Lottery)</option>
                <option value="weighted_high">Algorithmic — Weighted by Highest Scores</option>
                <option value="weighted_low">Algorithmic — Weighted by Lowest Scores</option>
              </select>
            </div>
            <div style={{ padding: '12px 14px', background: 'var(--card2)', borderRadius: 8, fontSize: 12, color: 'var(--text2)', marginBottom: 20, lineHeight: 1.7 }}>
              <strong>Random:</strong> Standard lottery-style, equal probability for all numbers 1–45.<br />
              <strong>Weighted High:</strong> Numbers matching frequently high user scores are more likely.<br />
              <strong>Weighted Low:</strong> Numbers matching less common scores are more likely.
            </div>
            <div style={{ display: 'flex', gap: 12 }}>
              <button className="btn btn-outline" onClick={() => runAction('simulate')} disabled={loading}>
                {loading ? <><span className="spinner" style={{ width: 14, height: 14 }} /> Simulating…</> : '▶ Run Simulation'}
              </button>
              <button className="btn btn-primary" onClick={() => {
                if (!confirm('Publish this draw to all users? This cannot be undone.')) return
                runAction('publish')
              }} disabled={publishing}>
                {publishing ? <><span className="spinner" style={{ width: 14, height: 14 }} /> Publishing…</> : '🚀 Publish Draw'}
              </button>
            </div>
          </div>

          {/* Simulation result */}
          <div className="card">
            <h2 style={{ fontFamily: 'DM Serif Display, serif', fontSize: 20, marginBottom: 20 }}>
              {simResult?.simulation ? 'Simulation Result' : 'Published Result'}
            </h2>
            {simResult ? (
              <>
                <div style={{ fontSize: 12, color: 'var(--text3)', marginBottom: 14 }}>
                  {simResult.simulation ? '⚠ Simulation only — not published to users' : '✓ Published to all users'}
                </div>
                <div style={{ fontSize: 12, color: 'var(--text2)', marginBottom: 10 }}>Winning numbers:</div>
                <div style={{ display: 'flex', gap: 10, marginBottom: 20, flexWrap: 'wrap' }}>
                  {(simResult.winning_numbers || []).map((n: number) => (
                    <div key={n} className="draw-ball">{n}</div>
                  ))}
                </div>
                <div className="divider" />
                <div style={{ fontSize: 13, color: 'var(--text2)' }}>
                  <div style={{ marginBottom: 6 }}>Eligible users: <strong style={{ color: 'var(--text)' }}>{simResult.total_eligible_users || simResult.winners?.['5_match'] !== undefined ? '—' : 0}</strong></div>
                  {simResult.pools && (
                    <>
                      <div style={{ marginBottom: 6 }}>Total pool: <strong style={{ color: 'var(--gold2)' }}>£{simResult.pools.total?.toFixed(2)}</strong></div>
                      <div style={{ marginBottom: 6 }}>Jackpot (40%): <strong style={{ color: 'var(--gold2)' }}>£{simResult.pools.jackpot?.toFixed(2)}</strong></div>
                      <div style={{ marginBottom: 6 }}>4-Match (35%): <strong>£{simResult.pools.fourMatch?.toFixed(2)}</strong></div>
                      <div>3-Match (25%): <strong>£{simResult.pools.threeMatch?.toFixed(2)}</strong></div>
                    </>
                  )}
                  {simResult.winners && (
                    <div style={{ marginTop: 12, padding: '10px 14px', background: 'var(--card2)', borderRadius: 8 }}>
                      <div style={{ fontWeight: 600, marginBottom: 6 }}>Winners found:</div>
                      <div>5-match: {simResult.winners['5_match']} · 4-match: {simResult.winners['4_match']} · 3-match: {simResult.winners['3_match']}</div>
                      {simResult.jackpot_rolled_over && <div style={{ marginTop: 6, color: 'var(--gold2)' }}>⚡ Jackpot rolls over to next month</div>}
                    </div>
                  )}
                </div>
              </>
            ) : (
              <div style={{ color: 'var(--text3)', fontSize: 14, textAlign: 'center', padding: '32px 0' }}>
                Run a simulation first to preview results before publishing
              </div>
            )}
          </div>
        </div>

        {/* Prize pool table */}
        <div className="card">
          <h2 style={{ fontFamily: 'DM Serif Display, serif', fontSize: 18, marginBottom: 16 }}>Prize Pool Distribution</h2>
          <table className="data-table">
            <thead>
              <tr><th>Match Tier</th><th>Pool Share</th><th>Est. Amount</th><th>Rollover?</th><th>Notes</th></tr>
            </thead>
            <tbody>
              {[
                { tier: '5-Number Match (Jackpot)', share: '40%', amt: '£4,200', rollover: true, note: 'Carries to next month if unclaimed' },
                { tier: '4-Number Match', share: '35%', amt: '£3,675', rollover: false, note: 'Split equally among all 4-match winners' },
                { tier: '3-Number Match', share: '25%', amt: '£2,625', rollover: false, note: 'Split equally among all 3-match winners' },
              ].map(r => (
                <tr key={r.tier}>
                  <td style={{ fontWeight: 600 }}>{r.tier}</td>
                  <td><span className="badge badge-blue">{r.share}</span></td>
                  <td style={{ fontWeight: 700, color: 'var(--gold2)' }}>{r.amt}</td>
                  <td><span className={`badge ${r.rollover ? 'badge-gold' : 'badge-red'}`}>{r.rollover ? 'Yes' : 'No'}</span></td>
                  <td style={{ fontSize: 12, color: 'var(--text3)' }}>{r.note}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Layout>
    </>
  )
}
