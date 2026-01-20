import jwt from 'jsonwebtoken';

type Role = 'user' | 'admin';

export function signToken(payload: { userId: number; role: Role; email: string }) {
  const secret = process.env.JWT_SECRET;
  if (!secret) throw new Error('JWT_SECRET missing');
  return jwt.sign(payload, secret, { expiresIn: '30m' });
}

export function verifyToken(token: string) {
  const secret = process.env.JWT_SECRET;
  if (!secret) throw new Error('JWT_SECRET missing');
  return jwt.verify(token, secret) as { userId: number; role: Role; email: string; iat: number; exp: number };
}
