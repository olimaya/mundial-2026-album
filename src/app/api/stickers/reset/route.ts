import { db } from '@/lib/db';
import { NextRequest, NextResponse } from 'next/server';
import { getAuthenticatedUser } from '@/lib/auth';

export async function POST(request: NextRequest) {
  try {
    const user = await getAuthenticatedUser(request);
    if (!user) {
      return NextResponse.json({ error: 'No autorizado' }, { status: 401 });
    }

    await db.userSticker.deleteMany({
      where: { userId: user.id },
    });

    return NextResponse.json({ success: true, message: 'Colección reiniciada correctamente' });
  } catch (error) {
    console.error('Error resetting collection:', error);
    return NextResponse.json({ error: 'Failed to reset collection' }, { status: 500 });
  }
}
