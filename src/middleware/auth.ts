import type { Request, Response, NextFunction } from 'express';
import type { DecodedIdToken } from 'firebase-admin/auth';
import { eq } from 'drizzle-orm';
import { adminAuth } from '../lib/firebase-admin.ts';
import { db } from '../db/index.ts';
import { users } from '../db/schema.ts';

export interface AuthRequest extends Request {
  user?: DecodedIdToken;
  appUser?: {
    id: number;
    uid: string;
    email: string;
    name: string | null;
    role: string;
  };
}

function getConfiguredAdminEmails(): Set<string> {
  const fromEnv = (process.env['ADMIN_EMAILS'] ?? '')
    .split(',')
    .map((item) => item.trim().toLowerCase())
    .filter(Boolean);
  return new Set(fromEnv);
}

export const requireAuth = async (
  req: AuthRequest,
  res: Response,
  next: NextFunction,
): Promise<void> => {
  const authHeader = req.headers.authorization;
  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    res.status(401).json({ error: 'Tidak diizinkan: Token tidak ditemukan.' });
    return;
  }

  const token = authHeader.slice('Bearer '.length).trim();
  if (!token) {
    res.status(401).json({ error: 'Tidak diizinkan: Token kosong.' });
    return;
  }

  try {
    req.user = await adminAuth.verifyIdToken(token);
    next();
  } catch (error) {
    console.error('Error verifying Firebase ID token:', error);
    res.status(401).json({ error: 'Tidak diizinkan: Token tidak valid.' });
  }
};

export const requireAdmin = async (
  req: AuthRequest,
  res: Response,
  next: NextFunction,
): Promise<void> => {
  if (!req.user) {
    res.status(401).json({ error: 'Tidak diizinkan: Autentikasi diperlukan.' });
    return;
  }

  try {
    const uid = req.user.uid;
    const email = (req.user.email ?? '').toLowerCase();
    const displayName = req.user.name ?? '';
    const adminEmails = getConfiguredAdminEmails();

    // Check existing user record first
    const existingRows = await db.select().from(users).where(eq(users.uid, uid)).limit(1);
    let userRow = existingRows[0];

    if (!userRow) {
      // Allow configured ADMIN_EMAILS or the very first registered owner account to become admin
      const allUsers = await db.select({ id: users.id }).from(users).limit(1);
      const isInitialOwner = allUsers.length === 0;
      const shouldBeAdmin = adminEmails.has(email) || isInitialOwner;

      const inserted = await db
        .insert(users)
        .values({
          uid,
          email: req.user.email ?? '',
          name: displayName,
          role: shouldBeAdmin ? 'admin' : 'customer',
        })
        .onConflictDoUpdate({
          target: users.uid,
          set: {
            email: req.user.email ?? '',
            name: displayName,
            updatedAt: new Date(),
          },
        })
        .returning();
      userRow = inserted[0];
    } else if (adminEmails.has(email) && userRow.role !== 'admin') {
      const updated = await db
        .update(users)
        .set({ role: 'admin', updatedAt: new Date() })
        .where(eq(users.id, userRow.id))
        .returning();
      userRow = updated[0];
    }

    if (!userRow || userRow.role !== 'admin') {
      res.status(403).json({
        error: 'Akses ditolak: Hak akses administrator diperlukan untuk dasbor ini.',
      });
      return;
    }

    req.appUser = userRow;
    next();
  } catch (error) {
    console.error('Admin verification failed:', error);
    res.status(500).json({ error: 'Tidak dapat memverifikasi izin administrator.' });
  }
};
