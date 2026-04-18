import Head from 'next/head'
import { useEffect, useState } from 'react'
import Layout from '@/components/Layout'

export default function Winners() {
  const [winners, setWinners] = useState<any[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    fetch('/api/draw/winners')
      .then(r => r.ok ? r.json() : { winners: [] })
      .then(d => { setWinners(d.winners || []); setLoading(false) })
      .catch(() => setLoading(false))
  }, [])

  const months = ['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec']
  const tierLabel: Record<string, string> = { '5_match': '5-Number Match 🥇', '4_match': '4-Number Match 🥈', '3_match': '3-Number Match 🥉' }

  return (
    <>
      <Head><title>Winners — GolfDraw</title></Head>
      <Layout title="Winners Hall">
        <div className="card">
          <h2 style={{ fontFamily: 'DM Serif Display, serif', fontSize: 22, marginBottom: 6 }}>🏆 Winners Hall of Fame</h2>
          <p style={{ color: 'var(--text2)', fontSize: 14, marginBottom: 22 }}>All verified prize winners from monthly draws.</p>
          {loading ? <div style={{ textAlign: 'center', padding: 40 }}><div className="spinner" /></div>
          : winners.length === 0 ? (
            <div style={{ textAlign: 'center', padding: '40px 0', color: 'var(--text3)' }}>
              <div style={{ fontSize: 40, marginBottom: 12 }}>🏆</div>No winners yet — first draw coming soon!
            </div>
          ) : (
            <table className="data-table">
              <thead><tr><th>Winner</th><th>Match</th><th>Prize</th><th>Draw</th><th>Verification</th><th>Payment</th></tr></thead>
              <tbody>
                {winners.map((w: any) => (
                  <tr key={w.id}>
                    <td>
                      <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                        <div className="avatar" style={{ width: 30, height: 30, fontSize: 12 }}>{w.users?.full_name?.[0]?.toUpperCase() || '?'}</div>
                        {w.users?.full_name || 'Anonymous'}
                      </div>
                    </td>
                    <td>{tierLabel[w.match_type] || w.match_type}</td>
                    <td style={{ fontWeight: 700, color: 'var(--gold2)', fontSize: 15 }}>£{parseFloat(w.prize_amount).toFixed(2)}</td>
                    <td style={{ fontSize: 12, color: 'var(--text3)' }}>{w.draws ? `${months[w.draws.draw_month - 1]} ${w.draws.draw_year}` : '—'}</td>
                    <td><span className={`badge ${w.verification_status === 'approved' ? 'badge-green' : w.verification_status === 'rejected' ? 'badge-red' : 'badge-gold'}`}>{w.verification_status}</span></td>
                    <td><span className={`badge ${w.payment_status === 'paid' ? 'badge-green' : 'badge-gold'}`}>{w.payment_status}</span></td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      </Layout>
    </>
  )
}
