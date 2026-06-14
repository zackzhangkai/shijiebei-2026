import type { MatchPeriod, MatchStatus } from '@/types';
import { formatBeijingDateHeader } from '@/lib/date/beijingDate';

const PERIOD_LABELS: Record<MatchPeriod, string> = {
  not_started: '',
  first_half: '上半场',
  halftime: '中场',
  second_half: '下半场',
  extra_time_first: '加时上半场',
  extra_time_halftime: '加时中场',
  extra_time_second: '加时下半场',
  penalties: '点球大战',
  full_time: '完场',
};

export function formatMatchTime(
  status: MatchStatus,
  period: MatchPeriod,
  minute?: number,
  stoppageTime?: number,
): string {
  if (status === 'scheduled' || status === 'postponed') return '未开赛';
  if (status === 'finished' || status === 'aet') return 'FT';
  if (status === 'penalties') return 'PEN';
  if (period === 'halftime') return 'HT';

  const label = PERIOD_LABELS[period] || '';
  if (minute != null) {
    const stoppage = stoppageTime ? `+${stoppageTime}` : '';
    return `${label} ${minute}'${stoppage}`.trim();
  }
  return label || 'LIVE';
}

export function formatKickoffTime(iso: string, locale = 'zh-CN'): string {
  return new Date(iso).toLocaleString(locale, {
    month: 'short',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });
}

/** 本地时间 + 北京时间双显示 */
export function formatKickoffDual(iso: string): { local: string; beijing: string; dateLabel: string; timeLocal: string; weekday: string } {
  const d = new Date(iso);
  return {
    local: d.toLocaleString('zh-CN', {
      month: 'long',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
      hour12: false,
    }),
    beijing: d.toLocaleString('zh-CN', {
      timeZone: 'Asia/Shanghai',
      hour: '2-digit',
      minute: '2-digit',
      hour12: false,
    }),
    dateLabel: d.toLocaleDateString('zh-CN', {
      year: 'numeric',
      month: 'long',
      day: 'numeric',
    }),
    weekday: d.toLocaleDateString('zh-CN', { weekday: 'long' }),
    timeLocal: d.toLocaleTimeString('zh-CN', { hour: '2-digit', minute: '2-digit', hour12: false }),
  };
}

/**
 * 格式化日期分组标题（年月日 + 星期）。
 * ✅ 修复：统一按北京时间显示，避免在 UTC 服务器或海外时区的客户端上
 * 显示错误的星期几。输入的 dateStr 应为北京时间日期（YYYY-MM-DD）。
 */
export function formatDateHeader(dateStr: string): string {
  return formatBeijingDateHeader(dateStr);
}

export function formatScoreDisplay(
  homeScore: number,
  awayScore: number,
  status: MatchStatus,
  homePenalty?: number,
  awayPenalty?: number,
): string {
  if (status === 'penalties' && homePenalty != null && awayPenalty != null) {
    return `${homeScore}-${awayScore} (${homePenalty}-${awayPenalty} PEN)`;
  }
  if (status === 'aet') return `${homeScore}-${awayScore} AET`;
  return `${homeScore} - ${awayScore}`;
}
