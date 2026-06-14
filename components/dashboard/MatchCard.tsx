'use client';

import Link from 'next/link';
import { motion } from 'framer-motion';
import type { MatchSummary } from '@/types';
import { STAGE_LABELS } from '@/types';
import { formatKickoffTime, formatMatchTime } from '@/lib/match/formatMatchTime';
import { MapPin, Clock } from 'lucide-react';

interface MatchCardProps {
  match: MatchSummary;
}

function LiveBadge() {
  return (
    <span className="live-badge inline-flex items-center gap-1 rounded-full bg-wc-red px-2 py-0.5 text-[10px] font-bold uppercase tracking-widest text-white">
      <span className="h-1.5 w-1.5 rounded-full bg-white" />
      Live
    </span>
  );
}

function StatusBadge({ match }: { match: MatchSummary }) {
  if (match.status === 'live' || match.status === 'halftime') return <LiveBadge />;
  if (match.status === 'scheduled') {
    return (
      <span className="inline-flex items-center gap-1 text-xs text-emerald-300/50">
        <Clock className="h-3 w-3" />
        未开赛
      </span>
    );
  }
  const label = match.status === 'aet' ? 'AET' : match.status === 'penalties' ? 'PEN' : '完场';
  return <span className="text-xs font-medium text-emerald-400/60">{label}</span>;
}

export function MatchCard({ match }: MatchCardProps) {
  const isLive = match.status === 'live' || match.status === 'halftime';
  const stageLabel = match.groupId
    ? `Group ${match.groupId}`
    : STAGE_LABELS[match.stage];

  return (
    <motion.div
      whileHover={{ y: -2 }}
      className={`min-w-[280px] flex-shrink-0 rounded-2xl border p-4 transition-colors ${
        isLive
          ? 'border-wc-red/40 bg-gradient-to-br from-wc-red/10 to-wc-surface'
          : 'border-wc-border bg-wc-surface hover:border-wc-green/40'
      }`}
    >
      <div className="mb-3 flex items-center justify-between">
        <span className="text-xs font-medium text-wc-gold">{stageLabel}</span>
        <StatusBadge match={match} />
      </div>

      <Link href={`/match/?id=${encodeURIComponent(match.id)}`} className="block space-y-3">
        <TeamRow
          flag={match.home.team.flag}
          name={match.home.team.nameZh ?? match.home.team.name}
          score={match.status !== 'scheduled' ? match.home.score : undefined}
          penalty={match.home.penaltyScore}
          highlight={isLive && (match.lastGoal?.teamId === match.home.team.id)}
        />
        <TeamRow
          flag={match.away.team.flag}
          name={match.away.team.nameZh ?? match.away.team.name}
          score={match.status !== 'scheduled' ? match.away.score : undefined}
          penalty={match.away.penaltyScore}
          highlight={isLive && (match.lastGoal?.teamId === match.away.team.id)}
        />
      </Link>

      <div className="mt-3 border-t border-wc-border pt-3">
        {isLive ? (
          <p className="text-sm font-semibold text-wc-red">
            {formatMatchTime(match.status, match.period, match.minute, match.stoppageTime)}
            {match.lastGoal && (
              <span className="ml-2 text-xs font-normal text-emerald-300/70">
                ⚽ {match.lastGoal.scorerName} {match.lastGoal.minute}&apos;
              </span>
            )}
          </p>
        ) : match.status === 'scheduled' ? (
          <p className="flex items-center gap-1 text-sm text-emerald-300/70">
            <Clock className="h-3.5 w-3.5" />
            {formatKickoffTime(match.kickoffTime)}
          </p>
        ) : (
          <p className="text-sm text-emerald-300/70">最终比分</p>
        )}
        <p className="mt-1 flex items-center gap-1 text-xs text-emerald-400/40">
          <MapPin className="h-3 w-3" />
          {match.venue.name}, {match.venue.city}
        </p>
      </div>
    </motion.div>
  );
}

function TeamRow({
  flag,
  name,
  score,
  penalty,
  highlight,
}: {
  flag: string;
  name: string;
  score?: number;
  penalty?: number;
  highlight?: boolean;
}) {
  return (
    <div className={`flex items-center justify-between ${highlight ? 'text-wc-gold' : ''}`}>
      <div className="flex items-center gap-2">
        <span className="text-xl">{flag}</span>
        <span className="font-medium">{name}</span>
      </div>
      {score != null && (
        <span className="font-[family-name:var(--font-display)] text-2xl font-bold tabular-nums">
          {score}
          {penalty != null && (
            <span className="ml-1 text-sm text-emerald-400/50">({penalty})</span>
          )}
        </span>
      )}
    </div>
  );
}
