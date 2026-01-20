import React, { useEffect, useMemo, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { api } from '../api/http';

type Task = {
  id: number;
  title: string;
  description: string;
  status: 'TODO'|'IN_PROGRESS'|'DONE';
  priority: 'LOW'|'MEDIUM'|'HIGH';
  dueDate: string;
};

export default function TaskDashboard() {
  const { t } = useTranslation(['translation', 'task_statuses', 'task_priorities']);
  const [tasks, setTasks] = useState<Task[]>([]);
  const [q, setQ] = useState('');
  const [status, setStatus] = useState('');
  const [priority, setPriority] = useState('');
  const [title, setTitle] = useState('');
  const [dueDate, setDueDate] = useState('');

  const load = async () => {
    const params = new URLSearchParams();
    if (q) params.set('q', q);
    if (status) params.set('status', status);
    if (priority) params.set('priority', priority);
    const data = await api<Task[]>(`/api/tasks?${params.toString()}`);
    setTasks(data);
  };

  useEffect(() => { load().catch(() => {}); }, []);

  const create = async () => {
    if (!title || !dueDate) return;
    await api<Task>('/api/tasks', { method: 'POST', body: JSON.stringify({ title, dueDate }) });
    setTitle(''); setDueDate('');
    await load();
  };

  const del = async (id: number) => {
    await api<void>(`/api/tasks/${id}`, { method: 'DELETE' });
    await load();
  };

  const statusLabel = (s: Task['status']) => t(s, { ns: 'task_statuses', defaultValue: s });
  const prioLabel = (p: Task['priority']) => t(p, { ns: 'task_priorities', defaultValue: p });

  return (
    <div style={{ padding: 16 }}>
      <h2>{t('myTasks')}</h2>

      <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', marginBottom: 12 }}>
        <input placeholder={t('searchPlaceholder')} value={q} onChange={(e) => setQ(e.target.value)} />
        <select value={status} onChange={(e) => setStatus(e.target.value)}>
          <option value="">{t('allStatuses')}</option>
          <option value="TODO">{statusLabel('TODO')}</option>
          <option value="IN_PROGRESS">{statusLabel('IN_PROGRESS')}</option>
          <option value="DONE">{statusLabel('DONE')}</option>
        </select>
        <select value={priority} onChange={(e) => setPriority(e.target.value)}>
          <option value="">{t('allPriorities')}</option>
          <option value="LOW">{prioLabel('LOW')}</option>
          <option value="MEDIUM">{prioLabel('MEDIUM')}</option>
          <option value="HIGH">{prioLabel('HIGH')}</option>
        </select>
        <button onClick={() => load().catch(() => {})}>{t('applyFilters', { defaultValue: 'Apply Filters' })}</button>
      </div>

      <div style={{ display: 'flex', gap: 8, marginBottom: 12 }}>
        <input placeholder={t('title')} value={title} onChange={(e) => setTitle(e.target.value)} />
        <input type="date" value={dueDate} onChange={(e) => setDueDate(e.target.value)} />
        <button onClick={() => create().catch(() => {})}>{t('createNewTask')}</button>
      </div>

      <table style={{ width: '100%', borderCollapse: 'collapse' }}>
        <thead>
          <tr>
            <th align="left">{t('title')}</th>
            <th align="left">{t('description')}</th>
            <th align="left">{t('status')}</th>
            <th align="left">{t('priority')}</th>
            <th align="left">{t('dueDate')}</th>
            <th align="left">{t('actions', { defaultValue: 'Actions' })}</th>
          </tr>
        </thead>
        <tbody>
          {tasks.map((x) => (
            <tr key={x.id} style={{ borderTop: '1px solid #eee' }}>
              <td>{x.title}</td>
              <td>{x.description}</td>
              <td>{statusLabel(x.status)}</td>
              <td>{prioLabel(x.priority)}</td>
              <td>{x.dueDate}</td>
              <td><button onClick={() => del(x.id).catch(() => {})}>{t('delete')}</button></td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
