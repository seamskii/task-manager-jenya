import React, { useEffect, useState } from 'react';
import { api } from '../api/http';

type Row = { keyId: number; namespace: string; key: string; lang: string; value: string | null };

type Stats = { totalUsers: number; totalTasks: number };

export default function AdminPanel() {
  const [rows, setRows] = useState<Row[]>([]);
  const [stats, setStats] = useState<Stats | null>(null);
  const [ns, setNs] = useState('errors');
  const [key, setKey] = useState('NEW_KEY');

  const load = async () => {
    const [r, s] = await Promise.all([
      api<Row[]>('/api/admin/translations'),
      api<Stats>('/api/admin/stats')
    ]);
    setRows(r);
    setStats(s);
  };

  useEffect(() => { load().catch(() => {}); }, []);

  const createKey = async () => {
    await api('/api/admin/translations/keys', { method: 'POST', body: JSON.stringify({ namespace: ns, key }) });
    await load();
  };

  const updateValue = async (keyId: number, lang: string, value: string) => {
    await api(`/api/admin/translations/${keyId}/${lang}`, { method: 'PUT', body: JSON.stringify({ value }) });
    await load();
  };

  return (
    <div style={{ padding: 16 }}>
      <h2>Admin</h2>
      {stats && (
        <div style={{ display: 'flex', gap: 16, marginBottom: 12 }}>
          <div>Total users: {stats.totalUsers}</div>
          <div>Total tasks: {stats.totalTasks}</div>
        </div>
      )}

      <div style={{ display: 'flex', gap: 8, marginBottom: 12 }}>
        <input value={ns} onChange={(e) => setNs(e.target.value)} placeholder="namespace" />
        <input value={key} onChange={(e) => setKey(e.target.value)} placeholder="key" />
        <button onClick={() => createKey().catch(() => {})}>Create key</button>
      </div>

      <div style={{ overflowX: 'auto' }}>
        <table style={{ width: '100%', borderCollapse: 'collapse' }}>
          <thead>
            <tr>
              <th align="left">Namespace</th>
              <th align="left">Key</th>
              <th align="left">Lang</th>
              <th align="left">Value</th>
            </tr>
          </thead>
          <tbody>
            {rows.map((r) => (
              <tr key={`${r.keyId}-${r.lang}`} style={{ borderTop: '1px solid #eee' }}>
                <td>{r.namespace}</td>
                <td>{r.key}</td>
                <td>{r.lang}</td>
                <td>
                  <input
                    style={{ width: '100%' }}
                    value={r.value ?? ''}
                    onChange={(e) => {
                      const v = e.target.value;
                      setRows((prev) => prev.map((x) => x.keyId === r.keyId && x.lang === r.lang ? { ...x, value: v } : x));
                    }}
                    onBlur={(e) => updateValue(r.keyId, r.lang, e.target.value).catch(() => {})}
                  />
                </td>
              </tr>
            ))}
          </tbody>
        </table>
        <div style={{ marginTop: 8, color: '#666' }}>
          Tip: edit a value and click outside (blur) to save.
        </div>
      </div>
    </div>
  );
}
