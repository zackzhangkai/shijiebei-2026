'use client';

import { RefreshCw } from 'lucide-react';
import { MatchCardList } from '@/components/dashboard/MatchCardList';
import { useLiveMatches } from '@/hooks/useLiveMatches';
import { TOURNAMENT_META } from '@/config/tournament';

export function DashboardView() {
  const { matches, loading, error, updatedAt, refresh } = useLiveMatches('today');

  const live = matches.filter((m) => m.status === 'live' || m.status === 'halftime');
  const scheduled = matches.filter((m) => m.status === 'scheduled');
  const finished = matches.filter((m) =>
    ['finished', 'aet', 'penalties'].includes(m.status),
  );

  return (
    <div>
      <section className="mb-10 rounded-2xl border border-wc-border bg-gradient-to-br from-wc-green/20 to-wc-surface p-8">
        <div className="flex items-start justify-between gap-4">
          <div>
            <h1 className="font-[family-name:var(--font-display)] text-3xl font-bold text-white sm:text-4xl">
              {TOURNAMENT_META.name}
            </h1>
            <p className="mt-2 text-emerald-300/70">
              🇺🇸 🇨🇦 🇲🇽 · 实时数据来自百度体育 · 每 30 秒刷新
            </p>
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

        {updatedAt && (
          <p className="mt-1 text-xs text-emerald-400/40">
            最后更新：{new Date(updatedAt).toLocaleTimeString('zh-CN')}
          </p>
        )}

        {error && (
          <p className="mt-2 text-sm text-orange-400">⚠ {error}</p>
        )}

        <div className="mt-4 flex flex-wrap gap-3 text-sm">
          <Badge label="进行中" value={live.length} color="red" />
          <Badge label="今日未开赛" value={scheduled.length} color="green" />
          <Badge label="已完赛" value={finished.length} color="gold" />
        </div>
      </section>

      {loading && matches.length === 0 ? (
        <p className="text-center text-emerald-400/50">加载今日赛程...</p>
      ) : (
        <>
          <MatchCardList title="🔴 即时比赛" matches={live} accent="live" />
          <MatchCardList title="📅 即将开始" matches={scheduled} />
          <MatchCardList title="✅ 今日已完赛" matches={finished} />
          {matches.length === 0 && !loading && (
            <p className="text-center text-emerald-400/50">今日暂无比赛</p>
          )}
        </>
      )}
    </div>
  );
}

function Badge({ label, value, color }: { label: string; value: number; color: 'red' | 'green' | 'gold' }) {
  const colors = {
    red: 'border-wc-red/30 bg-wc-red/10 text-wc-red',
    green: 'border-wc-green/30 bg-wc-green/10 text-emerald-300',
    gold: 'border-wc-gold/30 bg-wc-gold/10 text-wc-gold',
  };
  return (
    <span className={`rounded-full border px-3 py-1 ${colors[color]}`}>
      {label}: <strong>{value}</strong>
    </span>
  );
}
