import { Router } from 'express';
import { z } from 'zod';
import { adminOnly, protect } from '../middleware/auth';
import { query } from '../db';

const router = Router();
router.use(protect, adminOnly);

// stats
router.get('/stats', async (_req, res) => {
  const users = await query('SELECT COUNT(*)::int AS count FROM users');
  const tasks = await query('SELECT COUNT(*)::int AS count FROM tasks');
  res.json({ totalUsers: users.rows[0].count, totalTasks: tasks.rows[0].count });
});

// list keys + values
router.get('/translations', async (_req, res) => {
  const r = await query(
    `SELECT tk.id as "keyId", tk.namespace, tk.key, l.code as "lang", t.value
     FROM translation_keys tk
     CROSS JOIN languages l
     LEFT JOIN translations t ON t.key_id = tk.id AND t.language_id = l.id
     ORDER BY tk.namespace, tk.key, l.code`
  );
  res.json(r.rows);
});

const CreateKeySchema = z.object({ namespace: z.string().min(1), key: z.string().min(1) });
router.post('/translations/keys', async (req, res) => {
  const parsed = CreateKeySchema.safeParse(req.body);
  if (!parsed.success) return res.status(400).json({ message: 'VALIDATION_ERROR' });

  try {
    const r = await query(
      'INSERT INTO translation_keys(namespace, key) VALUES($1,$2) RETURNING id, namespace, key',
      [parsed.data.namespace, parsed.data.key]
    );
    res.status(201).json(r.rows[0]);
  } catch (e: any) {
    if (String(e?.code) === '23505') return res.status(409).json({ message: 'KEY_EXISTS' });
    return res.status(500).json({ message: 'SERVER_ERROR' });
  }
});

const UpsertValueSchema = z.object({ value: z.string() });
router.put('/translations/:keyId/:langCode', async (req, res) => {
  const keyId = Number(req.params.keyId);
  const langCode = String(req.params.langCode || '').toLowerCase();
  if (!Number.isFinite(keyId)) return res.status(400).json({ message: 'VALIDATION_ERROR' });

  const parsed = UpsertValueSchema.safeParse(req.body);
  if (!parsed.success) return res.status(400).json({ message: 'VALIDATION_ERROR' });

  const lang = await query('SELECT id FROM languages WHERE code=$1', [langCode]);
  if (!lang.rows[0]) return res.status(404).json({ message: 'LANG_NOT_FOUND' });

  const languageId = lang.rows[0].id;

  const r = await query(
    `INSERT INTO translations(language_id, key_id, value)
     VALUES($1,$2,$3)
     ON CONFLICT (language_id, key_id) DO UPDATE SET value = EXCLUDED.value
     RETURNING language_id as "languageId", key_id as "keyId", value`,
    [languageId, keyId, parsed.data.value]
  );
  res.json(r.rows[0]);
});

// add language
const AddLangSchema = z.object({ code: z.string().min(2).max(10), name: z.string().min(1), isRtl: z.boolean().optional().default(false) });
router.post('/languages', async (req, res) => {
  const parsed = AddLangSchema.safeParse(req.body);
  if (!parsed.success) return res.status(400).json({ message: 'VALIDATION_ERROR' });
  try {
    const r = await query('INSERT INTO languages(code, name, is_rtl) VALUES($1,$2,$3) RETURNING id, code, name, is_rtl as "isRtl"',
      [parsed.data.code.toLowerCase(), parsed.data.name, parsed.data.isRtl]
    );
    res.status(201).json(r.rows[0]);
  } catch (e: any) {
    if (String(e?.code) === '23505') return res.status(409).json({ message: 'LANG_EXISTS' });
    return res.status(500).json({ message: 'SERVER_ERROR' });
  }
});

export default router;
