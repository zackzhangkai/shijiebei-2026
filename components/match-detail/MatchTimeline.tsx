'use client';

import type { MatchEvent, MatchStats } from '@/types';
import { motion } from 'framer-motion';

const EVENT_ICONS: Record<string, string> = {
  goal: '⚽',
  own_goal: '⚽',
  penalty_goal: '⚽',
  penalty_missed: '❌',
  yellow_card: '🟨',
  second_yellow: '🟨',
  red_card: '🟥',
  substitution: '🔄',
  var: '🖥',
  kick_off: '▶',
  half_time: '⏸',
  full_time: '⏹',
  extra_time_start: '⏱',
  penalty_shootout_start: '🎯',
};

export function MatchTimeline({ events }: { events: MatchEvent[] }) {
  const maxMinute = Math.max(90, ...events.map((e) => e.minute));

  return (
    <div className="rounded-2xl border border-wc-border bg-wc-surface p-6">
      <h3 className="mb-6 font-[family-name:var(--font-display)] text-lg font-bold">比赛进程</h3>

      {/* Pitch timeline */}
      <div className="relative mb-8 h-16 rounded-xl bg-gradient-to-r from-wc-green/30 via-wc-green/20 to-wc-green/30">
        <div className="absolute inset-y-0 left-1/2 w-px bg-white/10" />
        {[0, 45, 90].map((min) => (
          <div
            key={min}
            className="absolute top-0 flex h-full flex-col justify-between"
            style={{ left: `${(min / maxMinute) * 100}%` }}
          >
            <span className="-translate-x-1/2 text-[10px] text-emerald-400/40">{min}&apos;</span>
          </div>
        ))}
        {events.filter((e) => !['half_time', 'full_time', 'kick_off'].includes(e.type)).map((ev) => (
          <motion.div
            key={ev.id}
            initial={{ scale: 0 }}
            animate={{ scale: 1 }}
            className="absolute top-1/2 -translate-x-1/2 -translate-y-1/2"
            style={{ left: `${Math.min((ev.minute / maxMinute) * 100, 98)}%` }}
            title={`${ev.minute}' ${ev.playerName ?? ''} ${ev.description ?? ''}`}
          >
            <span className="cursor-default text-lg drop-shadow-lg">
              {EVENT_ICONS[ev.type] ?? '•'}
            </span>
          </motion.div>
        ))}
      </div>

      {/* Event list */}
      <div className="space-y-2 max-h-64 overflow-y-auto">
        {[...events].reverse().map((ev) => (
          <div key={ev.id} className="flex items-center gap-3 rounded-lg bg-wc-bg/50 px-3 py-2 text-sm">
            <span className="w-10 text-right tabular-nums text-emerald-400/50">
              {ev.minute}&apos;{ev.stoppageTime ? `+${ev.stoppageTime}` : ''}
            </span>
            <span>{EVENT_ICONS[ev.type] ?? '•'}</span>
            <span className="flex-1">
              {ev.playerName && <strong>{ev.playerName}</strong>}
              {ev.playerOutName && <span className="text-emerald-400/50"> ↔ {ev.playerOutName}</span>}
              {ev.assistName && <span className="text-emerald-400/50"> (助攻: {ev.assistName})</span>}
              {ev.varReason && <span className="text-orange-400/70"> — {ev.varReason}</span>}
            </span>
          </div>
        ))}
      </div>
    </div>
  );
}

export function MatchStatsBars({
  stats,
  homeName,
  awayName,
}: {
  stats: MatchStats;
  homeName: string;
  awayName: string;
}) {
  const rows: { label: string; home: number; away: number; isPct?: boolean }[] = [
    { label: '控球率', home: stats.possession.home, away: stats.possession.away, isPct: true },
    { label: '射门', home: stats.shots.home, away: stats.shots.away },
    { label: '射正', home: stats.shotsOnTarget.home, away: stats.shotsOnTarget.away },
    { label: '犯规', home: stats.fouls.home, away: stats.fouls.away },
    { label: '黄牌', home: stats.yellowCards.home, away: stats.yellowCards.away },
  ];

  return (
    <div className="rounded-2xl border border-wc-border bg-wc-surface p-6">
      <h3 className="mb-6 font-[family-name:var(--font-display)] text-lg font-bold">技术统计</h3>
      <div className="space-y-4">
        {rows.map(({ label, home, away, isPct }) => {
          const total = home + away || 1;
          const homePct = isPct ? home : (home / total) * 100;
          const awayPct = isPct ? away : (away / total) * 100;
          return (
            <div key={label}>
              <div className="mb-1 flex justify-between text-xs tabular-nums">
                <span>{home}{isPct ? '%' : ''}</span>
                <span className="text-emerald-400/50">{label}</span>
                <span>{away}{isPct ? '%' : ''}</span>
              </div>
              <div className="flex h-2 gap-1 overflow-hidden rounded-full">
                <div className="flex flex-1 justify-end">
                  <div className="h-full rounded-l-full bg-wc-green" style={{ width: `${homePct}%` }} />
                </div>
                <div className="flex flex-1">
                  <div className="h-full rounded-r-full bg-wc-red/70" style={{ width: `${awayPct}%` }} />
                </div>
              </div>
            </div>
          );
        })}
      </div>
      <div className="mt-4 flex justify-between text-xs text-emerald-400/40">
        <span>{homeName}</span>
        <span>{awayName}</span>
      </div>
    </div>
  );
}
