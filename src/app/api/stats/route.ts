import { db } from '@/lib/db';
import { NextRequest, NextResponse } from 'next/server';
import { getAuthenticatedUser } from '@/lib/auth';

const TOTAL_STICKERS = 980;

const confederationTeams: Record<string, string[]> = {
  CONCACAF: ['CAN', 'MEX', 'USA', 'CRC', 'PAN', 'JAM'],
  AFC: ['AUS', 'JPN', 'KOR', 'IRN', 'KSA', 'IRQ', 'QAT', 'JOR', 'UZB'],
  CAF: ['MAR', 'EGY', 'NGA', 'SEN', 'CMR', 'ALG', 'TUN', 'GHA', 'CIV'],
  CONMEBOL: ['ARG', 'BRA', 'URU', 'COL', 'ECU', 'PAR'],
  OFC: ['NZL'],
  UEFA: ['FRA', 'ENG', 'ESP', 'GER', 'POR', 'NED', 'BEL', 'ITA', 'CRO', 'DEN', 'POL', 'SUI', 'AUT', 'SRB', 'ROU', 'SVN', 'TUR'],
};

export async function GET(request: NextRequest) {
  try {
    const user = await getAuthenticatedUser(request);
    if (!user) {
      return NextResponse.json({ error: 'No autorizado' }, { status: 401 });
    }

    const allUserStickers = await db.userSticker.findMany({
      where: { userId: user.id },
      include: {
        sticker: {
          select: {
            number: true,
            team: true,
            teamCode: true,
            type: true,
            section: true,
          },
        },
      },
    });

    const ownedStickers = allUserStickers.filter(s => s.owned && s.quantity > 0);
    const ownedSet = new Set(ownedStickers.map(s => s.stickerId));

    // Total stats
    const uniqueOwned = ownedStickers.length;
    const totalCollected = ownedStickers.reduce((sum, s) => sum + s.quantity, 0);
    const totalMissing = TOTAL_STICKERS - uniqueOwned;
    const totalDuplicates = totalCollected - uniqueOwned;
    const progress = ((uniqueOwned / TOTAL_STICKERS) * 100).toFixed(1);

    // Team stats
    const allStickers = await db.sticker.findMany({
      select: { id: true, team: true, teamCode: true },
    });

    const teamMap = new Map<string, { total: number; owned: number }>();
    for (const sticker of allStickers) {
      const current = teamMap.get(sticker.teamCode) || { total: 0, owned: 0 };
      current.total++;
      if (ownedSet.has(sticker.id)) {
        current.owned++;
      }
      teamMap.set(sticker.teamCode, current);
    }

    const teamsCompleted: string[] = [];
    const teamStats = Array.from(teamMap.entries()).map(([code, stats]) => {
      const teamName = allStickers.find(s => s.teamCode === code)?.team || code;
      if (stats.owned === stats.total) teamsCompleted.push(code);
      return {
        code,
        name: teamName,
        total: stats.total,
        owned: stats.owned,
        missing: stats.total - stats.owned,
        percentage: ((stats.owned / stats.total) * 100).toFixed(1),
      };
    });

    // Confederation stats
    const confStats = Object.entries(confederationTeams).map(([conf, codes]) => {
      const confStickers = allStickers.filter(s => codes.includes(s.teamCode));
      const confOwned = confStickers.filter(s => ownedSet.has(s.id)).length;
      return {
        confederation: conf,
        total: confStickers.length,
        owned: confOwned,
        missing: confStickers.length - confOwned,
        percentage: ((confOwned / confStickers.length) * 100).toFixed(1),
      };
    });

    // Missing stickers
    const missingStickers = await db.sticker.findMany({
      where: {
        id: { notIn: Array.from(ownedSet) },
      },
      select: { number: true, team: true, teamCode: true, player: true, type: true },
      orderBy: { number: 'asc' },
    });

    // Duplicate stickers
    const duplicateStickers = ownedStickers
      .filter(s => s.quantity > 1)
      .map(s => ({
        stickerId: s.stickerId,
        number: s.sticker.number,
        team: s.sticker.team,
        teamCode: s.sticker.teamCode,
        player: s.sticker.player,
        type: s.sticker.type,
        quantity: s.quantity,
        extras: s.quantity - 1,
      }))
      .sort((a, b) => b.extras - a.extras);

    return NextResponse.json({
      total: TOTAL_STICKERS,
      uniqueOwned,
      totalCollected,
      totalMissing,
      totalDuplicates,
      progress: parseFloat(progress),
      teamsCompleted: teamsCompleted.length,
      teamStats,
      confStats,
      missingStickers,
      duplicateStickers,
    });
  } catch (error) {
    console.error('Error fetching stats:', error);
    return NextResponse.json({ error: 'Failed to fetch stats' }, { status: 500 });
  }
}
