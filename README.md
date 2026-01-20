# Task Manager (Multi-Language)

Full-stack task management app with admin-managed translations stored in the database.

## Tech Stack
- React 18 + TypeScript + Vite
- Node.js 20 + Express
- PostgreSQL
- JWT + bcrypt

## Run Project

### Backend
```bash
cd backend
npm install
copy .env.example .env
docker compose up -d   # or use local PostgreSQL
npm run migrate
npm run seed
npm run dev

### Frontend
```bash
cd frontend
npm install
npm run dev
