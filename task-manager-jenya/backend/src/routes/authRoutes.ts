import { Router } from 'express';
import bcrypt from 'bcrypt';
import { z } from 'zod';
import { query } from '../db';
import { signToken } from '../utils/jwt';

const router = Router();

const LoginSchema = z.object({ email: z.string().email(), password: z.string().min(1) });
const RegisterSchema = z.object({ email: z.string().email(), password: z.string().min(6) });

router.post('/register', async (req, res) => {
  const parsed = RegisterSchema.safeParse(req.body);
  if (!parsed.success) return res.status(400).json({ message: 'VALIDATION_ERROR', issues: parsed.error.issues });

  const { email, password } = parsed.data;
  const hash = await bcrypt.hash(password, 10);

  try {
    const r = await query(
      'INSERT INTO users(email, password_hash, role) VALUES($1,$2,$3) RETURNING id, email, role',
      [email.toLowerCase(), hash, 'user']
    );
    const user = r.rows[0];
    const token = signToken({ userId: user.id, role: user.role, email: user.email });
    res.json({ token, user });
  } catch (e: any) {
    if (String(e?.code) === '23505') return res.status(409).json({ message: 'EMAIL_EXISTS' });
    return res.status(500).json({ message: 'SERVER_ERROR' });
  }
});

router.post('/login', async (req, res) => {
  const parsed = LoginSchema.safeParse(req.body);
  if (!parsed.success) return res.status(400).json({ message: 'VALIDATION_ERROR' });

  const { email, password } = parsed.data;
  const r = await query('SELECT id, email, role, password_hash FROM users WHERE email=$1', [email.toLowerCase()]);
  const user = r.rows[0];
  if (!user) return res.status(401).json({ message: 'INVALID_CREDENTIALS' });

  const ok = await bcrypt.compare(password, user.password_hash);
  if (!ok) return res.status(401).json({ message: 'INVALID_CREDENTIALS' });

  const token = signToken({ userId: user.id, role: user.role, email: user.email });
  res.json({ token, user: { id: user.id, email: user.email, role: user.role } });
});

export default router;
