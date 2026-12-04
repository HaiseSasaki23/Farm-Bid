import { useState } from 'react';
import { Archive, BarChart3, Plus, ShieldCheck, Users } from 'lucide-react';
import { useQuery } from '../../hooks/useQuery';
import { request } from '../../lib/http';
import { ErrorBanner, Loading, PageHeader, Stat } from '../../components/ui';

type Overview = { users: number; activeUsers: number; listings: number; activeListings: number; bids: number; completedTransactions: number; recentUsers: { id: number; name: string; email: string; role: string; status: string; createdAt: string }[] };
type Category = { id: number; name: string; archived: boolean; crops: { id: number; name: string; archived: boolean }[] };

export function AdminDashboard() {
  const q = useQuery(async () => Promise.all([request<Overview>('/api/admin/overview'), request<Category[]>('/api/admin/categories'), request<Overview['recentUsers']>('/api/admin/users')]), []);
  const [name, setName] = useState('');
  const [busy, setBusy] = useState(false);
  const addCategory = async () => { if (!name.trim()) return; setBusy(true); try { await request('/api/admin/categories', { method: 'POST', body: JSON.stringify({ name }) }); setName(''); await q.reload(); } finally { setBusy(false); } };
  if (q.loading && !q.data) return <Loading variant="page" />;
  if (q.error || !q.data) return <ErrorBanner message={q.error ?? 'Could not load admin dashboard.'} />;
  const [overview, categories, users] = q.data;
  const deactivate = async (id: number) => { if (!window.confirm('Deactivate this account?')) return; await request(`/api/admin/users/${id}/deactivate`, { method: 'PUT' }); await q.reload(); };
  const archiveCategory = async (id: number) => { if (!window.confirm('Archive this category and its crops?')) return; await request(`/api/admin/categories/${id}/archive`, { method: 'PUT' }); await q.reload(); };
  return <><PageHeader hero title="Admin dashboard" subtitle="Manage accounts, maintain the crop catalog, and monitor FarmBid activity." /><div className="stack-lg"><div className="grid-4"><Stat hot label="Total users" icon={<Users size={16} />} value={overview.users} sub={`${overview.activeUsers} active`} /><Stat label="Active listings" value={overview.activeListings} sub={`${overview.listings} total`} /><Stat label="Total bids" value={overview.bids} /><Stat label="Completed sales" icon={<BarChart3 size={16} />} value={overview.completedTransactions} /></div><section className="card"><div className="card-head"><h2><ShieldCheck size={18} /> User accounts</h2><span className="small muted">Deactivate only</span></div><div className="divided">{users.map((u) => <div className="row-item" key={u.id}><div className="grow"><strong>{u.name}</strong><div className="small muted">{u.email} · {u.role}</div></div><span className="badge">{u.status}</span>{u.status !== 'Disabled' && u.role !== 'Admin' && <button className="btn danger sm" onClick={() => deactivate(u.id)}>Deactivate</button>}</div>)}</div></section><section className="card"><div className="card-head"><div><h2><Archive size={18} /> Crop catalog</h2><span className="small muted">Archive instead of deleting</span></div></div><div style={{ padding: 16 }}><div className="row" style={{ gap: 8 }}><input className="input" placeholder="New category" value={name} onChange={(e) => setName(e.target.value)} /><button className="btn primary" disabled={busy} onClick={addCategory}><Plus size={16} /> Add</button></div><div className="divided" style={{ marginTop: 14 }}>{categories.map((c) => <div className="row-item" key={c.id}><div className="grow"><strong>{c.name}</strong><div className="small muted">{c.crops.filter((x) => !x.archived).length} active crops</div></div>{c.archived ? <span className="badge">Archived</span> : <button className="btn secondary sm" onClick={() => archiveCategory(c.id)}>Archive</button>}</div>)}</div></div></section></div></>;
}
