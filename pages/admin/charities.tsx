import Head from 'next/head'
import { useEffect, useState } from 'react'
import Layout from '@/components/Layout'
import Toast, { useToast } from '@/components/Toast'

const EMPTY = { name: '', description: '', cause_category: '', icon_emoji: '💚', website_url: '', is_featured: false }

export default function AdminCharities() {
  const { toast, showToast, hideToast } = useToast()
  const [charities, setCharities] = useState<any[]>([])
  const [loading, setLoading] = useState(true)
  const [modal, setModal] = useState<'add' | 'edit' | null>(null)
  const [form, setForm] = useState(EMPTY)
  const [editId, setEditId] = useState<string | null>(null)
  const [saving, setSaving] = useState(false)

  const load = async () => {
    const res = await fetch('/api/admin/charities')
    const data = await res.json()
    setCharities(data.charities || [])
    setLoading(false)
  }

  useEffect(() => { load() }, [])

  const openAdd = () => { setForm(EMPTY); setEditId(null); setModal('add') }
  const openEdit = (c: any) => { setForm({ name: c.name, description: c.description, cause_category: c.cause_category, icon_emoji: c.icon_emoji, website_url: c.website_url || '', is_featured: c.is_featured }); setEditId(c.id); setModal('edit') }

  const handleSave = async () => {
    if (!form.name) { showToast('Name is required', 'error'); return }
    setSaving(true)
    try {
      const res = await fetch('/api/admin/charities', {
        method: modal === 'edit' ? 'PATCH' : 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(modal === 'edit' ? { id: editId, ...form } : form),
      })
      const data = await res.json()
      if (!res.ok) throw new Error(data.error)
      showToast(modal === 'edit' ? 'Charity updated!' : 'Charity added!')
      setModal(null)
      load()
    } catch (err: any) {
      showToast(err.message, 'error')
    } finally {
      setSaving(false)
    }
  }

  const handleDelete = async (id: string) => {
    if (!confirm('Deactivate this charity?')) return
    const res = await fetch('/api/admin/charities', {
      method: 'DELETE',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ id }),
    })
    if (res.ok) { showToast('Charity deactivated'); load() }
    else showToast('Failed to deactivate', 'error')
  }

  return (
    <>
      <Head><title>Charities — Admin</title></Head>
      {toast && <Toast message={toast.message} type={toast.type} onClose={hideToast} />}

      {modal && (
        <div className="modal-overlay" onClick={() => setModal(null)}>
          <div className="modal" onClick={e => e.stopPropagation()}>
            <h2 className="modal-title">{modal === 'edit' ? 'Edit Charity' : 'Add New Charity'}</h2>
            <div className="form-row">
              <div className="form-group">
                <label>Name *</label>
                <input value={form.name} onChange={e => setForm(f => ({ ...f, name: e.target.value }))} />
              </div>
              <div className="form-group">
                <label>Icon Emoji</label>
                <input value={form.icon_emoji} onChange={e => setForm(f => ({ ...f, icon_emoji: e.target.value }))} maxLength={4} />
              </div>
            </div>
            <div className="form-group">
              <label>Description</label>
              <textarea value={form.description} onChange={e => setForm(f => ({ ...f, description: e.target.value }))} rows={3} style={{ resize: 'vertical' }} />
            </div>
            <div className="form-row">
              <div className="form-group">
                <label>Cause Category</label>
                <input value={form.cause_category} onChange={e => setForm(f => ({ ...f, cause_category: e.target.value }))} placeholder="e.g. Healthcare" />
              </div>
              <div className="form-group">
                <label>Website URL</label>
                <input value={form.website_url} onChange={e => setForm(f => ({ ...f, website_url: e.target.value }))} placeholder="https://..." />
              </div>
            </div>
            <div className="form-group">
              <label style={{ display: 'flex', alignItems: 'center', gap: 10, cursor: 'pointer' }}>
                <input type="checkbox" checked={form.is_featured} onChange={e => setForm(f => ({ ...f, is_featured: e.target.checked }))} style={{ width: 'auto' }} />
                Featured on homepage
              </label>
            </div>
            <div style={{ display: 'flex', gap: 12, justifyContent: 'flex-end' }}>
              <button className="btn btn-outline" onClick={() => setModal(null)}>Cancel</button>
              <button className="btn btn-primary" onClick={handleSave} disabled={saving}>
                {saving ? 'Saving…' : 'Save Charity'}
              </button>
            </div>
          </div>
        </div>
      )}

      <Layout title="Charity Management">
        <div style={{ display: 'flex', justifyContent: 'flex-end', marginBottom: 20 }}>
          <button className="btn btn-primary" onClick={openAdd}>+ Add Charity</button>
        </div>
        <div className="grid2">
          {loading ? (
            <div style={{ gridColumn: '1/-1', textAlign: 'center', padding: 40 }}><div className="spinner" /></div>
          ) : charities.map((c: any) => (
            <div key={c.id} className="card">
              <div style={{ display: 'flex', gap: 14 }}>
                <div style={{ fontSize: 38 }}>{c.icon_emoji}</div>
                <div style={{ flex: 1 }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 4, flexWrap: 'wrap' }}>
                    <span style={{ fontWeight: 600, fontSize: 15 }}>{c.name}</span>
                    {c.is_featured && <span className="badge badge-gold">⭐ Featured</span>}
                    {!c.is_active && <span className="badge badge-red">Inactive</span>}
                  </div>
                  <span className="badge badge-green" style={{ marginBottom: 8 }}>{c.cause_category}</span>
                  <p style={{ fontSize: 13, color: 'var(--text2)', lineHeight: 1.6, marginBottom: 12 }}>{c.description}</p>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <span style={{ fontSize: 13, fontWeight: 700, color: 'var(--green3)' }}>£{parseFloat(c.total_raised || 0).toLocaleString()} raised</span>
                    <div style={{ display: 'flex', gap: 8 }}>
                      <button className="btn btn-outline btn-xs" onClick={() => openEdit(c)}>Edit</button>
                      <button className="btn btn-danger btn-xs" onClick={() => handleDelete(c.id)}>Deactivate</button>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      </Layout>
    </>
  )
}
