import Link from 'next/link'

export default function NotFound() {
  return (
    <div style={{ minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center', background: 'var(--bg)', flexDirection: 'column', textAlign: 'center', padding: 20 }}>
      <div style={{ fontSize: 64, marginBottom: 20 }}>⛳</div>
      <h1 style={{ fontFamily: 'DM Serif Display, serif', fontSize: 48, color: 'var(--green3)', marginBottom: 12 }}>404</h1>
      <p style={{ fontSize: 18, color: 'var(--text2)', marginBottom: 32 }}>This hole doesn't exist on the course.</p>
      <Link href="/" className="btn btn-primary">← Back to Home</Link>
    </div>
  )
}
