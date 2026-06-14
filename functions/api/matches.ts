import {
  fetchBaiduSchedule,
  filterToday,
  filterUpcoming,
  filterAllSchedule,
  getScheduleDates,
  baiduToMatchSummary,
  todayDateStr,
} from '../../lib/baidu/schedule';
import { fetchBaiduMatchDetail } from '../../lib/baidu/match-detail';

const CORS = {
  'Access-Control-Allow-Origin': '*',
  'Content-Type': 'application/json',
  'Cache-Control': 'public, max-age=15, stale-while-revalidate=30',
};

interface PagesContext {
  request: Request;
}

/** GET /api/matches?scope=today|upcoming|all&date=YYYY-MM-DD */
export async function onRequestGet(context: PagesContext) {
  try {
    const url = new URL(context.request.url);
    const scope = url.searchParams.get('scope') ?? 'today';
    const date = url.searchParams.get('date');

    const raw = await fetchBaiduSchedule();
    let filtered =
      scope === 'all' ? filterAllSchedule(raw) :
      scope === 'upcoming' ? filterUpcoming(raw) :
      filterToday(raw);

    if (date) {
      filtered = raw.filter((m) => m.date === date);
      if (scope === 'upcoming') {
        filtered = filtered.filter((m) => m.statusId === '0' || m.statusId === '1');
      }
    }

    // 为进行中的比赛拉取分钟数
    const liveMatches = filtered.filter((m) => m.statusId === '1');
    const minuteMap = new Map<string, number>();
    await Promise.all(
      liveMatches.slice(0, 5).map(async (m) => {
        try {
          const detail = await fetchBaiduMatchDetail(m.matchId);
          if (detail.minute != null) minuteMap.set(m.matchId, detail.minute);
        } catch { /* skip */ }
      }),
    );

    const matches = filtered.map((m) =>
      baiduToMatchSummary(m, minuteMap.get(m.matchId)),
    );

    return Response.json(
      {
        matches,
        dates: getScheduleDates(scope === 'upcoming' ? filterUpcoming(raw) : filterAllSchedule(raw)),
        updatedAt: new Date().toISOString(),
        date: date ?? todayDateStr(),
        scope,
        source: 'baidu-sports',
      },
      { headers: CORS },
    );
  } catch (err) {
    return Response.json(
      { error: err instanceof Error ? err.message : 'fetch failed', matches: [] },
      { status: 502, headers: CORS },
    );
  }
}
