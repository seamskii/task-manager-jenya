import React from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import Header from './components/Header';
import Login from './pages/Login';
import TaskDashboard from './pages/TaskDashboard';
import AdminPanel from './pages/AdminPanel';
import AdminLogin from './pages/AdminLogin';
import { useAuthStore } from './store/authStore';

function Protected({ children }: { children: React.ReactElement }) {
  const token = useAuthStore((s) => s.token);
  return token ? children : <Navigate to="/login" replace />;
}

function AdminProtected({ children }: { children: React.ReactElement }) {
  const { token, role } = useAuthStore();
  if (!token) return <Navigate to="/admin/login" replace />;
  if (role !== 'admin') return <Navigate to="/" replace />;
  return children;
}

export default function App() {
  return (
    <BrowserRouter>
      <Header />
      <Routes>
        <Route path="/login" element={<Login />} />
        <Route path="/admin/login" element={<AdminLogin />} />
        <Route path="/" element={<Protected><TaskDashboard /></Protected>} />
        <Route path="/admin" element={<AdminProtected><AdminPanel /></AdminProtected>} />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </BrowserRouter>
  );
}
