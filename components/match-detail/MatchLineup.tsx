'use client';

import type { MatchLineup, Player, PlayerPosition } from '@/types';
import { POSITION_COLORS } from '@/types';

interface MatchLineupViewProps {
  lineup: MatchLineup;
  homeFlag?: string;
  awayFlag?: string;
}

export function MatchLineupView({ lineup, homeFlag, awayFlag }: MatchLineupViewProps) {
  return (
    <div className="rounded-2xl border border-wc-border bg-wc-surface p-6">
      <div className="mb-6 flex flex-wrap items-center justify-between gap-2">
        <h3 className="font-[family-name:var(--font-display)] text-lg font-bold">球员阵容</h3>
        <div className="flex flex-wrap gap-3 text-xs text-emerald-400/50">
          {lineup.confirmed && (
            <span className="rounded-full bg-wc-green/20 px-2 py-0.5 text-wc-green">官方确认</span>
          )}
          {lineup.referee && <span>裁判：{lineup.referee}</span>}
        </div>
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <TeamLineupColumn
          flag={homeFlag}
          team={lineup.home}
          align="home"
        />
        <TeamLineupColumn
          flag={awayFlag}
          team={lineup.away}
          align="away"
        />
      </div>
    </div>
  );
}

function TeamLineupColumn({
  flag,
  team,
  align,
}: {
  flag?: string;
  team: MatchLineup['home'];
  align: 'home' | 'away';
}) {
  return (
    <div className="rounded-xl border border-wc-border/60 bg-wc-bg/40 p-4">
      <div className="mb-4 flex items-center justify-between border-b border-wc-border/50 pb-3">
        <div className="flex items-center gap-2">
          {flag && <span className="text-xl">{flag}</span>}
          <span className="font-semibold">{team.teamName}</span>
        </div>
        <span className="rounded-lg bg-wc-green/20 px-2 py-0.5 text-xs font-bold text-wc-gold">
          {team.formation}
        </span>
      </div>

      <FormationPitch starters={team.starters} align={align} />

      <section className="mt-4">
        <h4 className="mb-2 text-xs font-bold uppercase tracking-wider text-emerald-400/50">首发</h4>
        <ul className="space-y-1">
          {team.starters.map((p) => (
            <PlayerRow key={p.id} player={p} />
          ))}
        </ul>
      </section>

      {team.substitutes.length > 0 && (
        <section className="mt-4">
          <h4 className="mb-2 text-xs font-bold uppercase tracking-wider text-emerald-400/50">替补</h4>
          <ul className="space-y-1">
            {team.substitutes.map((p) => (
              <PlayerRow key={p.id} player={p} subdued />
            ))}
          </ul>
        </section>
      )}
    </div>
  );
}

function FormationPitch({ starters, align }: { starters: Player[]; align: 'home' | 'away' }) {
  const withCoords = starters.filter((p) => p.coordinate);
  if (withCoords.length === 0) return null;

  return (
    <div className="relative mb-4 aspect-[3/4] w-full overflow-hidden rounded-lg bg-gradient-to-b from-wc-green/25 to-wc-green/10">
      <div className="absolute inset-x-0 top-1/2 h-px bg-white/10" />
      <div className="absolute left-1/2 top-1/2 h-16 w-16 -translate-x-1/2 -translate-y-1/2 rounded-full border border-white/10" />
      {withCoords.map((p) => {
        const x = align === 'away' ? 100 - (p.coordinate!.x) : p.coordinate!.x;
        const y = align === 'away' ? 100 - (p.coordinate!.y) : p.coordinate!.y;
        return (
          <div
            key={p.id}
            className="absolute flex -translate-x-1/2 -translate-y-1/2 flex-col items-center"
            style={{ left: `${x}%`, top: `${y}%` }}
            title={`${p.name} (${p.positionLabel})`}
          >
            <span className={`flex h-7 w-7 items-center justify-center rounded-full text-[10px] font-bold ${POSITION_COLORS[p.position]}`}>
              {p.number}
            </span>
            <span className="mt-0.5 max-w-[52px] truncate text-[9px] text-white/80">{p.name.split(' ').pop()}</span>
          </div>
        );
      })}
    </div>
  );
}

function PlayerRow({ player, subdued }: { player: Player; subdued?: boolean }) {
  return (
    <li className={`flex items-center gap-2 rounded-lg px-2 py-1.5 text-sm ${subdued ? 'opacity-70' : 'hover:bg-wc-surface'}`}>
      <span className={`flex h-6 w-6 flex-shrink-0 items-center justify-center rounded text-xs font-bold ${POSITION_COLORS[player.position]}`}>
        {player.number}
      </span>
      <span className="flex-1 truncate font-medium">{player.name}</span>
      <span className="text-xs text-emerald-400/40">{player.positionLabel}</span>
      {player.incidents && player.incidents.length > 0 && (
        <span className="text-xs" title={player.incidents.join(', ')}>⚽</span>
      )}
    </li>
  );
}
