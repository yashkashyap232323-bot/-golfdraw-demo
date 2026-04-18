import { useRouter } from 'next/router'
import Link from 'next/link'
import { useAuth } from '@/pages/_app'
import { useState } from 'react'

const USER_NAV = [
  { href: '/dashboard', icon: '📊', label: 'Dashboard' },
  { href: '/scores', icon: '⛳', label: 'My Scores' },
  { href: '/draw', icon: '🎲', label: 'Monthly Draw' },
  { href: '/charity', icon: '💚', label: 'Charity' },
  { href: '/winners', icon: '🏆', label: 'Winners' },
]

const ADMIN_NAV = [
  { href: '/admin', icon: '📈', label: 'Overview' },
  { href: '/admin/users', icon: '👥', label: 'Users' },
  { href: '/admin/draw', icon: '🎯', label: 'Draw Engine' },
  { href: '/admin/charities', icon: '💚', label: 'Charities' },
  { href: '/admin/winners', icon: '🏆', label: 'Winners' },
]

export default function Layout({ children, title }: { children: React.ReactNode; title: string }) {
  const { user, logout } = useAuth()
  const router = useRouter()
  const [mobileOpen, setMobileOpen] = useState(false)

  const nav = user?.role === 'admin' ? ADMIN_NAV : USER_NAV

  return (
    <div className="layout">
      {/* Mobile overlay */}
      {mobileOpen && (
        <div
          onClick={() => setMobileOpen(false)}
          style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.6)', zIndex: 49 }}
        />
      )}

      {/* Sidebar */}
      <aside className={`sidebar ${mobileOpen ? 'open' : ''}`}>
        <div className="nav-logo">
          <div className="nav-logo-title">⛳ GolfDraw</div>
          <div className="nav-logo-sub">Play · Win · Give</div>
        </div>

        <nav style={{ flex: 1, paddingTop: 12, paddingBottom: 12 }}>
          <div className="nav-section-label">{user?.role === 'admin' ? 'Admin Panel' : 'Navigation'}</div>
          {nav.map(item => (
            <Link
              key={item.href}
              href={item.href}
              className={`nav-item ${router.pathname === item.href ? 'active' : ''}`}
              onClick={() => setMobileOpen(false)}
            >
              <span className="icon">{item.icon}</span>
              {item.label}
            </Link>
          ))}

          {user?.role === 'admin' && (
            <>
              <div className="divider" style={{ margin: '12px 20px' }} />
              <div className="nav-section-label">User View</div>
              <Link href="/dashboard" className={`nav-item ${router.pathname === '/dashboard' ? 'active' : ''}`}>
                <span className="icon">👤</span>User Dashboard
              </Link>
            </>
          )}
        </nav>

        {/* User info at bottom */}
        {user && (
          <div style={{ padding: '14px 18px', borderTop: '1px solid var(--border)' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 10 }}>
              <div className="avatar">{user.name[0].toUpperCase()}</div>
              <div>
                <div style={{ fontSize: 13, fontWeight: 600, color: 'var(--text)', lineHeight: 1.2 }}>{user.name}</div>
                <div style={{ fontSize: 11, color: 'var(--text3)' }}>
                  {user.role === 'admin' ? 'Administrator' : user.subscriptionStatus === 'active' ? '✓ Active Subscriber' : 'Not Subscribed'}
                </div>
              </div>
            </div>
            <button onClick={logout} className="btn btn-outline btn-sm" style={{ width: '100%', fontSize: 12 }}>
              Sign Out
            </button>
          </div>
        )}
      </aside>

      {/* Main */}
      <main className="main-content">
        <div className="topbar">
          <div style={{ display: 'flex', alignItems: 'center', gap: 14 }}>
            {/* Mobile hamburger */}
            <button
              onClick={() => setMobileOpen(true)}
              style={{ display: 'none', background: 'none', border: 'none', color: 'var(--text)', fontSize: 20 }}
              className="mobile-menu-btn"
            >
              ☰
            </button>
            <h1 style={{ fontSize: 18, fontWeight: 600, color: 'var(--text)', fontFamily: 'DM Sans, sans-serif' }}>{title}</h1>
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
            {user?.subscriptionStatus !== 'active' && user?.role !== 'admin' && (
              <Link href="/subscribe" className="btn btn-gold btn-sm">⚡ Subscribe</Link>
            )}
            {user?.subscriptionStatus === 'active' && (
              <span className="badge badge-green">✓ Active</span>
            )}
            <div className="avatar">{user?.name?.[0]?.toUpperCase() || 'U'}</div>
          </div>
        </div>

        <div className="page-body fade-in">
          {children}
        </div>
      </main>

      <style jsx>{`
        @media (max-width: 900px) {
          .mobile-menu-btn { display: block !important; }
        }
      `}</style>
    </div>
  )
}
