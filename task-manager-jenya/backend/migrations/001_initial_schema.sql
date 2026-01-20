-- 001_initial_schema.sql (idempotent)

CREATE TABLE IF NOT EXISTS users (
  id SERIAL PRIMARY KEY,
  email TEXT NOT NULL UNIQUE,
  password_hash TEXT NOT NULL,
  role TEXT NOT NULL CHECK (role IN ('user','admin')),
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS tasks (
  id SERIAL PRIMARY KEY,
  user_id INT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  title TEXT NOT NULL,
  description TEXT NOT NULL DEFAULT '',
  status TEXT NOT NULL CHECK (status IN ('TODO','IN_PROGRESS','DONE')) DEFAULT 'TODO',
  priority TEXT NOT NULL CHECK (priority IN ('LOW','MEDIUM','HIGH')) DEFAULT 'MEDIUM',
  due_date DATE NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_tasks_user_created ON tasks(user_id, created_at DESC);

CREATE TABLE IF NOT EXISTS languages (
  id SERIAL PRIMARY KEY,
  code TEXT NOT NULL UNIQUE,
  name TEXT NOT NULL,
  is_rtl BOOLEAN NOT NULL DEFAULT false
);

CREATE TABLE IF NOT EXISTS translation_keys (
  id SERIAL PRIMARY KEY,
  namespace TEXT NOT NULL,
  key TEXT NOT NULL,
  UNIQUE(namespace, key)
);

CREATE TABLE IF NOT EXISTS translations (
  language_id INT NOT NULL REFERENCES languages(id) ON DELETE CASCADE,
  key_id INT NOT NULL REFERENCES translation_keys(id) ON DELETE CASCADE,
  value TEXT NOT NULL,
  PRIMARY KEY(language_id, key_id)
);
