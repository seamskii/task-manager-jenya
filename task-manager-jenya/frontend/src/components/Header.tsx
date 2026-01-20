import React from 'react';
import { useTranslation } from 'react-i18next';
import { Link, useNavigate } from 'react-router-dom';
import { useAuthStore } from '../store/authStore';

export default function Header() {
  const { t, i18n } = useTranslation();
  const nav = useNavigate();
  const { token, role, logout } = useAuthStore();

  const changeLang = (lng: string) => {
    i18n.changeLanguage(lng);
    localStorage.setItem('lang', lng);
  };

  return (
    <div style={{ display: 'flex', gap: 12, alignItems: 'center', padding: 12, borderBottom: '1px solid #ddd' }}>
      <strong>{t('appTitle')}</strong>
      <div style={{ marginLeft: 'auto', display: 'flex', gap: 8, alignItems: 'center' }}>
        <select value={i18n.language} onChange={(e) => changeLang(e.target.value)}>
          <option value="en">EN</option>
          <option value="he">HE</option>
        </select>
        {token ? (
          <>
            {role === 'admin' && <Link to="/admin">{t('adminPanel')}</Link>}
            <button onClick={() => { logout(); nav('/login'); }}>{t('logout')}</button>
          </>
        ) : (
          <Link to="/login">{t('login')}</Link>
        )}
      </div>
    </div>
  );
}
