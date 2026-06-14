'use client';

import { useState } from 'react';
import Link from 'next/link';
import { Calendar, ChevronRight, Clock, RefreshCw } from 'lucide-react';
import type { MatchSummary } from '@/types';
import { formatDateHeader, formatKickoffDual } from '@/lib/match/formatMatchTime';
import { formatBeijingShortDate } from '@/lib/date/beijingDate';
import {
  DATE_CATEGORY_STYLES,
  getDateCategory,
  getMatchTimeCategory,
  MATCH_CATEGORY_STYLES,
  type DateTimeCategory,
} from '@/lib/match/matchTimeCategory';
import { useGroupedSchedule } from '@/hooks/useSchedule';

export function ScheduleView() {
  const [dateFilter, setDateFilter] = useState<string | null>(null);
  const { grouped, dates, loading, error, updatedAt, refresh } = useGroupedSchedule('all', dateFilter);

  return (
    <div>
      <div className="mb-8 flex flex-wrap items-start justify-between gap-4">
        <div>
          <h1 className="font-[family-name:var(--font-display)] text-3xl font-bold">赛程时间表</h1>
          <p className="mt-2 text-emerald-300/60">
            全部赛程（含历史已完赛）· 本地时间 / 北京时间对照
          </p>
          {updatedAt && (
            <p className="mt-1 text-xs text-emerald-400/40">
              更新于 {new Date(updatedAt).toLocaleTimeString('zh-CN')}
            </p>
          )}
        </div>
        <button
          type="button"
          onClick={() => refresh()}
          className="flex items-center gap-1 rounded-lg border border-wc-border px-3 py-1.5 text-xs text-emerald-300/70 hover:bg-wc-surface"
        >
          <RefreshCw className={`h-3.5 w-3.5 ${loading ? 'animate-spin' : ''}`} />
          刷新
        </button>
      </div>

      {/* 图例 */}
      <div className="mb-4 flex flex-wrap gap-2 text-xs">
        {(['finished', 'today', 'future', 'live'] as const).map((key) => (
          <span
            key={key}
            className={`rounded-full border px-3 py-1 ${MATCH_CATEGORY_STYLES[key].badge}`}
          >
            {MATCH_CATEGORY_STYLES[key].label}
          </span>
        ))}
      </div>

      {/* 日期筛选 */}
      <div className="mb-6 flex flex-wrap gap-2">
        <DateChip active={!dateFilter} onClick={() => setDateFilter(null)} label="全部" />
        {dates.slice(0, 14).map((d) => (
          <DateChip
            key={d}
            active={dateFilter === d}
            onClick={() => setDateFilter(d === dateFilter ? null : d)}
            label={formatShortDate(d)}
            category={getDateCategory(d)}
          />
        ))}
      </div>

      {error && <p className="mb-4 text-sm text-orange-400">⚠ {error}</p>}

      {loading && grouped.size === 0 ? (
        <p className="text-center text-emerald-400/50">加载赛程...</p>
      ) : grouped.size === 0 ? (
        <p className="text-center text-emerald-400/50">暂无赛程</p>
      ) : (
        <div className="space-y-8">
          {[...grouped.entries()].map(([date, matches]) => {
            const dateCategory = getDateCategory(date);
            const dateStyles = DATE_CATEGORY_STYLES[dateCategory];
            return (
              <section key={date}>
                <h2
                  className={`mb-4 flex items-center gap-2 font-[family-name:var(--font-display)] text-lg font-bold ${dateStyles.header}`}
                >
                  <Calendar className="h-5 w-5" />
                  {formatDateHeader(date)}
                  {dateCategory === 'today' && (
                    <span className="rounded-full border border-wc-gold/50 bg-wc-gold/15 px-2 py-0.5 text-xs font-medium text-wc-gold">
                      今日
                    </span>
                  )}
                  <span className="text-sm font-normal text-emerald-400/50">({matches.length} 场)</span>
                </h2>
                <div className={`overflow-hidden rounded-2xl border ${dateStyles.container}`}>
                  {matches.map((m, i) => (
                    <ScheduleRow key={m.id} match={m} isLast={i === matches.length - 1} />
                  ))}
                </div>
              </section>
            );
          })}
        </div>
      )}
    </div>
  );
}

function DateChip({
  label,
  active,
  onClick,
  category,
}: {
  label: string;
  active: boolean;
  onClick: () => void;
  category?: DateTimeCategory;
}) {
  const styles = category ? DATE_CATEGORY_STYLES[category] : null;
  return (
    <button
      type="button"
      onClick={onClick}
      className={`rounded-full border px-3 py-1 text-xs transition-colors ${
        active
          ? category && styles
            ? styles.chipActive
            : 'border-wc-green bg-wc-green text-white'
          : category && styles
            ? styles.chip
            : 'border-wc-border text-emerald-300/60 hover:bg-wc-surface'
      }`}
    >
      {label}
    </button>
  );
}

/**
 * 格式化简短日期标签（月/日 + 周几），用于日期筛选芯片。
 * ✅ 修复：统一按北京时间显示，避免跨时区显示错误的星期。
 */
function formatShortDate(dateStr: string): string {
  return formatBeijingShortDate(dateStr);
}

function ScheduleRow({ match, isLast }: { match: MatchSummary; isLast: boolean }) {
  const time = formatKickoffDual(match.kickoffTime);
  const category = getMatchTimeCategory(match);
  const styles = MATCH_CATEGORY_STYLES[category];
  const isLive = category === 'live';
  const stageLabel = match.groupId ? `Group ${match.groupId}` : match.stage;

  return (
    <Link
      href={`/match/?id=${encodeURIComponent(match.id)}`}
      className={`flex items-center gap-4 border-l-4 px-4 py-4 transition-colors ${styles.row} ${
        !isLast ? 'border-b border-wc-border/30' : ''
      }`}
    >
      {/* 时间列 */}
      <div className="w-24 flex-shrink-0 text-center">
        <p className="font-[family-name:var(--font-display)] text-2xl font-bold tabular-nums text-white">
          {time.timeLocal}
        </p>
        <p className="text-[10px] text-emerald-400/40">北京 {time.beijing}</p>
      </div>

      {/* 对阵 */}
      <div className={`min-w-0 flex-1 ${category === 'finished' ? 'opacity-80' : ''}`}>
        <div className="flex items-center gap-2 text-base font-medium">
          <span>{match.home.team.flag}</span>
          <span className="truncate">{match.home.team.nameZh ?? match.home.team.name}</span>
          {match.status !== 'scheduled' && (
            <span
              className={`font-bold tabular-nums ${
                category === 'finished' ? 'text-slate-300' : 'text-wc-gold'
              }`}
            >
              {match.home.score}
            </span>
          )}
          <span className="text-emerald-400/30">vs</span>
          {match.status !== 'scheduled' && (
            <span
              className={`font-bold tabular-nums ${
                category === 'finished' ? 'text-slate-300' : 'text-wc-gold'
              }`}
            >
              {match.away.score}
            </span>
          )}
          <span className="truncate">{match.away.team.nameZh ?? match.away.team.name}</span>
          <span>{match.away.team.flag}</span>
        </div>
        <div className="mt-1 flex items-center gap-2 text-xs text-emerald-400/50">
          <span>{stageLabel}</span>
          {match.stage === 'group' && match.groupId && (
            <span>· 小组赛</span>
          )}
        </div>
      </div>

      {/* 状态 */}
      <div className="flex flex-shrink-0 items-center gap-2">
        {isLive ? (
          <span className="live-badge rounded-full bg-wc-red px-2 py-0.5 text-[10px] font-bold uppercase text-white">
            Live
          </span>
        ) : category === 'future' ? (
          <span className={`flex items-center gap-1 rounded-full border px-2 py-0.5 text-xs ${styles.badge}`}>
            <Clock className="h-3 w-3" />
            未开赛
          </span>
        ) : category === 'today' ? (
          <span className={`rounded-full border px-2 py-0.5 text-xs ${styles.badge}`}>
            今日待赛
          </span>
        ) : (
          <span className={`rounded-full border px-2 py-0.5 text-xs ${styles.badge}`}>
            已结束
          </span>
        )}
        <ChevronRight className="h-4 w-4 text-emerald-400/30" />
      </div>
    </Link>
  );
}
