import type { MatchEvent, MatchStats } from '@/types';
import type { MatchLineup, Player, TeamLineup } from '@/types/player';
import { parsePositionLabel } from '@/types/player';

const DETAIL_URL = 'https://tiyu.baidu.com/al/live/detail';

const HEADERS = {
  Accept: 'text/html,application/xhtml+xml,application/xml;q=0.9,*/*;q=0.8',
  'Accept-Language': 'zh-CN,zh;q=0.9',
  Referer: 'https://tiyu.baidu.com/',
};

function findMatchingBrace(str: string, start: number): number {
  let depth = 0;
  let inString = false;
  let escape = false;
  for (let i = start; i < str.length; i++) {
    const c = str[i];
    if (escape) { escape = false; continue; }
    if (c === '\\') { escape = true; continue; }
    if (c === '"') { inString = !inString; continue; }
    if (inString) continue;
    if (c === '{') depth++;
    else if (c === '}') {
      depth--;
      if (depth === 0) return i + 1;
    }
  }
  return -1;
}

function extractDetailJson(html: string) {
  const matches = [...html.matchAll(/"data":\{/g)];
  if (matches.length < 2) throw new Error('未找到比赛详情');
  const headerStart = matches[0].index! + '"data":'.length;
  const tabStart = matches[1].index! + '"data":'.length;
  const headerEnd = findMatchingBrace(html, headerStart);
  const tabEnd = findMatchingBrace(html, tabStart);
  const headerObj = JSON.parse(html.slice(headerStart, headerEnd));
  return {
    header: headerObj.header || headerObj.headLive || headerObj,
    tabData: JSON.parse(html.slice(tabStart, tabEnd)),
  };
}

const ICON_TO_EVENT: Record<string, MatchEvent['type']> = {
  进球: 'goal',
  黄牌: 'yellow_card',
  红牌: 'red_card',
  换人: 'substitution',
  VAR: 'var',
};

export interface BaiduMatchDetail {
  minute?: number;
  venue?: { name: string; city: string; capacity?: string };
  events: MatchEvent[];
  stats: MatchStats;
  lineup?: MatchLineup;
}

export async function fetchBaiduMatchDetail(matchId: string): Promise<BaiduMatchDetail> {
  const url = `${DETAIL_URL}?matchId=${encodeURIComponent(matchId)}&tab=${encodeURIComponent('赛况')}`;
  const res = await fetch(url, { headers: HEADERS, cf: { cacheTtl: 15 } } as RequestInit);
  if (!res.ok) throw new Error(`Baidu match HTTP ${res.status}`);
  const html = await res.text();
  const { header, tabData } = extractDetailJson(html);

  const liveData = tabData['赛况'] || tabData;
  const graphic = liveData?.graphic_incidents;
  const venueRaw = graphic?.venue || liveData?.venue || liveData?.matchInfo?.venue;
  const narrative = graphic?.graphic || liveData?.narrative || liveData?.list || [];

  // 估算当前分钟：从 narrative 最新事件
  let minute: number | undefined;
  const events: MatchEvent[] = [];

  if (Array.isArray(narrative)) {
    for (const [i, item] of narrative.entries()) {
      const timeStr = (item.time as string) || '';
      const minMatch = timeStr.match(/(\d+)/);
      const min = minMatch ? parseInt(minMatch[1], 10) : 0;
      if (i === 0) minute = min;

      const iconType = (item.iconType as string) || (item.icon_type as string) || '';
      const type = ICON_TO_EVENT[iconType] ?? (iconType.includes('进球') ? 'goal' : undefined);
      if (!type && !iconType) continue;

      const text = (item.text as string) || (item.word as string) || '';
      events.push({
        id: `ev-${i}`,
        type: type ?? 'kick_off',
        minute: min,
        teamId: (item.teamName as string) || undefined,
        playerName: extractPlayer(text),
        description: text,
      });
    }
  }

  events.reverse();

  // 统计 tab
  let stats: MatchStats = defaultStats();
  try {
    const statsUrl = `${DETAIL_URL}?matchId=${encodeURIComponent(matchId)}&tab=${encodeURIComponent('统计')}`;
    const statsRes = await fetch(statsUrl, { headers: HEADERS, cf: { cacheTtl: 15 } } as RequestInit);
    if (statsRes.ok) {
      const statsHtml = await statsRes.text();
      const { tabData: statsTab } = extractDetailJson(statsHtml);
      const statData = statsTab['统计'] || statsTab;
      stats = parseStats(statData) ?? stats;
    }
  } catch { /* optional */ }

  // 阵容 tab
  let lineup: MatchLineup | undefined;
  try {
    lineup = await fetchBaiduLineup(matchId);
  } catch { /* optional */ }

  const statusText = (header.matchStatusText as string) || '';
  if (statusText.includes('进行中') && header.time) {
    const tm = String(header.time).match(/(\d+)/);
    if (tm) minute = parseInt(tm[1], 10);
  }

  return {
    minute,
    venue: venueRaw
      ? { name: venueRaw.name || venueRaw.stadium || '', city: venueRaw.city || '', capacity: venueRaw.capacity }
      : undefined,
    events,
    stats,
    lineup,
  };
}

async function fetchBaiduLineup(matchId: string): Promise<MatchLineup | undefined> {
  const url = `${DETAIL_URL}?matchId=${encodeURIComponent(matchId)}&tab=${encodeURIComponent('阵容')}`;
  const res = await fetch(url, { headers: HEADERS, cf: { cacheTtl: 60 } } as RequestInit);
  if (!res.ok) return undefined;
  const html = await res.text();
  const { tabData } = extractDetailJson(html);
  const data = (tabData['阵容'] || tabData) as Record<string, unknown>;
  if (!data?.home && !data?.away) return undefined;

  return {
    confirmed: !!data.confirmed,
    referee: data.referee as string | undefined,
    court: data.court as string | undefined,
    home: parseTeamLineup(data.home as Record<string, unknown>),
    away: parseTeamLineup(data.away as Record<string, unknown>),
  };
}

function parseTeamLineup(raw: Record<string, unknown>): TeamLineup {
  const parsePlayer = (p: Record<string, unknown>): Player => {
    const posRaw = (p.position as string) || '';
    const { position, label } = parsePositionLabel(posRaw);
    const nation = (p.nation as { name?: string })?.name;
    const incidents = Array.isArray(p.incidents)
      ? (p.incidents as Array<{ type?: string }>).map((i) => i.type ?? '').filter(Boolean)
      : [];
    return {
      id: (p.playerId as string) || (p.name as string),
      name: (p.name as string) || '',
      number: String(p.number ?? ''),
      position,
      positionLabel: label,
      nation,
      coordinate: p.coordinate as { x: number; y: number } | undefined,
      incidents,
    };
  };

  const starters = ((raw.starter as unknown[]) || []).map((p) => parsePlayer(p as Record<string, unknown>));
  const substitutes = ((raw.substitute as unknown[]) || []).map((p) => parsePlayer(p as Record<string, unknown>));

  return {
    teamName: (raw.name as string) || '',
    formation: (raw.formation as string) || '—',
    starters,
    substitutes,
  };
}

function extractPlayer(text: string): string | undefined {
  const m = text.match(/[！!](.+?)[(\(]/);
  return m?.[1]?.trim();
}

function defaultStats(): MatchStats {
  return {
    possession: { home: 50, away: 50 },
    shots: { home: 0, away: 0 },
    shotsOnTarget: { home: 0, away: 0 },
    corners: { home: 0, away: 0 },
    fouls: { home: 0, away: 0 },
    offsides: { home: 0, away: 0 },
    yellowCards: { home: 0, away: 0 },
    redCards: { home: 0, away: 0 },
  };
}

function parseStats(data: Record<string, unknown>): MatchStats | null {
  const list = (data?.list || data?.techStat || data) as unknown;
  if (!Array.isArray(list)) return null;

  const stats = defaultStats();
  for (const item of list) {
    const name = (item as { name?: string }).name ?? (item as { text?: string }).text ?? '';
    const home = parseNum((item as { left?: string }).left ?? (item as { home?: string }).home);
    const away = parseNum((item as { right?: string }).right ?? (item as { away?: string }).away);
    if (name.includes('控球')) stats.possession = { home, away };
    else if (name.includes('射门') && !name.includes('射正')) stats.shots = { home, away };
    else if (name.includes('射正')) stats.shotsOnTarget = { home, away };
    else if (name.includes('角球')) stats.corners = { home, away };
    else if (name.includes('犯规')) stats.fouls = { home, away };
    else if (name.includes('越位')) stats.offsides = { home, away };
    else if (name.includes('黄牌')) stats.yellowCards = { home, away };
    else if (name.includes('红牌')) stats.redCards = { home, away };
  }
  return stats;
}

function parseNum(v: unknown): number {
  if (v == null) return 0;
  const n = parseInt(String(v).replace(/[^\d]/g, ''), 10);
  return isNaN(n) ? 0 : n;
}
