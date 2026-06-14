import type { MatchSummary } from '@/types';
import { getBeijingDateStr, getBeijingTodayStr } from '@/lib/date/beijingDate';

export type MatchTimeCategory = 'finished' | 'today' | 'future' | 'live';
export type DateTimeCategory = 'finished' | 'today' | 'future';

const FINISHED_STATUSES = new Set(['finished', 'aet', 'penalties']);

export function getDateCategory(dateStr: string, d = new Date()): DateTimeCategory {
  // ✅ 修复：使用北京时间的"今天"作为比较基准
  const today = getBeijingTodayStr(d);
  if (dateStr < today) return 'finished';
  if (dateStr === today) return 'today';
  return 'future';
}

export function getMatchTimeCategory(match: MatchSummary, d = new Date()): MatchTimeCategory {
  if (match.status === 'live' || match.status === 'halftime') return 'live';
  if (FINISHED_STATUSES.has(match.status)) return 'finished';

  // ✅ 修复：用北京时间的日期判断比赛属于"今天"还是"未来"
  // 之前用 kickoffTime.slice(0, 10) 取的是 UTC 日期，会导致跨午夜比赛分类错误
  const matchDate = getBeijingDateStr(match.kickoffTime);
  const today = getBeijingTodayStr(d);
  if (matchDate > today) return 'future';
  if (matchDate === today) return 'today';
  return 'finished';
}

export const MATCH_CATEGORY_STYLES: Record<
  MatchTimeCategory,
  { row: string; badge: string; label: string }
> = {
  finished: {
    row: 'border-l-slate-400 bg-slate-500/10 hover:bg-slate-500/15',
    badge: 'border-slate-500/40 bg-slate-500/15 text-slate-300',
    label: '已完赛',
  },
  today: {
    row: 'border-l-wc-gold bg-wc-gold/10 hover:bg-wc-gold/15',
    badge: 'border-wc-gold/50 bg-wc-gold/15 text-wc-gold',
    label: '今日',
  },
  future: {
    row: 'border-l-sky-400 bg-sky-500/10 hover:bg-sky-500/15',
    badge: 'border-sky-400/40 bg-sky-500/15 text-sky-300',
    label: '未来',
  },
  live: {
    row: 'border-l-wc-red bg-wc-red/12 hover:bg-wc-red/18',
    badge: 'border-wc-red/50 bg-wc-red/20 text-wc-red',
    label: '进行中',
  },
};

export const DATE_CATEGORY_STYLES: Record<
  DateTimeCategory,
  { header: string; chip: string; chipActive: string; container: string }
> = {
  finished: {
    header: 'text-slate-400',
    chip: 'border-slate-500/40 text-slate-400 hover:bg-slate-500/10',
    chipActive: 'bg-slate-500/25 text-slate-200 border-slate-400',
    container: 'border-slate-500/30',
  },
  today: {
    header: 'text-wc-gold',
    chip: 'border-wc-gold/40 text-wc-gold/80 hover:bg-wc-gold/10',
    chipActive: 'bg-wc-gold/25 text-wc-gold border-wc-gold',
    container: 'border-wc-gold/40 ring-1 ring-wc-gold/20',
  },
  future: {
    header: 'text-sky-300',
    chip: 'border-sky-400/40 text-sky-300/80 hover:bg-sky-500/10',
    chipActive: 'bg-sky-500/25 text-sky-200 border-sky-400',
    container: 'border-sky-400/30',
  },
};
