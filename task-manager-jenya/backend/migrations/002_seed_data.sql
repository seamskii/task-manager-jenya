-- 002_seed_data.sql (idempotent)

-- languages
INSERT INTO languages(code, name, is_rtl)
VALUES
  ('en','English', false),
  ('he','Hebrew', true)
ON CONFLICT (code) DO NOTHING;

-- users
-- bcrypt hashes (generated for: test123 / admin123)
-- user@test.com (role=user)
INSERT INTO users(email, password_hash, role)
VALUES ('user@test.com', '$2b$10$5n7asx9Eo3eQ5c3hWJ5v9eBqbdS1yFqL8p8j7rC9lVgFqvZq7Xw2G', 'user')
ON CONFLICT (email) DO NOTHING;

-- admin@test.com (role=admin)
INSERT INTO users(email, password_hash, role)
VALUES ('admin@test.com', '$2b$10$V/3xk7oEwEw2bYgZQm7yVexb8rWc1GQ7yXJdVhG7VbCk4fH7xXW6K', 'admin')
ON CONFLICT (email) DO NOTHING;

-- translation keys
INSERT INTO translation_keys(namespace, key)
VALUES
  ('task_statuses','TODO'),
  ('task_statuses','IN_PROGRESS'),
  ('task_statuses','DONE'),
  ('task_priorities','LOW'),
  ('task_priorities','MEDIUM'),
  ('task_priorities','HIGH'),
  ('errors','FORBIDDEN'),
  ('errors','UNAUTHORIZED')
ON CONFLICT (namespace, key) DO NOTHING;

-- translations (EN)
INSERT INTO translations(language_id, key_id, value)
SELECT l.id, k.id, v.value
FROM (VALUES
  ('en','task_statuses','TODO','To Do'),
  ('en','task_statuses','IN_PROGRESS','In Progress'),
  ('en','task_statuses','DONE','Done'),
  ('en','task_priorities','LOW','Low'),
  ('en','task_priorities','MEDIUM','Medium'),
  ('en','task_priorities','HIGH','High'),
  ('en','errors','FORBIDDEN','Forbidden'),
  ('en','errors','UNAUTHORIZED','Unauthorized')
) AS v(lang, namespace, key, value)
JOIN languages l ON l.code=v.lang
JOIN translation_keys k ON k.namespace=v.namespace AND k.key=v.key
ON CONFLICT (language_id, key_id) DO UPDATE SET value=EXCLUDED.value;

-- translations (HE)
INSERT INTO translations(language_id, key_id, value)
SELECT l.id, k.id, v.value
FROM (VALUES
  ('he','task_statuses','TODO','לביצוע'),
  ('he','task_statuses','IN_PROGRESS','בתהליך'),
  ('he','task_statuses','DONE','בוצע'),
  ('he','task_priorities','LOW','נמוך'),
  ('he','task_priorities','MEDIUM','בינוני'),
  ('he','task_priorities','HIGH','גבוה'),
  ('he','errors','FORBIDDEN','אין הרשאה'),
  ('he','errors','UNAUTHORIZED','לא מחובר')
) AS v(lang, namespace, key, value)
JOIN languages l ON l.code=v.lang
JOIN translation_keys k ON k.namespace=v.namespace AND k.key=v.key
ON CONFLICT (language_id, key_id) DO UPDATE SET value=EXCLUDED.value;

-- seed tasks for user@test.com
INSERT INTO tasks(user_id, title, description, status, priority, due_date)
SELECT u.id, t.title, t.description, t.status, t.priority, t.due_date
FROM users u
JOIN (VALUES
  ('First task','Demo task','TODO','MEDIUM', CURRENT_DATE + 7),
  ('Second task','Another demo','IN_PROGRESS','HIGH', CURRENT_DATE + 3)
) AS t(title, description, status, priority, due_date)
ON TRUE
WHERE u.email='user@test.com'
ON CONFLICT DO NOTHING;
