'use client';

import React, { useEffect, useState } from 'react';

interface AdminUserRow {
  id: string;
  email: string;
  display_name: string | null;
  role: string;
  business_id: string | null;
  active: number;
  created_at?: string;
}

const ROLE_LABELS: Record<string, { label: string; priority: number; color: string }> = {
  super_admin: { label: 'Platform Super Admin (Highest)', priority: 100, color: '#D4AF37' },
  site_admin: { label: 'Site Admin (Can Manage Sub-Admins)', priority: 70, color: '#38bdf8' },
  content_admin: { label: 'Content Manager', priority: 50, color: '#34d399' },
  sales_manager: { label: 'Sales Manager', priority: 40, color: '#a78bfa' },
  support_agent: { label: 'Support Agent', priority: 20, color: '#94a3b8' },
};

export default function AdminUserManager({ businessId }: { businessId?: string }) {
  const [users, setUsers] = useState<AdminUserRow[]>([]);
  const [caller, setCaller] = useState<{ id: string; email: string; role: string; priority: number } | null>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  const [email, setEmail] = useState('');
  const [displayName, setDisplayName] = useState('');
  const [password, setPassword] = useState('');
  const [role, setRole] = useState('site_admin');

  const loadUsers = async () => {
    setLoading(true);
    setError('');
    try {
      const res = await fetch('/api/admin/users', { cache: 'no-store' });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Failed to load admin users');
      setUsers(data.users || []);
      setCaller(data.caller || null);
      if (data.caller?.role !== 'super_admin') {
        setRole('content_admin');
      }
    } catch (err: any) {
      setError(err.message || 'Failed to load admin users');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    void loadUsers();
  }, []);

  const canCreate = (caller?.priority ?? 0) >= 70;
  const availableRoles = Object.entries(ROLE_LABELS).filter(([, meta]) =>
    caller?.role === 'super_admin' ? true : meta.priority < (caller?.priority ?? 0)
  );

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setError('');
    setSuccess('');
    try {
      const res = await fetch('/api/admin/users', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, displayName, password, role, businessId: businessId || null }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Failed to create admin user');
      setEmail('');
      setDisplayName('');
      setPassword('');
      setSuccess(`Created ${data.user.email} (${data.user.role})`);
      await loadUsers();
    } catch (err: any) {
      setError(err.message || 'Failed to create admin user');
    } finally {
      setSaving(false);
    }
  };

  const toggleActive = async (u: AdminUserRow) => {
    setError('');
    try {
      const res = await fetch('/api/admin/users', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ id: u.id, active: !u.active }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Update failed');
      await loadUsers();
    } catch (err: any) {
      setError(err.message || 'Update failed');
    }
  };

  return (
    <div style={{ background: '#0f172a', color: '#f8fafc', borderRadius: 16, border: '1px solid rgba(212,175,55,0.28)', padding: '1.5rem' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '0.75rem', marginBottom: '1.25rem' }}>
        <div>
          <h2 style={{ margin: 0, fontSize: '1.25rem', fontWeight: 900, color: '#F5E6AD' }}>Admin & Management Hierarchy</h2>
          <p style={{ margin: '0.25rem 0 0', fontSize: '0.82rem', color: '#94a3b8' }}>
            Platform Super Admin (Priority 100) &gt; Site Admin (Priority 70) &gt; Content / Sales / Support
          </p>
        </div>
        {caller && (
          <span style={{ padding: '0.35rem 0.8rem', borderRadius: 999, background: 'rgba(212,175,55,0.16)', border: '1px solid rgba(212,175,55,0.4)', color: '#F5E6AD', fontSize: '0.76rem', fontWeight: 800 }}>
            Your Role: {caller.role} (Priority {caller.priority})
          </span>
        )}
      </div>

      {error && <div style={{ padding: '0.75rem', borderRadius: 10, background: 'rgba(239,68,68,0.15)', border: '1px solid rgba(239,68,68,0.4)', color: '#fca5a5', marginBottom: '1rem', fontSize: '0.85rem' }}>{error}</div>}
      {success && <div style={{ padding: '0.75rem', borderRadius: 10, background: 'rgba(16,185,129,0.15)', border: '1px solid rgba(16,185,129,0.4)', color: '#6ee7b7', marginBottom: '1rem', fontSize: '0.85rem' }}>{success}</div>}

      {canCreate && (
        <form onSubmit={handleCreate} style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(190px, 1fr))', gap: '0.75rem', marginBottom: '1.5rem', padding: '1rem', borderRadius: 12, background: 'rgba(255,255,255,0.03)', border: '1px solid rgba(255,255,255,0.08)' }}>
          <input required type="email" placeholder="Admin Email" value={email} onChange={(e) => setEmail(e.target.value)} style={{ padding: '0.6rem 0.75rem', borderRadius: 8, border: '1px solid rgba(255,255,255,0.16)', background: '#070b14', color: '#fff' }} />
          <input placeholder="Display Name" value={displayName} onChange={(e) => setDisplayName(e.target.value)} style={{ padding: '0.6rem 0.75rem', borderRadius: 8, border: '1px solid rgba(255,255,255,0.16)', background: '#070b14', color: '#fff' }} />
          <input required minLength={12} type="password" placeholder="Password (min 12 chars)" value={password} onChange={(e) => setPassword(e.target.value)} style={{ padding: '0.6rem 0.75rem', borderRadius: 8, border: '1px solid rgba(255,255,255,0.16)', background: '#070b14', color: '#fff' }} />
          <select value={role} onChange={(e) => setRole(e.target.value)} style={{ padding: '0.6rem 0.75rem', borderRadius: 8, border: '1px solid rgba(255,255,255,0.16)', background: '#070b14', color: '#fff' }}>
            {availableRoles.map(([key, meta]) => (
              <option key={key} value={key}>{meta.label} ({meta.priority})</option>
            ))}
          </select>
          <button type="submit" disabled={saving} style={{ cursor: 'pointer', padding: '0.6rem 1rem', borderRadius: 8, border: 'none', background: '#D4AF37', color: '#070b14', fontWeight: 900 }}>
            {saving ? 'Creating...' : '+ Create Admin User'}
          </button>
        </form>
      )}

      {loading ? (
        <div style={{ color: '#94a3b8', fontSize: '0.85rem' }}>Loading admin users...</div>
      ) : (
        <div style={{ display: 'grid', gap: '0.5rem' }}>
          {users.map((u) => {
            const meta = ROLE_LABELS[u.role] || { label: u.role, priority: 0, color: '#94a3b8' };
            const canEdit = caller?.role === 'super_admin' ? u.id !== caller.id : meta.priority < (caller?.priority ?? 0);
            return (
              <div key={u.id} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '0.75rem', padding: '0.75rem 1rem', borderRadius: 10, background: 'rgba(255,255,255,0.03)', border: '1px solid rgba(255,255,255,0.08)' }}>
                <div>
                  <div style={{ fontWeight: 800, fontSize: '0.9rem' }}>{u.display_name || u.email} <span style={{ color: '#94a3b8', fontWeight: 500, fontSize: '0.8rem' }}>({u.email})</span></div>
                  <div style={{ fontSize: '0.75rem', color: meta.color, fontWeight: 700, marginTop: 2 }}>
                    {meta.label} · Priority {meta.priority} · {u.active ? 'Active' : 'Disabled'}
                  </div>
                </div>
                {canEdit && (
                  <button type="button" onClick={() => void toggleActive(u)} style={{ cursor: 'pointer', padding: '0.35rem 0.75rem', borderRadius: 8, border: '1px solid rgba(255,255,255,0.2)', background: 'transparent', color: u.active ? '#fca5a5' : '#6ee7b7', fontSize: '0.76rem', fontWeight: 700 }}>
                    {u.active ? 'Disable' : 'Enable'}
                  </button>
                )}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
