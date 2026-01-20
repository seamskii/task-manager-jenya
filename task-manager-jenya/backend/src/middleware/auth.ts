import { Request, Response, NextFunction } from 'express';
import { verifyToken } from '../utils/jwt';

declare global {
  namespace Express {
    interface Request {
      auth?: { userId: number; role: 'user' | 'admin'; email: string };
    }
  }
}

export function protect(req: Request, res: Response, next: NextFunction) {
  const header = req.headers.authorization || '';
  const [type, token] = header.split(' ');
  if (type !== 'Bearer' || !token) return res.status(401).json({ message: 'UNAUTHORIZED' });
  try {
    const decoded = verifyToken(token);
    req.auth = { userId: decoded.userId, role: decoded.role, email: decoded.email };
    next();
  } catch {
    return res.status(401).json({ message: 'UNAUTHORIZED' });
  }
}

export function adminOnly(req: Request, res: Response, next: NextFunction) {
  if (!req.auth) return res.status(401).json({ message: 'UNAUTHORIZED' });
  if (req.auth.role !== 'admin') return res.status(403).json({ message: 'FORBIDDEN' });
  next();
}
