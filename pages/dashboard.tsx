import Head from 'next/head'
import Link from 'next/link'
import { useEffect, useState } from 'react'
import Layout from '@/components/Layout'
import { useAuth } from './_app'

export default function Dashboard() {
  const { user } = useAuth()
  const [scores, setScores] = useState<any[]>([])
  const [charity, setCharity] = useState<any>(null)
  const [winners, setWinners] = useState<any[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    if (!user) return
    const load = async () => {
      try {
        const [sRes, cRes, wRes] = await Promise.all([
          fetch('/api/scores'),
          fetch('/api/charity'),
          fetch('/api/draw/winners'),
        ])

        const sData = sRes.ok ? await sRes.json() : { scores: [] }
        const cData = cRes.ok ? await cRes.json() : { charities: [] }
        const wData = wRes.ok ? await wRes.json() : { winners: [] }

        setScores(sData.scores || [])

        if (user?.charityId && cData.charities) {
          setCharity(cData.charities.find((c: any) => c.id === user.charityId))
        }

        const myWins = (wData.winners || []).filter((w: any) => w.user_id === user?.id)
        setWinners(myWins)
      } catch (e) {
        console.error('Dashboard load error:', e)
      } finally {
        setLoading(false)
      }
    }
    load()
  }, [user])

  const totalWon = winners.reduce((s: number, w: any) => s + parseFloat(w.prize_amount || 0), 0)
  const avgScore = scores.length ? Math.round(scores.reduce((s: number, x: any) => s + x.score, 0) / scores.length) : 0

  if (!user) return null
  if (loading) return <Layout title="Dashboard"><div style={{ textAlign: 'center', padding: 60 }}><div className="spinner" /></div></Layout>

  return (
    <>
      <Head><title>Dashboard — GolfDraw</title></Head>
      <Layout title="My Dashboard">
        {user?.subscriptionStatus !== 'active' && (
          <div style={{ background: 'linear-gradient(135deg, #451a03, #311a0a)', border: '1px solid var(--gold)', borderRadius: 12, padding: '16px 22px', marginBottom: 24, display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: 12 }}>
            <div>
              <div style={{ fontWeight: 600, color: 'var(--gold2)', marginBottom: 3 }}>⚡ You're not subscribed yet</div>
              <div style={{ fontSize: 13, color: '#fcd98a' }}>Subscribe to enter monthly draws and support your charity.</div>
            </div>
            <Link href="/subscribe" className="btn btn-gold btn-sm">Subscribe Now →</Link>
          </div>
        )}

        <div className="grid4" style={{ marginBottom: 24 }}>
          {[
            { label: 'Subscription', val: user?.subscriptionStatus === 'active' ? 'Active' : 'Inactive', sub: user?.subscriptionPlan ? `${user.subscriptionPlan} plan` : 'Not subscribed', color: user?.subscriptionStatus === 'active' ? 'var(--green3)' : '#fca5a5' },
            { label: 'Scores Entered', val: `${scores.length}/5`, sub: 'Rolling last 5', color: 'var(--text)' },
            { label: 'Avg Score', val: avgScore || '—', sub: 'Stableford pts', color: 'var(--green3)' },
            { label: 'Total Won', val: `£${totalWon.toFixed(2)}`, sub: 'Lifetime winnings', color: 'var(--gold2)' },
          ].map(s => (
            <div key={s.label} className="stat-card">
              <div className="label">{s.label}</div>
              <div className="value" style={{ fontSize: 22, color: s.color }}>{s.val}</div>
              <div className="sub">{s.sub}</div>
            </div>
          ))}
        </div>

        <div className="grid2">
          <div className="card">
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 16 }}>
              <h3 style={{ fontSize: 15, fontFamily: 'DM Sans, sans-serif', fontWeight: 600 }}>My Scores</h3>
              <Link href="/scores" className="btn btn-primary btn-sm">+ Add Score</Link>
            </div>
            {scores.length === 0 ? (
              <div style={{ textAlign: 'center', padding: '24px 0', color: 'var(--text3)', fontSize: 14 }}>
                No scores yet. <Link href="/scores">Add your first score →</Link>
              </div>
            ) : (
              scores.map((s: any) => (
                <div key={s.id} style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '10px 0', borderBottom: '1px solid var(--border)' }}>
                  <div>
                    <div style={{ fontWeight: 600, fontSize: 16, color: 'var(--green3)' }}>{s.score} pts</div>
                    <div style={{ fontSize: 12, color: 'var(--text3)' }}>{s.course_name}</div>
                  </div>
                  <div style={{ textAlign: 'right' }}>
                    <div style={{ fontSize: 12, color: 'var(--text2)' }}>{s.score_date}</div>
                    <div className="score-bar" style={{ width: 80, marginTop: 5 }}>
                      <div className="score-fill" style={{ width: `${(s.score / 45) * 100}%` }} />
                    </div>
                  </div>
                </div>
              ))
            )}
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: 18 }}>
            <div className="card">
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 14 }}>
                <h3 style={{ fontSize: 15, fontFamily: 'DM Sans, sans-serif', fontWeight: 600 }}>My Charity</h3>
                <Link href="/charity" className="btn btn-outline btn-xs">Change</Link>
              </div>
              {charity ? (
                <div style={{ display: 'flex', alignItems: 'center', gap: 14 }}>
                  <div style={{ fontSize: 34 }}>{charity.icon_emoji}</div>
                  <div>
                    <div style={{ fontWeight: 600, fontSize: 14 }}>{charity.name}</div>
                    <div style={{ fontSize: 12, color: 'var(--text3)' }}>Contributing {user?.charityContributionPct || 10}% of subscription</div>
                  </div>
                </div>
              ) : (
                <div style={{ color: 'var(--text3)', fontSize: 14 }}>
                  No charity selected. <Link href="/charity">Choose one →</Link>
                </div>
              )}
            </div>

            <div className="card">
              <h3 style={{ fontSize: 15, fontFamily: 'DM Sans, sans-serif', fontWeight: 600, marginBottom: 12 }}>Your Draw Numbers</h3>
              <div style={{ fontSize: 12, color: 'var(--text2)', marginBottom: 12 }}>
                Next draw: <strong style={{ color: 'var(--gold2)' }}>April 30, 2026</strong>
              </div>
              {scores.length > 0 ? (
                <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}>
                  {scores.map((s: any) => (
                    <div key={s.id} className="draw-ball" style={{ width: 40, height: 40, fontSize: 14 }}>{s.score}</div>
                  ))}
                </div>
              ) : (
                <div style={{ color: 'var(--text3)', fontSize: 14 }}>Add scores to qualify for the draw</div>
              )}
            </div>

            {winners.length > 0 && (
              <div className="card">
                <h3 style={{ fontSize: 15, fontFamily: 'DM Sans, sans-serif', fontWeight: 600, marginBottom: 12 }}>My Winnings</h3>
                {winners.slice(0, 3).map((w: any) => (
                  <div key={w.id} style={{ display: 'flex', justifyContent: 'space-between', padding: '8px 0', borderBottom: '1px solid var(--border)', fontSize: 13 }}>
                    <div>
                      <div style={{ fontWeight: 600 }}>{w.match_type?.replace('_', '-')}</div>
                      <span className={`badge ${w.payment_status === 'paid' ? 'badge-green' : 'badge-gold'}`}>{w.payment_status}</span>
                    </div>
                    <div style={{ fontWeight: 700, color: 'var(--gold2)', fontSize: 15 }}>£{parseFloat(w.prize_amount).toFixed(2)}</div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </Layout>
    </>
  )
}
