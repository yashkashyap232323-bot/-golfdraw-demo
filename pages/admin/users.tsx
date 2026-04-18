import Head from 'next/head'
import { useEffect, useState } from 'react'
import Layout from '@/components/Layout'
import Toast, { useToast } from '@/components/Toast'

export default function AdminUsers() {
  const { toast, showToast, hideToast } = useToast()
  const [users, setUsers] = useState<any[]>([])
  const [total, setTotal] = useState(0)
  const [search, setSearch] = useState('')
  const [loading, setLoading] = useState(true)

  const load = async (q = '') => {
    setLoading(true)
    const res = await fetch(`/api/admin/users?search=${encodeURIComponent(q)}`)
    const data = await res.json()
    setUsers(data.users || [])
    setTotal(data.total || 0)
    setLoading(false)
  }

  useEffect(() => { load() }, [])

  const handleStatusChange = async (userId: string, status: string) => {
    const res = await fetch('/api/admin/users', {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ user_id: userId, subscription_status: status }),
    })
    if (res.ok) {
      showToast('User updated')
      load(search)
    } else {
      showToast('Update failed', 'error')
    }
  }

  return (
    <>
      <Head><title>User Management — Admin</title></Head>
      {toast && <Toast message={toast.message} type={toast.type} onClose={hideToast} />}
      <Layout title="User Management">
        <div style={{ display: 'flex', gap: 14, marginBottom: 20, flexWrap: 'wrap' }}>
          <input
            type="text"
            placeholder="Search by name or email…"
            value={search}
            onChange={e => setSearch(e.target.value)}
            onKeyDown={e => e.key === 'Enter' && load(search)}
            style={{ maxWidth: 360 }}
          />
          <button className="btn btn-primary btn-sm" onClick={() => load(search)}>Search</button>
          <span style={{ fontSize: 13, color: 'var(--text3)', alignSelf: 'center' }}>{total} users total</span>
        </div>

        <div className="card" style={{ overflowX: 'auto' }}>
          {loading ? (
            <div style={{ textAlign: 'center', padding: 40 }}><div className="spinner" /></div>
          ) : (
            <table className="data-table">
              <thead>
                <tr>
                  <th>Name</th>
                  <th>Email</th>
                  <th>Plan</th>
                  <th>Status</th>
                  <th>Charity</th>
                  <th>Joined</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {users.map((u: any) => (
                  <tr key={u.id}>
                    <td>
                      <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                        <div className="avatar" style={{ width: 28, height: 28, fontSize: 11 }}>{u.full_name?.[0]}</div>
                        <span style={{ fontWeight: 500 }}>{u.full_name}</span>
                        {u.role === 'admin' && <span className="badge badge-purple">admin</span>}
                      </div>
                    </td>
                    <td style={{ color: 'var(--text3)', fontSize: 13 }}>{u.email}</td>
                    <td>
                      {u.subscription_plan ? (
                        <span className={`badge ${u.subscription_plan === 'yearly' ? 'badge-gold' : 'badge-blue'}`}>{u.subscription_plan}</span>
                      ) : <span style={{ color: 'var(--text3)', fontSize: 12 }}>none</span>}
                    </td>
                    <td>
                      <span className={`badge ${u.subscription_status === 'active' ? 'badge-green' : u.subscription_status === 'lapsed' ? 'badge-gold' : 'badge-red'}`}>
                        {u.subscription_status}
                      </span>
                    </td>
                    <td style={{ fontSize: 12 }}>{u.charities?.name || '—'}</td>
                    <td style={{ fontSize: 12, color: 'var(--text3)' }}>{new Date(u.created_at).toLocaleDateString()}</td>
                    <td>
                      <select
                        defaultValue=""
                        onChange={e => { if (e.target.value) handleStatusChange(u.id, e.target.value); e.target.value = '' }}
                        style={{ width: 'auto', padding: '5px 8px', fontSize: 12 }}
                      >
                        <option value="" disabled>Change status…</option>
                        <option value="active">Set Active</option>
                        <option value="inactive">Set Inactive</option>
                        <option value="lapsed">Set Lapsed</option>
                        <option value="cancelled">Set Cancelled</option>
                      </select>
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
