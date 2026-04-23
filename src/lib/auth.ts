import { db } from '@/lib/db';
import { NextRequest } from 'next/server';

export async function getAuthenticatedUser(request: NextRequest) {
  const token = request.headers.get('Authorization')?.replace('Bearer ', '');
  if (!token) return null;

  const user = await db.user.findUnique({
    where: { token },
    select: { id: true, username: true, displayName: true },
  });

  return user;
}
