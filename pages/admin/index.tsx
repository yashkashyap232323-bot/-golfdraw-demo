import Head from 'next/head'
import { useEffect, useState } from 'react'
import Layout from '@/components/Layout'
import { useAuth } from '../_app'
import { useRouter } from 'next/router'
import Link from 'next/link'

export default function AdminOverview() {
  const { user } = useAuth()
  const router = useRouter()
  const [stats, setStats] = useState<any>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    if (!user) return
    if (user.role !== 'admin') { router.push('/dashboard'); return }
    fetch('/api/admin/stats')
      .then(r => r.ok ? r.json() : {})
      .then(d => { setStats(d); setLoading(false) })
      .catch(() => setLoading(false))
  }, [user])

  if (!user || loading) return <Layout title="Admin Overview"><div style={{ textAlign: 'center', padding: 60 }}><div className="spinner" /></div></Layout>

  return (
    <>
      <Head><title>Admin Overview — GolfDraw</title></Head>
      <Layout title="Admin Overview">
        <div className="grid5" style={{ marginBottom: 24 }}>
          {[
            { label: 'Total Users', value: stats?.stats?.totalUsers || 0, icon: '👥', color: 'var(--text)' },
            { label: 'Active Subs', value: stats?.stats?.activeUsers || 0, icon: '✅', color: 'var(--green3)' },
            { label: 'Lapsed', value: stats?.stats?.lapsedUsers || 0, icon: '⚠️', color: '#fca5a5' },
            { label: 'Prize Pool', value: `£${(stats?.stats?.prizePool || 0).toFixed(0)}`, icon: '💰', color: 'var(--gold2)' },
            { label: 'Charity Total', value: `£${(stats?.stats?.totalCharityRaised || 0).toLocaleString()}`, icon: '💚', color: 'var(--green3)' },
          ].map(s => (
            <div key={s.label} className="stat-card" style={{ textAlign: 'center' }}>
              <div style={{ fontSize: 24, marginBottom: 6 }}>{s.icon}</div>
              <div className="value" style={{ fontSize: 24, color: s.color }}>{s.value}</div>
              <div className="label" style={{ marginTop: 4 }}>{s.label}</div>
            </div>
          ))}
        </div>

        <div className="grid2">
          <div className="card">
            <h3 style={{ fontSize: 15, fontWeight: 600, marginBottom: 16 }}>Recent Winners</h3>
            {(stats?.recentWinners || []).length === 0
              ? <div style={{ color: 'var(--text3)', fontSize: 14, padding: '16px 0' }}>No winners yet</div>
              : (stats.recentWinners as any[]).slice(0, 6).map((w: any) => (
                <div key={w.id} style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '10px 0', borderBottom: '1px solid var(--border)' }}>
                  <div>
                    <div style={{ fontWeight: 600, fontSize: 13 }}>{w.users?.full_name}</div>
                    <div style={{ fontSize: 12, color: 'var(--text3)' }}>{w.match_type?.replace('_', '-')}</div>
                  </div>
                  <div style={{ textAlign: 'right' }}>
                    <div style={{ fontWeight: 700, color: 'var(--gold2)' }}>£{parseFloat(w.prize_amount).toFixed(2)}</div>
                    <span className={`badge ${w.payment_status === 'paid' ? 'badge-green' : 'badge-gold'}`}>{w.payment_status}</span>
                  </div>
                </div>
              ))}
          </div>

          <div className="card">
            <h3 style={{ fontSize: 15, fontWeight: 600, marginBottom: 16 }}>Charity Contributions</h3>
            {(stats?.charityTotals || []).map((c: any) => (
              <div key={c.name} style={{ display: 'flex', justifyContent: 'space-between', padding: '10px 0', borderBottom: '1px solid var(--border)', fontSize: 13 }}>
                <span>{c.name}</span>
                <span style={{ fontWeight: 700, color: 'var(--green3)' }}>£{parseFloat(c.total_raised || 0).toLocaleString()}</span>
              </div>
            ))}
            <div style={{ marginTop: 20 }}>
              <h3 style={{ fontSize: 13, fontWeight: 600, marginBottom: 12, color: 'var(--text2)', textTransform: 'uppercase', letterSpacing: 1 }}>Quick Actions</h3>
              <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
                {[{ href: '/admin/draw', label: '🎯 Run Monthly Draw' }, { href: '/admin/winners', label: '🏆 Verify Winners' }, { href: '/admin/users', label: '👥 Manage Users' }, { href: '/admin/charities', label: '💚 Manage Charities' }].map(l => (
                  <Link key={l.href} href={l.href} className="btn btn-outline btn-sm" style={{ justifyContent: 'flex-start' }}>{l.label}</Link>
                ))}
              </div>
            </div>
          </div>
        </div>
      </Layout>
    </>
  )
}
