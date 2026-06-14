'use client';

import { Suspense } from 'react';
import { useSearchParams } from 'next/navigation';
import Link from 'next/link';
import { ArrowLeft } from 'lucide-react';
import { useMatchDetail } from '@/hooks/useLiveMatches';
import { MatchTimeline, MatchStatsBars } from '@/components/match-detail/MatchTimeline';
import { MatchLineupView } from '@/components/match-detail/MatchLineup';
import { formatMatchTime } from '@/lib/match/formatMatchTime';
import { STAGE_LABELS } from '@/types';

function MatchDetailContent() {
  const params = useSearchParams();
  const matchId = params.get('id');
  const { match, loading, error } = useMatchDetail(matchId);

  if (!matchId) {
    return <p className="text-center text-emerald-400/50">缺少比赛 ID</p>;
  }

  if (loading && !match) {
    return <p className="text-center text-emerald-400/50">加载比赛数据...</p>;
  }

  if (error || !match) {
    return <p className="text-center text-orange-400">{error ?? '比赛未找到'}</p>;
  }

  const stageLabel = match.groupId ? `Group ${match.groupId}` : STAGE_LABELS[match.stage];
  const isLive = match.status === 'live' || match.status === 'halftime';

  return (
    <div>
      <Link href="/" className="mb-6 inline-flex items-center gap-1 text-sm text-emerald-400/60 hover:text-white">
        <ArrowLeft className="h-4 w-4" /> 返回 Dashboard
      </Link>

      <div className="mb-8 rounded-2xl border border-wc-border bg-wc-surface p-8">
        <div className="mb-4 flex items-center justify-between">
          <span className="text-sm font-medium text-wc-gold">{stageLabel}</span>
          {isLive ? (
            <span className="live-badge rounded-full bg-wc-red px-3 py-1 text-xs font-bold uppercase text-white">Live</span>
          ) : (
            <span className="text-sm text-emerald-400/60">
              {formatMatchTime(match.status, match.period, match.minute, match.stoppageTime)}
            </span>
          )}
        </div>

        <div className="flex items-center justify-center gap-8 py-6">
          <TeamBlock team={match.home.team} score={match.home.score} penalty={match.home.penaltyScore} />
          <span className="font-[family-name:var(--font-display)] text-3xl font-bold text-emerald-400/30">VS</span>
          <TeamBlock team={match.away.team} score={match.away.score} penalty={match.away.penaltyScore} />
        </div>

        <p className="text-center text-sm text-emerald-400/50">
          {match.venue.name}{match.venue.city !== 'TBD' ? `, ${match.venue.city}` : ''}
        </p>
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <MatchTimeline events={match.events} />
        <MatchStatsBars
          stats={match.stats}
          homeName={match.home.team.nameZh ?? match.home.team.name}
          awayName={match.away.team.nameZh ?? match.away.team.name}
        />
      </div>

      {match.lineup && (
        <div className="mt-6">
          <MatchLineupView
            lineup={match.lineup}
            homeFlag={match.home.team.flag}
            awayFlag={match.away.team.flag}
          />
        </div>
      )}
    </div>
  );
}

function TeamBlock({
  team,
  score,
  penalty,
}: {
  team: { flag: string; name: string; nameZh?: string };
  score: number;
  penalty?: number;
}) {
  return (
    <div className="text-center">
      <span className="text-5xl">{team.flag}</span>
      <p className="mt-2 font-medium">{team.nameZh ?? team.name}</p>
      <p className="font-[family-name:var(--font-display)] text-5xl font-bold tabular-nums">{score}</p>
      {penalty != null && <p className="text-sm text-emerald-400/50">点球 {penalty}</p>}
    </div>
  );
}

export default function MatchPage() {
  return (
    <Suspense fallback={<p className="text-center text-emerald-400/50">加载中...</p>}>
      <MatchDetailContent />
    </Suspense>
  );
}
