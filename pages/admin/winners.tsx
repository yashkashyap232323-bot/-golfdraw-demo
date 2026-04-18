import Head from 'next/head'
import { useEffect, useState } from 'react'
import Layout from '@/components/Layout'
import Toast, { useToast } from '@/components/Toast'

export default function AdminWinners() {
  const { toast, showToast, hideToast } = useToast()
  const [winners, setWinners] = useState<any[]>([])
  const [loading, setLoading] = useState(true)

  const load = async () => {
    const res = await fetch('/api/draw/winners')
    const data = await res.json()
    setWinners(data.winners || [])
    setLoading(false)
  }

  useEffect(() => { load() }, [])

  const updateWinner = async (id: string, updates: any) => {
    const res = await fetch('/api/draw/winners', {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ winner_id: id, ...updates }),
    })
    if (res.ok) {
      showToast('Winner updated!')
      load()
    } else {
      showToast('Update failed', 'error')
    }
  }

  const months = ['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec']

  const pending = winners.filter(w => w.verification_status === 'pending')
  const approved = winners.filter(w => w.verification_status === 'approved')

  return (
    <>
      <Head><title>Winner Verification — Admin</title></Head>
      {toast && <Toast message={toast.message} type={toast.type} onClose={hideToast} />}
      <Layout title="Winner Verification">
        {/* Stats */}
        <div className="grid4" style={{ marginBottom: 24 }}>
          {[
            { label: 'Total Winners', val: winners.length, color: 'var(--text)' },
            { label: 'Pending Verification', val: pending.length, color: '#fbbf24' },
            { label: 'Approved', val: approved.length, color: 'var(--green3)' },
            { label: 'Total Paid Out', val: `£${winners.filter(w => w.payment_status === 'paid').reduce((s, w) => s + parseFloat(w.prize_amount || 0), 0).toFixed(2)}`, color: 'var(--gold2)' },
          ].map(s => (
            <div key={s.label} className="stat-card">
              <div className="label">{s.label}</div>
              <div className="value" style={{ fontSize: 22, color: s.color }}>{s.val}</div>
            </div>
          ))}
        </div>

        <div className="card" style={{ overflowX: 'auto' }}>
          <h2 style={{ fontFamily: 'DM Serif Display, serif', fontSize: 20, marginBottom: 20 }}>All Winners</h2>
          {loading ? (
            <div style={{ textAlign: 'center', padding: 40 }}><div className="spinner" /></div>
          ) : winners.length === 0 ? (
            <div style={{ textAlign: 'center', padding: '40px 0', color: 'var(--text3)' }}>No winners yet</div>
          ) : (
            <table className="data-table">
              <thead>
                <tr><th>User</th><th>Draw</th><th>Match</th><th>Prize</th><th>Proof</th><th>Verification</th><th>Payment</th><th>Actions</th></tr>
              </thead>
              <tbody>
                {winners.map((w: any) => (
                  <tr key={w.id}>
                    <td>
                      <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                        <div className="avatar" style={{ width: 28, height: 28, fontSize: 11 }}>{w.users?.full_name?.[0]}</div>
                        <div>
                          <div style={{ fontWeight: 500 }}>{w.users?.full_name}</div>
                          <div style={{ fontSize: 11, color: 'var(--text3)' }}>{w.users?.email}</div>
                        </div>
                      </div>
                    </td>
                    <td style={{ fontSize: 12 }}>
                      {w.draws ? `${months[w.draws.draw_month - 1]} ${w.draws.draw_year}` : '—'}
                    </td>
                    <td style={{ fontSize: 12 }}>{w.match_type?.replace('_match', '-Match')}</td>
                    <td style={{ fontWeight: 700, color: 'var(--gold2)' }}>£{parseFloat(w.prize_amount).toFixed(2)}</td>
                    <td>
                      {w.proof_screenshot_url ? (
                        <a href={w.proof_screenshot_url} target="_blank" rel="noreferrer" className="badge badge-blue">View Proof</a>
                      ) : (
                        <span style={{ fontSize: 12, color: 'var(--text3)' }}>Not submitted</span>
                      )}
                    </td>
                    <td>
                      <span className={`badge ${w.verification_status === 'approved' ? 'badge-green' : w.verification_status === 'rejected' ? 'badge-red' : 'badge-gold'}`}>
                        {w.verification_status}
                      </span>
                    </td>
                    <td>
                      <span className={`badge ${w.payment_status === 'paid' ? 'badge-green' : 'badge-gold'}`}>
                        {w.payment_status}
                      </span>
                    </td>
                    <td>
                      <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
                        {w.verification_status === 'pending' && (
                          <>
                            <button className="btn btn-primary btn-xs" onClick={() => updateWinner(w.id, { verification_status: 'approved' })}>Approve</button>
                            <button className="btn btn-danger btn-xs" onClick={() => updateWinner(w.id, { verification_status: 'rejected' })}>Reject</button>
                          </>
                        )}
                        {w.verification_status === 'approved' && w.payment_status === 'pending' && (
                          <button className="btn btn-xs" style={{ background: 'var(--gold)', color: '#000', fontWeight: 600 }} onClick={() => updateWinner(w.id, { payment_status: 'paid' })}>Mark Paid</button>
                        )}
                        {w.payment_status === 'paid' && (
                          <span style={{ fontSize: 11, color: 'var(--green3)' }}>✓ Complete</span>
                        )}
                      </div>
                    </td>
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
