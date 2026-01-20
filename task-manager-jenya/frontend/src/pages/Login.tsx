import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { useAuthStore } from '../store/authStore';

export default function Login() {
  const { t } = useTranslation();
  const nav = useNavigate();
  const setAuth = useAuthStore((s) => s.setAuth);
  const [email, setEmail] = useState('user@test.com');
  const [password, setPassword] = useState('test123');
  const [err, setErr] = useState<string | null>(null);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErr(null);
    const res = await fetch('/api/auth/login', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email, password })
    });
    const data = await res.json();
    if (!res.ok) { setErr(data.message || 'ERROR'); return; }
    setAuth(data.token, data.user.email, data.user.role);
    nav('/');
  };

  return (
    <div style={{ padding: 16 }}>
      <h2>{t('userLogin')}</h2>
      <form onSubmit={submit} style={{ display: 'grid', gap: 8, maxWidth: 360 }}>
        <input placeholder={t('email')} value={email} onChange={(e) => setEmail(e.target.value)} />
        <input placeholder={t('password')} type="password" value={password} onChange={(e) => setPassword(e.target.value)} />
        <button type="submit">{t('login')}</button>
        {err && <div style={{ color: 'crimson' }}>{String(err)}</div>}
      </form>
      <div style={{ marginTop: 12 }}>
        <Link to="/admin/login">{t('adminLogin')}</Link>
      </div>
    </div>
  );
}
