'use client';

import type { ThirdPlaceRanking } from '@/types';
import { motion } from 'framer-motion';

export function ThirdPlaceRankingView({ ranking }: { ranking: ThirdPlaceRanking }) {
  return (
    <div className="space-y-6">
      <div className="rounded-xl border border-wc-border bg-wc-surface p-4 text-sm text-emerald-300/70">
        2026 新规：12 个小组第三中<strong className="text-wc-gold"> 成绩最好的 8 队 </strong>
        晋级 32 强。排名依据：积分 → 净胜球 → 进球数 → 公平竞赛分。
      </div>

      <div className="relative space-y-2">
        {ranking.rows.map((row) => (
          <motion.div
            key={row.team.id}
            initial={{ opacity: 0, x: -12 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: row.rank * 0.04 }}
            className={`relative flex items-center gap-4 rounded-xl border px-4 py-3 ${
              row.qualifies
                ? 'border-wc-gold/40 bg-wc-gold/5'
                : 'border-wc-border bg-wc-surface opacity-60'
            }`}
          >
            {row.rank === 8 && (
              <div className="pointer-events-none absolute -bottom-3 left-0 right-0 border-b-2 border-dashed border-wc-red/60" />
            )}
            <span
              className={`flex h-8 w-8 items-center justify-center rounded-full text-sm font-bold ${
                row.qualifies ? 'bg-wc-gold text-wc-bg' : 'bg-wc-border text-emerald-400/50'
              }`}
            >
              {row.rank}
            </span>
            <span className="text-2xl">{row.team.flag}</span>
            <div className="flex-1">
              <p className="font-medium">{row.team.nameZh ?? row.team.name}</p>
              <p className="text-xs text-emerald-400/50">Group {row.groupId} · 小组第三</p>
            </div>
            <div className="flex gap-6 text-center text-sm tabular-nums">
              <Stat label="Pts" value={row.points} highlight />
              <Stat label="GD" value={row.goalDifference > 0 ? `+${row.goalDifference}` : String(row.goalDifference)} />
              <Stat label="GF" value={row.goalsFor} />
            </div>
            {row.qualifies ? (
              <span className="rounded-full bg-wc-green px-2 py-0.5 text-xs font-bold text-white">晋级</span>
            ) : (
              <span className="text-xs text-red-400/60">淘汰</span>
            )}
          </motion.div>
        ))}
      </div>

      <p className="text-center text-xs text-emerald-400/40">
        晋级线：≥ {ranking.cutoff.points} 分 · GD {ranking.cutoff.goalDifference >= 0 ? '+' : ''}{ranking.cutoff.goalDifference} · GF {ranking.cutoff.goalsFor}
      </p>
    </div>
  );
}

function Stat({ label, value, highlight }: { label: string; value: string | number; highlight?: boolean }) {
  return (
    <div>
      <p className="text-[10px] uppercase text-emerald-400/40">{label}</p>
      <p className={`font-bold ${highlight ? 'text-wc-gold' : ''}`}>{value}</p>
    </div>
  );
}
