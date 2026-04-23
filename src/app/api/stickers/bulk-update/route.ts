import { db } from '@/lib/db';
import { NextRequest, NextResponse } from 'next/server';
import { getAuthenticatedUser } from '@/lib/auth';

export async function POST(request: NextRequest) {
  try {
    const user = await getAuthenticatedUser(request);
    if (!user) {
      return NextResponse.json({ error: 'No autorizado' }, { status: 401 });
    }

    const body = await request.json();
    const { updates } = body; // Array of { stickerId, action: 'toggle' | 'add_duplicate' }

    if (!updates || !Array.isArray(updates)) {
      return NextResponse.json({ error: 'Invalid updates array' }, { status: 400 });
    }

    const results = [];

    for (const update of updates) {
      const { stickerId, action } = update;

      const existing = await db.userSticker.findUnique({
        where: {
          userId_stickerId: { userId: user.id, stickerId },
        },
      });

      if (action === 'toggle') {
        // Toggle: if not owned → own it (qty 1). If owned → remove one (or set to 0 if qty was 1)
        if (!existing || !existing.owned || existing.quantity === 0) {
          // Not owned → mark as owned
          if (existing) {
            const updated = await db.userSticker.update({
              where: { id: existing.id },
              data: { owned: true, quantity: 1 },
            });
            results.push(updated);
          } else {
            const created = await db.userSticker.create({
              data: { userId: user.id, stickerId, owned: true, quantity: 1 },
            });
            results.push(created);
          }
        } else {
          // Owned → remove one copy
          const newQuantity = existing.quantity - 1;
          const updated = await db.userSticker.update({
            where: { id: existing.id },
            data: {
              owned: newQuantity > 0,
              quantity: Math.max(0, newQuantity),
            },
          });
          results.push(updated);
        }
      } else if (action === 'add_duplicate') {
        // Always add +1
        if (existing) {
          const updated = await db.userSticker.update({
            where: { id: existing.id },
            data: {
              owned: true,
              quantity: existing.quantity + 1,
            },
          });
          results.push(updated);
        } else {
          const created = await db.userSticker.create({
            data: { userId: user.id, stickerId, owned: true, quantity: 1 },
          });
          results.push(created);
        }
      }
    }

    return NextResponse.json({ success: true, results });
  } catch (error) {
    console.error('Error bulk updating stickers:', error);
    return NextResponse.json({ error: 'Failed to update stickers' }, { status: 500 });
  }
}
