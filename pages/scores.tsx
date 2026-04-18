import Head from 'next/head'
import { useEffect, useState } from 'react'
import Layout from '@/components/Layout'
import Toast, { useToast } from '@/components/Toast'
import { useAuth } from './_app'

export default function Scores() {
  const { user } = useAuth()
  const { toast, showToast, hideToast } = useToast()
  const [scores, setScores] = useState<any[]>([])
  const [loading, setLoading] = useState(true)
  const [showModal, setShowModal] = useState(false)
  const [editScore, setEditScore] = useState<any>(null)
  const [form, setForm] = useState({ score: '', score_date: '', course_name: '' })
  const [saving, setSaving] = useState(false)

  const loadScores = async () => {
    try {
      const res = await fetch('/api/scores')
      if (res.ok) {
        const data = await res.json()
        setScores(data.scores || [])
      }
    } catch (e) { console.error(e) }
    setLoading(false)
  }

  useEffect(() => { if (user) loadScores() }, [user])

  const openAdd = () => { setEditScore(null); setForm({ score: '', score_date: '', course_name: '' }); setShowModal(true) }
  const openEdit = (s: any) => { setEditScore(s); setForm({ score: s.score, score_date: s.score_date, course_name: s.course_name }); setShowModal(true) }

  const handleSave = async () => {
    if (!form.score || !form.score_date || !form.course_name) { showToast('All fields are required', 'error'); return }
    setSaving(true)
    try {
      const url = editScore ? `/api/scores/${editScore.id}` : '/api/scores'
      const method = editScore ? 'PUT' : 'POST'
      const res = await fetch(url, { method, headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(form) })
      const data = await res.json()
      if (!res.ok) throw new Error(data.error)
      showToast(editScore ? 'Score updated!' : 'Score added!')
      setShowModal(false)
      loadScores()
    } catch (err: any) { showToast(err.message, 'error') }
    finally { setSaving(false) }
  }

  const handleDelete = async (id: string) => {
    if (!confirm('Delete this score?')) return
    const res = await fetch(`/api/scores/${id}`, { method: 'DELETE' })
    if (res.ok) { showToast('Score deleted'); loadScores() }
    else showToast('Failed to delete', 'error')
  }

  const avg = scores.length ? Math.round(scores.reduce((s, x) => s + x.score, 0) / scores.length) : 0
  const best = scores.length ? Math.max(...scores.map(s => s.score)) : 0

  return (
    <>
      <Head><title>My Scores — GolfDraw</title></Head>
      {toast && <Toast message={toast.message} type={toast.type} onClose={hideToast} />}

      {showModal && (
        <div className="modal-overlay" onClick={() => setShowModal(false)}>
          <div className="modal" onClick={e => e.stopPropagation()}>
            <h2 className="modal-title">{editScore ? 'Edit Score' : 'Add New Score'}</h2>
            <div className="form-group">
              <label>Date of Round</label>
              <input type="date" value={form.score_date} onChange={e => setForm(f => ({ ...f, score_date: e.target.value }))} max={new Date().toISOString().split('T')[0]} disabled={!!editScore} />
              {editScore && <div className="form-error">Date cannot be changed</div>}
            </div>
            <div className="form-group">
              <label>Stableford Score (1–45)</label>
              <input type="number" min={1} max={45} value={form.score} onChange={e => setForm(f => ({ ...f, score: e.target.value }))} placeholder="e.g. 32" />
            </div>
            <div className="form-group">
              <label>Course Name</label>
              <input type="text" value={form.course_name} onChange={e => setForm(f => ({ ...f, course_name: e.target.value }))} placeholder="e.g. St Andrews Links" />
            </div>
            <div style={{ fontSize: 12, color: 'var(--text3)', marginBottom: 20, padding: '10px 12px', background: 'var(--card2)', borderRadius: 8 }}>
              ⚠ Only 1 score per date. Max 5 scores — oldest auto-removed.
            </div>
            <div style={{ display: 'flex', gap: 12, justifyContent: 'flex-end' }}>
              <button className="btn btn-outline" onClick={() => setShowModal(false)}>Cancel</button>
              <button className="btn btn-primary" onClick={handleSave} disabled={saving}>
                {saving ? 'Saving…' : 'Save Score'}
              </button>
            </div>
          </div>
        </div>
      )}

      <Layout title="My Scores">
        <div className="grid4" style={{ marginBottom: 24 }}>
          <div className="stat-card"><div className="label">Scores Stored</div><div className="value">{scores.length}<span style={{ fontSize: 16, color: 'var(--text2)' }}>/5</span></div><div className="sub">Max 5 rolling</div></div>
          <div className="stat-card"><div className="label">Average Score</div><div className="value" style={{ color: 'var(--green3)' }}>{avg || '—'}</div><div className="sub">Stableford pts</div></div>
          <div className="stat-card"><div className="label">Best Score</div><div className="value" style={{ color: 'var(--gold2)' }}>{best || '—'}</div><div className="sub">All time high</div></div>
          <div className="stat-card"><div className="label">Slots Available</div><div className="value">{5 - scores.length}</div><div className="sub">Can add more</div></div>
        </div>

        <div className="card">
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 20 }}>
            <h2 style={{ fontSize: 18, fontFamily: 'DM Serif Display, serif' }}>Score History</h2>
            <button className="btn btn-primary" onClick={openAdd}>+ Add Score</button>
          </div>
          {loading ? <div style={{ textAlign: 'center', padding: 40 }}><div className="spinner" /></div>
          : scores.length === 0 ? (
            <div style={{ textAlign: 'center', padding: '40px 0', color: 'var(--text3)' }}>
              <div style={{ fontSize: 40, marginBottom: 12 }}>⛳</div>
              <div style={{ marginBottom: 16 }}>No scores added yet</div>
              <button className="btn btn-primary" onClick={openAdd}>Add Your First Score</button>
            </div>
          ) : (
            <table className="data-table">
              <thead><tr><th>#</th><th>Date</th><th>Course</th><th>Score</th><th>Performance</th><th>Actions</th></tr></thead>
              <tbody>
                {scores.sort((a, b) => new Date(b.score_date).getTime() - new Date(a.score_date).getTime()).map((s, i) => (
                  <tr key={s.id}>
                    <td><span className="badge badge-blue">{i + 1}</span></td>
                    <td style={{ fontWeight: 500 }}>{s.score_date}</td>
                    <td>{s.course_name}</td>
                    <td><span style={{ fontSize: 20, fontWeight: 800, color: 'var(--green3)' }}>{s.score}</span><span style={{ fontSize: 12, color: 'var(--text3)', marginLeft: 4 }}>pts</span></td>
                    <td>
                      <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                        <div className="score-bar" style={{ width: 90 }}><div className="score-fill" style={{ width: `${(s.score / 45) * 100}%` }} /></div>
                        <span style={{ fontSize: 12, color: 'var(--text3)' }}>{Math.round((s.score / 45) * 100)}%</span>
                      </div>
                    </td>
                    <td>
                      <div style={{ display: 'flex', gap: 8 }}>
                        <button className="btn btn-outline btn-xs" onClick={() => openEdit(s)}>Edit</button>
                        <button className="btn btn-danger btn-xs" onClick={() => handleDelete(s.id)}>Delete</button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
        <div style={{ marginTop: 16, padding: '12px 16px', background: 'var(--card2)', borderRadius: 8, fontSize: 12, color: 'var(--text3)', border: '1px solid var(--border)' }}>
          📌 Score range 1–45 · One per date · Latest 5 kept · Scores = your draw numbers
        </div>
      </Layout>
    </>
  )
}
