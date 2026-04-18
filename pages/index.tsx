import Head from 'next/head'
import Link from 'next/link'
import { useAuth } from './_app'

export default function Home() {
  const { user } = useAuth()

  return (
    <>
      <Head>
        <title>GolfDraw — Play Golf. Win Prizes. Change Lives.</title>
        <meta name="description" content="Golf performance tracking meets charity fundraising and monthly prize draws." />
        <link rel="icon" href="/favicon.ico" />
      </Head>

      <div style={{ minHeight: '100vh', background: 'var(--bg)', color: 'var(--text)' }}>
        {/* Navbar */}
        <nav style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '18px 48px', borderBottom: '1px solid var(--border)', position: 'sticky', top: 0, background: 'rgba(8,14,11,0.9)', backdropFilter: 'blur(10px)', zIndex: 50 }}>
          <div style={{ fontFamily: 'DM Serif Display, serif', fontSize: 22, color: 'var(--green3)' }}>⛳ GolfDraw</div>
          <div style={{ display: 'flex', gap: 12, alignItems: 'center' }}>
            {user ? (
              <Link href={user.role === 'admin' ? '/admin' : '/dashboard'} className="btn btn-primary btn-sm">Go to Dashboard →</Link>
            ) : (
              <>
                <Link href="/login" className="btn btn-outline btn-sm">Sign In</Link>
                <Link href="/register" className="btn btn-primary btn-sm">Get Started</Link>
              </>
            )}
          </div>
        </nav>

        {/* Hero */}
        <section style={{ maxWidth: 1100, margin: '0 auto', padding: '80px 48px 60px' }}>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 60, alignItems: 'center' }}>
            <div>
              <div className="badge badge-green" style={{ marginBottom: 20, fontSize: 12 }}>🏌️ Monthly Draw Now Live</div>
              <h1 style={{ fontFamily: 'DM Serif Display, serif', fontSize: 52, lineHeight: 1.15, color: 'var(--text)', marginBottom: 20 }}>
                Play Golf.<br />
                <span style={{ color: 'var(--green3)' }}>Win Prizes.</span><br />
                Change Lives.
              </h1>
              <p style={{ fontSize: 17, color: 'var(--text2)', lineHeight: 1.8, marginBottom: 32, maxWidth: 460 }}>
                Every score you enter qualifies you for our monthly draw. A portion of every subscription goes directly to your chosen charity. Golf, giving, and winning — all together.
              </p>
              <div style={{ display: 'flex', gap: 14, flexWrap: 'wrap' }}>
                <Link href="/register" className="btn btn-gold" style={{ fontSize: 15, padding: '13px 28px' }}>
                  Start Playing — From £7.50/mo
                </Link>
                <Link href="/draw" className="btn btn-outline" style={{ fontSize: 15 }}>
                  View Draw Results
                </Link>
              </div>
            </div>

            {/* Stats card */}
            <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
              {[
                { icon: '💰', label: 'This Month\'s Prize Pool', value: '£10,500+', sub: 'Across 3 prize tiers' },
                { icon: '💚', label: 'Total Donated to Charity', value: '£122,200', sub: 'This year across all partners' },
                { icon: '👥', label: 'Active Members', value: '247', sub: 'Growing every month' },
              ].map(s => (
                <div key={s.label} className="card" style={{ display: 'flex', alignItems: 'center', gap: 18 }}>
                  <div style={{ fontSize: 32 }}>{s.icon}</div>
                  <div>
                    <div style={{ fontSize: 11, color: 'var(--text3)', textTransform: 'uppercase', letterSpacing: 1 }}>{s.label}</div>
                    <div style={{ fontSize: 24, fontWeight: 700, color: 'var(--green3)' }}>{s.value}</div>
                    <div style={{ fontSize: 12, color: 'var(--text2)' }}>{s.sub}</div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* How it works */}
        <section style={{ background: 'var(--bg2)', borderTop: '1px solid var(--border)', borderBottom: '1px solid var(--border)', padding: '60px 48px' }}>
          <div style={{ maxWidth: 1100, margin: '0 auto' }}>
            <h2 style={{ textAlign: 'center', fontSize: 36, fontFamily: 'DM Serif Display, serif', marginBottom: 48 }}>How It Works</h2>
            <div className="grid3">
              {[
                { step: '01', icon: '⛳', title: 'Enter Your Scores', desc: 'Log your last 5 Stableford golf scores. Each score (1–45) becomes one of your draw numbers. One score per day.' },
                { step: '02', icon: '🎲', title: 'Monthly Draw', desc: 'Every month we draw 5 numbers. Match 3, 4, or all 5 with your scores to win prizes. Jackpot rolls over if unclaimed.' },
                { step: '03', icon: '💚', title: 'Support Charity', desc: 'At least 10% of your subscription goes to your chosen charity partner. You can increase this up to 50%.' },
              ].map(h => (
                <div key={h.step} className="card" style={{ textAlign: 'center', padding: 32 }}>
                  <div style={{ fontSize: 11, color: 'var(--green)', letterSpacing: 3, marginBottom: 16, textTransform: 'uppercase' }}>{h.step}</div>
                  <div style={{ fontSize: 40, marginBottom: 16 }}>{h.icon}</div>
                  <h3 style={{ fontSize: 18, marginBottom: 12, fontFamily: 'DM Serif Display, serif' }}>{h.title}</h3>
                  <p style={{ color: 'var(--text2)', fontSize: 14, lineHeight: 1.8 }}>{h.desc}</p>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* Prize Tiers */}
        <section style={{ maxWidth: 1100, margin: '0 auto', padding: '60px 48px' }}>
          <h2 style={{ textAlign: 'center', fontSize: 36, fontFamily: 'DM Serif Display, serif', marginBottom: 48 }}>Prize Structure</h2>
          <div className="grid3">
            {[
              { match: '5-Number Match', pct: '40%', color: '#f59e0b', desc: 'Jackpot — rolls over if no winner', icon: '🥇' },
              { match: '4-Number Match', pct: '35%', color: '#22c55e', desc: 'Split equally among all winners', icon: '🥈' },
              { match: '3-Number Match', pct: '25%', color: '#3b82f6', desc: 'Split equally among all winners', icon: '🥉' },
            ].map(t => (
              <div key={t.match} className="card" style={{ textAlign: 'center', padding: 28, borderColor: t.color + '40' }}>
                <div style={{ fontSize: 36, marginBottom: 12 }}>{t.icon}</div>
                <div style={{ fontSize: 22, fontWeight: 700, color: t.color, marginBottom: 6 }}>{t.pct}</div>
                <div style={{ fontSize: 15, fontWeight: 600, marginBottom: 8 }}>{t.match}</div>
                <div style={{ fontSize: 13, color: 'var(--text2)' }}>{t.desc}</div>
              </div>
            ))}
          </div>
        </section>

        {/* Charities */}
        <section style={{ background: 'var(--bg2)', borderTop: '1px solid var(--border)', padding: '60px 48px' }}>
          <div style={{ maxWidth: 1100, margin: '0 auto' }}>
            <h2 style={{ textAlign: 'center', fontSize: 36, fontFamily: 'DM Serif Display, serif', marginBottom: 16 }}>Charity Partners</h2>
            <p style={{ textAlign: 'center', color: 'var(--text2)', marginBottom: 44, fontSize: 15 }}>Choose a cause that matters to you. A minimum of 10% of your subscription goes directly to them.</p>
            <div className="grid4">
              {[
                { name: 'Golf Cares Foundation', icon: '🏥', raised: '£42,800', cause: 'Healthcare' },
                { name: 'Green Earth Initiative', icon: '🌿', raised: '£31,200', cause: 'Environment' },
                { name: 'Youth Golf Academy', icon: '🌱', raised: '£28,500', cause: 'Education' },
                { name: 'Veterans on the Fairway', icon: '🎗️', raised: '£19,700', cause: 'Veterans' },
              ].map(c => (
                <div key={c.name} className="card" style={{ textAlign: 'center' }}>
                  <div style={{ fontSize: 36, marginBottom: 10 }}>{c.icon}</div>
                  <div style={{ fontSize: 14, fontWeight: 600, marginBottom: 4 }}>{c.name}</div>
                  <span className="badge badge-green" style={{ marginBottom: 10 }}>{c.cause}</span>
                  <div style={{ fontSize: 13, color: 'var(--green3)', fontWeight: 600 }}>{c.raised} raised</div>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* CTA */}
        <section style={{ maxWidth: 700, margin: '0 auto', padding: '80px 48px', textAlign: 'center' }}>
          <h2 style={{ fontSize: 40, fontFamily: 'DM Serif Display, serif', marginBottom: 16 }}>Ready to play?</h2>
          <p style={{ fontSize: 16, color: 'var(--text2)', marginBottom: 36, lineHeight: 1.8 }}>
            Join hundreds of golfers who are winning prizes and giving back every month.
          </p>
          <Link href="/register" className="btn btn-gold" style={{ fontSize: 16, padding: '14px 36px' }}>
            Join GolfDraw Today →
          </Link>
        </section>

        {/* Footer */}
        <footer style={{ borderTop: '1px solid var(--border)', padding: '24px 48px', textAlign: 'center', color: 'var(--text3)', fontSize: 13 }}>
          © 2026 GolfDraw · Built with Next.js + Supabase ·{' '}
          <Link href="/login">Sign In</Link> ·{' '}
          <Link href="/register">Register</Link>
        </footer>
      </div>
    </>
  )
}
