import { db } from '@/lib/db';
import { NextRequest, NextResponse } from 'next/server';
import { getAuthenticatedUser } from '@/lib/auth';

export async function GET(request: NextRequest) {
  try {
    const user = await getAuthenticatedUser(request);
    if (!user) {
      return NextResponse.json({ error: 'No autorizado' }, { status: 401 });
    }

    const searchParams = request.nextUrl.searchParams;
    const team = searchParams.get('team');
    const section = searchParams.get('section');
    const type = searchParams.get('type');
    const owned = searchParams.get('owned');
    const confederation = searchParams.get('confederation');
    const search = searchParams.get('search');
    const page = parseInt(searchParams.get('page') || '1');
    const limit = parseInt(searchParams.get('limit') || '1000');

    const where: Record<string, unknown> = {};

    if (team) where.teamCode = team;
    if (section) where.section = section;
    if (type) where.type = type;
    if (search) {
      where.OR = [
        { player: { contains: search } },
        { team: { contains: search } },
        { number: isNaN(Number(search)) ? undefined : Number(search) },
      ].filter(Boolean);
    }

    // Confederation mapping
    if (confederation) {
      const confTeams: Record<string, string[]> = {
        CONCACAF: ['CAN', 'MEX', 'USA', 'CRC', 'PAN', 'JAM'],
        AFC: ['AUS', 'JPN', 'KOR', 'IRN', 'KSA', 'IRQ', 'QAT', 'JOR', 'UZB'],
        CAF: ['MAR', 'EGY', 'NGA', 'SEN', 'CMR', 'ALG', 'TUN', 'GHA', 'CIV'],
        CONMEBOL: ['ARG', 'BRA', 'URU', 'COL', 'ECU', 'PAR'],
        OFC: ['NZL'],
        UEFA: ['FRA', 'ENG', 'ESP', 'GER', 'POR', 'NED', 'BEL', 'ITA', 'CRO', 'DEN', 'POL', 'SUI', 'AUT', 'SRB', 'ROU', 'SVN', 'TUR'],
      };
      const teamCodes = confTeams[confederation];
      if (teamCodes) {
        where.teamCode = { in: teamCodes };
      }
    }

    const stickers = await db.sticker.findMany({
      where,
      orderBy: { number: 'asc' },
      skip: (page - 1) * limit,
      take: limit,
    });

    // Fetch user stickers for this user
    const userStickers = await db.userSticker.findMany({
      where: { userId: user.id },
    });
    const userStickerMap = new Map(userStickers.map(us => [us.stickerId, us]));

    // Attach user sticker data to each sticker
    const stickersWithUserData = stickers.map(s => ({
      ...s,
      userSticker: userStickerMap.get(s.id) || null,
    }));

    // Filter by owned status
    let filtered = stickersWithUserData;
    if (owned === 'true') {
      filtered = stickersWithUserData.filter(s => s.userSticker?.owned && s.userSticker.quantity > 0);
    } else if (owned === 'false') {
      filtered = stickersWithUserData.filter(s => !s.userSticker?.owned || s.userSticker.quantity === 0);
    }

    const total = await db.sticker.count({ where });

    return NextResponse.json({
      stickers: filtered,
      total,
      page,
      limit,
    });
  } catch (error) {
    console.error('Error fetching stickers:', error);
    return NextResponse.json({ error: 'Failed to fetch stickers' }, { status: 500 });
  }
}
