import dotenv from 'dotenv';
import app from './app';
import { connectDb } from './db';

dotenv.config();

const PORT = Number(process.env.PORT || 5000);

(async () => {
  try {
    await connectDb();
    app.listen(PORT, () => {
      console.log(`[server] listening on ${PORT}`);
      console.log(`health: http://localhost:${PORT}/api/health`);
    });
  } catch (e) {
    console.error('DB connection failed', e);
    process.exit(1);
  }
})();
