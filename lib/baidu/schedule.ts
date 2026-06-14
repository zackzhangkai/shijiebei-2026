import type { GroupId, MatchPeriod, MatchStatus, MatchSummary, TournamentStage } from '@/types';
import { getBeijingTodayStr } from '@/lib/date/beijingDate';
import { getTeamFlag, slugifyTeam } from './team-flags';

export interface BaiduMatch {
  matchId: string;
  date: string;
  startTime: string;
  stage: string;
  group: string;
  homeTeam: string;
  awayTeam: string;
  homeScore: string | null;
  awayScore: string | null;
  status: string;
  statusId: string;
  statusText: string;
  hasLive: boolean;
  detailUrl?: string;
}

const SCHEDULE_URL =
  'https://tiyu.baidu.com/al/match?match=%E4%B8%96%E7%95%8C%E6%9D%AF&tab=%E8%B5%9B%E7%A8%8B';

const HEADERS = {
  Accept: 'text/html,application/xhtml+xml,application/xml;q=0.9,*/*;q=0.8',
  'Accept-Language': 'zh-CN,zh;q=0.9',
  Referer: 'https://tiyu.baidu.com/',
};

export function extractScheduleJson(html: string) {
  const marker = '"data":[{"time":"';
  const idx = html.indexOf(marker);
  if (idx === -1) throw new Error('未找到赛程数据');

  let depth = 0;
  let end = -1;
  let inString = false;
  let escape = false;
  const start = idx + '"data":'.length;

  for (let i = start; i < html.length; i++) {
    const c = html[i];
    if (escape) { escape = false; continue; }
    if (c === '\\') { escape = true; continue; }
    if (c === '"') { inString = !inString; continue; }
    if (inString) continue;
    if (c === '[') depth++;
    else if (c === ']') {
      depth--;
      if (depth === 0) { end = i + 1; break; }
    }
  }

  if (end === -1) throw new Error('赛程 JSON 解析失败');

  const dataArr = JSON.parse(html.slice(start, end)) as Array<{ list: string | unknown[] }>;
  for (const block of dataArr) {
    if (typeof block.list === 'string') block.list = JSON.parse(block.list);
  }
  return dataArr;
}

function parseOriKey(oriKey: string) {
  const m = oriKey.match(/^(.+?)#(\d{4}-\d{2}-\d{2})#(.+?)vs(.+)$/);
  if (!m) return { homeTeam: '', awayTeam: '', date: '' };
  return { homeTeam: m[3], awayTeam: m[4], date: m[2] };
}

function normalizeMatch(raw: Record<string, unknown>): BaiduMatch {
  const oriKey = (raw.oriKey as string) || '';
  const parts = parseOriKey(oriKey);
  const stageMatch = ((raw.matchStage as string) || '').match(/小组赛([A-L])组第(\d)轮/);
  const startTime = (raw.startTime as string) || '';
  const dateFromStart = startTime.match(/^(\d{4}-\d{2}-\d{2})/)?.[1] ?? parts.date;

  const leftLogo = raw.leftLogo as { name?: string } | undefined;
  const rightLogo = raw.rightLogo as { name?: string } | undefined;
  const scoreInfo = raw.scoreInfo as { leftRegularScore?: string; rightRegularScore?: string } | undefined;

  const statusMap: Record<string, string> = { '0': '未开赛', '1': '进行中', '2': '已结束', '3': '已结束' };
  const statusId = String(raw.matchStatus ?? '');

  return {
    matchId: raw.matchId as string,
    date: dateFromStart,
    startTime,
    stage: (raw.matchStage as string) || '',
    group: stageMatch?.[1] ?? '',
    homeTeam: leftLogo?.name ?? parts.homeTeam,
    awayTeam: rightLogo?.name ?? parts.awayTeam,
    homeScore: scoreInfo?.leftRegularScore ?? null,
    awayScore: scoreInfo?.rightRegularScore ?? null,
    status: statusMap[statusId] || (raw.matchStatusText as string) || '',
    statusId,
    statusText: (raw.matchStatusText as string) || '',
    hasLive: !!(raw.hasLive || raw.hasLiveOrFlash),
    detailUrl: raw.link ? `https://tiyu.baidu.com${raw.link}` : undefined,
  };
}

export async function fetchBaiduSchedule(): Promise<BaiduMatch[]> {
  const res = await fetch(SCHEDULE_URL, { headers: HEADERS, cf: { cacheTtl: 20, cacheEverything: true } } as RequestInit);
  if (!res.ok) throw new Error(`Baidu schedule HTTP ${res.status}`);
  const html = await res.text();
  const blocks = extractScheduleJson(html);
  const all: BaiduMatch[] = [];
  for (const block of blocks) {
    if (Array.isArray(block.list)) {
      for (const item of block.list) {
        all.push(normalizeMatch(item as Record<string, unknown>));
      }
    }
  }
  return all;
}

function mapStatus(statusId: string, statusText: string): MatchStatus {
  if (statusId === '1' || statusText.includes('进行中')) return 'live';
  if (statusId === '0' || statusText.includes('未')) return 'scheduled';
  return 'finished';
}

function mapStage(stage: string): TournamentStage {
  if (stage.includes('32')) return 'round_of_32';
  if (stage.includes('16')) return 'round_of_16';
  if (stage.includes('半') && !stage.includes('决赛')) return 'semi_final';
  if (stage.includes('四分之一') || stage.includes('8强')) return 'quarter_final';
  if (stage.includes('三四')) return 'third_place';
  if (stage.includes('决赛')) return 'final';
  return 'group';
}

function mapPeriod(status: MatchStatus): MatchPeriod {
  if (status === 'live') return 'second_half';
  if (status === 'finished') return 'full_time';
  return 'not_started';
}

export function baiduToMatchSummary(m: BaiduMatch, liveMinute?: number): MatchSummary {
  const status = mapStatus(m.statusId, m.statusText);
  const homeScore = m.homeScore != null ? parseInt(m.homeScore, 10) : 0;
  const awayScore = m.awayScore != null ? parseInt(m.awayScore, 10) : 0;

  return {
    id: m.matchId,
    stage: mapStage(m.stage),
    groupId: (m.group || undefined) as GroupId | undefined,
    home: {
      team: {
        id: slugifyTeam(m.homeTeam),
        name: m.homeTeam,
        nameZh: m.homeTeam,
        code: m.homeTeam,
        flag: getTeamFlag(m.homeTeam),
        groupId: m.group as GroupId | undefined,
      },
      score: homeScore,
    },
    away: {
      team: {
        id: slugifyTeam(m.awayTeam),
        name: m.awayTeam,
        nameZh: m.awayTeam,
        code: m.awayTeam,
        flag: getTeamFlag(m.awayTeam),
        groupId: m.group as GroupId | undefined,
      },
      score: awayScore,
    },
    status,
    period: mapPeriod(status),
    minute: status === 'live' ? liveMinute : undefined,
    kickoffTime: m.startTime ? new Date(m.startTime.replace(' ', 'T') + '+08:00').toISOString() : `${m.date}T00:00:00Z`,
    venue: { id: 'tbd', name: 'See match detail', city: 'TBD', country: 'USA' },
  };
}

/**
 * 获取北京时间的"今天"日期字符串。
 * ✅ 修复：之前使用本地时间（服务器 UTC 环境下会偏差 8 小时），
 * 现在统一使用 Asia/Shanghai 时区计算。
 */
export function todayDateStr(d = new Date()): string {
  return getBeijingTodayStr(d);
}

export function filterToday(matches: BaiduMatch[], d = new Date()): BaiduMatch[] {
  const today = todayDateStr(d);
  return matches.filter((m) => m.date === today);
}

/** 未开赛（含未来日期）及进行中，按开球时间排序 */
export function filterUpcoming(matches: BaiduMatch[], d = new Date()): BaiduMatch[] {
  const today = todayDateStr(d);
  return matches
    .filter((m) => m.statusId === '1' || (m.statusId === '0' && m.date >= today))
    .sort((a, b) => a.date.localeCompare(b.date) || a.startTime.localeCompare(b.startTime));
}

/** 全部赛程：未开赛、进行中、已完赛，按日期与开球时间排序 */
export function filterAllSchedule(matches: BaiduMatch[]): BaiduMatch[] {
  return [...matches].sort(
    (a, b) => a.date.localeCompare(b.date) || a.startTime.localeCompare(b.startTime),
  );
}

export function getScheduleDates(matches: BaiduMatch[]): string[] {
  return [...new Set(matches.map((m) => m.date))].sort();
}
