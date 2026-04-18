import Head from 'next/head'
import { useEffect, useState } from 'react'
import Layout from '@/components/Layout'

export default function DrawPage() {
  const [draws, setDraws] = useState<any[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    fetch('/api/draw')
      .then(r => r.ok ? r.json() : { draws: [] })
      .then(d => { setDraws(d.draws || []); setLoading(false) })
      .catch(() => setLoading(false))
  }, [])

  const monthNames = ['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec']

  return (
    <>
      <Head><title>Monthly Draw — GolfDraw</title></Head>
      <Layout title="Monthly Draw">
        <div className="card" style={{ background: 'linear-gradient(135deg, var(--card) 0%, #1a3020 100%)', marginBottom: 24, padding: 28 }}>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: 16 }}>
            <div>
              <div style={{ fontSize: 11, color: 'var(--text3)', textTransform: 'uppercase', letterSpacing: 2, marginBottom: 8 }}>Next Draw</div>
              <div style={{ fontSize: 28, fontFamily: 'DM Serif Display, serif', color: 'var(--gold2)' }}>April 30, 2026</div>
              <div style={{ fontSize: 14, color: 'var(--text2)', marginTop: 6 }}>Make sure your 5 scores are entered to qualify</div>
            </div>
            <div style={{ textAlign: 'right' }}>
              <div style={{ fontSize: 11, color: 'var(--text3)', textTransform: 'uppercase', letterSpacing: 2, marginBottom: 8 }}>Prize Pool</div>
              <div style={{ fontSize: 36, fontWeight: 800, color: 'var(--green3)' }}>£10,500+</div>
              <div style={{ fontSize: 12, color: 'var(--text2)' }}>Rolls over if no 5-match</div>
            </div>
          </div>
        </div>

        <div className="grid3" style={{ marginBottom: 24 }}>
          {[
            { tier: '5-Number Match', pct: '40%', pool: '£4,200', color: '#f59e0b', icon: '🥇', rollover: true },
            { tier: '4-Number Match', pct: '35%', pool: '£3,675', color: '#22c55e', icon: '🥈', rollover: false },
            { tier: '3-Number Match', pct: '25%', pool: '£2,625', color: '#3b82f6', icon: '🥉', rollover: false },
          ].map(t => (
            <div key={t.tier} className="card" style={{ textAlign: 'center', borderColor: t.color + '40' }}>
              <div style={{ fontSize: 30, marginBottom: 10 }}>{t.icon}</div>
              <div style={{ fontSize: 20, fontWeight: 800, color: t.color }}>{t.pool}</div>
              <div style={{ fontSize: 13, fontWeight: 600, marginTop: 4, marginBottom: 4 }}>{t.tier}</div>
              <div style={{ fontSize: 11, color: 'var(--text3)', marginBottom: 8 }}>{t.pct} of total pool</div>
              {t.rollover ? <span className="badge badge-gold">Jackpot — Rolls Over</span> : <span className="badge badge-blue">Split Among Winners</span>}
            </div>
          ))}
        </div>

        <div className="card" style={{ marginBottom: 24 }}>
          <h2 style={{ fontFamily: 'DM Serif Display, serif', fontSize: 20, marginBottom: 18 }}>How the Draw Works</h2>
          <div className="grid3">
            {[
              { n: '01', title: 'Your Scores = Numbers', desc: 'Your 5 latest Stableford scores become your 5 draw numbers (1–45).' },
              { n: '02', title: 'Monthly Draw', desc: '5 winning numbers are drawn once per month. Match 3, 4, or 5 to win.' },
              { n: '03', title: 'Jackpot Rolls Over', desc: 'If nobody matches all 5, the jackpot carries to next month.' },
            ].map(h => (
              <div key={h.n} style={{ padding: '16px 18px', background: 'var(--card2)', borderRadius: 10, border: '1px solid var(--border)' }}>
                <div style={{ fontSize: 11, color: 'var(--green)', letterSpacing: 3, marginBottom: 8 }}>{h.n}</div>
                <div style={{ fontWeight: 600, fontSize: 14, marginBottom: 6 }}>{h.title}</div>
                <div style={{ fontSize: 13, color: 'var(--text2)', lineHeight: 1.7 }}>{h.desc}</div>
              </div>
            ))}
          </div>
        </div>

        <div className="card">
          <h2 style={{ fontFamily: 'DM Serif Display, serif', fontSize: 20, marginBottom: 18 }}>Past Draw Results</h2>
          {loading ? <div style={{ textAlign: 'center', padding: 40 }}><div className="spinner" /></div>
          : draws.length === 0 ? (
            <div style={{ textAlign: 'center', padding: '32px 0', color: 'var(--text3)' }}>No draws published yet. Check back after the first monthly draw.</div>
          ) : draws.map(d => (
            <div key={d.id} style={{ marginBottom: 24, paddingBottom: 24, borderBottom: '1px solid var(--border)' }}>
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 14, flexWrap: 'wrap', gap: 8 }}>
                <div>
                  <div style={{ fontWeight: 600, fontSize: 16 }}>{monthNames[(d.draw_month || 1) - 1]} {d.draw_year} Draw</div>
                  <div style={{ fontSize: 12, color: 'var(--text3)' }}>Pool: £{parseFloat(d.total_pool || 0).toFixed(2)}</div>
                </div>
                {d.jackpot_rolled_over && <span className="badge badge-gold">Jackpot Rolled Over</span>}
              </div>
              <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}>
                {(d.winning_numbers || []).map((n: number) => <div key={n} className="draw-ball">{n}</div>)}
              </div>
            </div>
          ))}
        </div>
      </Layout>
    </>
  )
}
