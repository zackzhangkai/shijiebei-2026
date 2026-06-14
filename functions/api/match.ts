import {
  fetchBaiduSchedule,
  baiduToMatchSummary,
} from '../../lib/baidu/schedule';
import { fetchBaiduMatchDetail } from '../../lib/baidu/match-detail';
import type { MatchDetail } from '../../types';

const CORS = {
  'Access-Control-Allow-Origin': '*',
  'Content-Type': 'application/json',
  'Cache-Control': 'public, max-age=15, stale-while-revalidate=30',
};

interface PagesContext {
  request: Request;
}

/** GET /api/match?matchId=xxx */
export async function onRequestGet(context: PagesContext) {
  const url = new URL(context.request.url);
  const matchId = url.searchParams.get('matchId');

  if (!matchId) {
    return Response.json({ error: 'matchId required' }, { status: 400, headers: CORS });
  }

  try {
    const all = await fetchBaiduSchedule();
    const raw = all.find((m) => m.matchId === matchId);
    if (!raw) {
      return Response.json({ error: 'match not found' }, { status: 404, headers: CORS });
    }

    const detail = await fetchBaiduMatchDetail(matchId);
    const summary = baiduToMatchSummary(raw, detail.minute);

    if (detail.venue?.name) {
      summary.venue = {
        id: 'venue',
        name: detail.venue.name,
        city: detail.venue.city || 'TBD',
        country: 'USA',
        capacity: detail.venue.capacity ? parseInt(detail.venue.capacity, 10) : undefined,
      };
    }

    const lastGoal = [...detail.events].reverse().find((e) => e.type === 'goal');
    if (lastGoal) {
      summary.lastGoal = {
        scorerName: lastGoal.playerName ?? '',
        minute: lastGoal.minute,
        teamId: lastGoal.teamId ?? '',
      };
    }

    const result: MatchDetail = {
      ...summary,
      events: detail.events,
      stats: detail.stats,
      lineup: detail.lineup,
      officials: detail.lineup?.referee
        ? { referee: detail.lineup.referee }
        : undefined,
    };

    return Response.json(result, { headers: CORS });
  } catch (err) {
    return Response.json(
      { error: err instanceof Error ? err.message : 'fetch failed' },
      { status: 502, headers: CORS },
    );
  }
}
