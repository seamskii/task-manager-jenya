import { Router } from 'express';
import { query } from '../db';

const router = Router();

// Returns nested JSON by namespace for i18next-http-backend
router.get('/:lang', async (req, res) => {
  const lang = String(req.params.lang || '').toLowerCase();

  const r = await query(
    `SELECT tk.namespace, tk.key, t.value
     FROM translations t
     JOIN translation_keys tk ON tk.id = t.key_id
     JOIN languages l ON l.id = t.language_id
     WHERE l.code = $1`,
    [lang]
  );

  const out: Record<string, Record<string, string>> = {};
  for (const row of r.rows) {
    if (!out[row.namespace]) out[row.namespace] = {};
    out[row.namespace][row.key] = row.value;
  }
  res.json(out);
});

export default router;
