import { Router } from 'express';
import { z } from 'zod';
import { protect } from '../middleware/auth';
import { query } from '../db';

const router = Router();
router.use(protect);

const TaskSchema = z.object({
  title: z.string().min(1),
  description: z.string().optional().default(''),
  status: z.enum(['TODO', 'IN_PROGRESS', 'DONE']).default('TODO'),
  priority: z.enum(['LOW', 'MEDIUM', 'HIGH']).default('MEDIUM'),
  dueDate: z.string().min(1) // ISO date
});

router.get('/', async (req, res) => {
  const userId = req.auth!.userId;
  const { q, status, priority } = req.query;

  const conditions: string[] = ['user_id = $1'];
  const params: any[] = [userId];
  let idx = 2;

  if (typeof status === 'string' && status) {
    conditions.push(`status = $${idx++}`);
    params.push(status);
  }
  if (typeof priority === 'string' && priority) {
    conditions.push(`priority = $${idx++}`);
    params.push(priority);
  }
  if (typeof q === 'string' && q.trim()) {
    conditions.push(`(title ILIKE $${idx} OR description ILIKE $${idx})`);
    params.push(`%${q.trim()}%`);
    idx++;
  }

  const sql = `SELECT id, title, description, status, priority, due_date as "dueDate", created_at as "createdAt" 
               FROM tasks WHERE ${conditions.join(' AND ')} ORDER BY created_at DESC`;
  const r = await query(sql, params);
  res.json(r.rows);
});

router.post('/', async (req, res) => {
  const parsed = TaskSchema.safeParse(req.body);
  if (!parsed.success) return res.status(400).json({ message: 'VALIDATION_ERROR', issues: parsed.error.issues });

  const userId = req.auth!.userId;
  const t = parsed.data;
  const r = await query(
    `INSERT INTO tasks(user_id, title, description, status, priority, due_date)
     VALUES($1,$2,$3,$4,$5,$6)
     RETURNING id, title, description, status, priority, due_date as "dueDate", created_at as "createdAt"`,
    [userId, t.title, t.description ?? '', t.status, t.priority, t.dueDate]
  );
  res.status(201).json(r.rows[0]);
});

router.put('/:id', async (req, res) => {
  const id = Number(req.params.id);
  if (!Number.isFinite(id)) return res.status(400).json({ message: 'VALIDATION_ERROR' });

  const parsed = TaskSchema.partial().safeParse(req.body);
  if (!parsed.success) return res.status(400).json({ message: 'VALIDATION_ERROR' });

  const userId = req.auth!.userId;
  const fields = parsed.data;

  // Build dynamic update safely
  const sets: string[] = [];
  const params: any[] = [userId, id];
  let idx = 3;
  for (const [k, v] of Object.entries(fields)) {
    if (v === undefined) continue;
    if (k === 'dueDate') {
      sets.push(`due_date = $${idx++}`);
      params.push(v);
    } else {
      sets.push(`${toSnake(k)} = $${idx++}`);
      params.push(v);
    }
  }
  if (!sets.length) return res.status(400).json({ message: 'NO_FIELDS' });

  const sql = `UPDATE tasks SET ${sets.join(', ')} WHERE user_id=$1 AND id=$2
               RETURNING id, title, description, status, priority, due_date as "dueDate", created_at as "createdAt"`;
  const r = await query(sql, params);
  if (!r.rows[0]) return res.status(404).json({ message: 'NOT_FOUND' });
  res.json(r.rows[0]);
});

router.delete('/:id', async (req, res) => {
  const id = Number(req.params.id);
  if (!Number.isFinite(id)) return res.status(400).json({ message: 'VALIDATION_ERROR' });

  const userId = req.auth!.userId;
  const r = await query('DELETE FROM tasks WHERE user_id=$1 AND id=$2 RETURNING id', [userId, id]);
  if (!r.rows[0]) return res.status(404).json({ message: 'NOT_FOUND' });
  res.status(204).send();
});

function toSnake(camel: string) {
  return camel.replace(/[A-Z]/g, (m) => '_' + m.toLowerCase());
}

export default router;
