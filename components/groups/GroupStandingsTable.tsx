import type { GroupStandings } from '@/types';

const STATUS_DOT: Record<string, string> = {
  qualified: 'bg-wc-gold',
  possible: 'bg-emerald-500',
  third_place_race: 'bg-orange-400',
  eliminated: 'bg-red-500/50',
  pending: 'bg-emerald-800',
};

export function GroupStandingsTable({ group }: { group: GroupStandings }) {
  return (
    <div className="rounded-2xl border border-wc-border bg-wc-surface overflow-hidden">
      <div className="border-b border-wc-border bg-wc-green/20 px-4 py-2">
        <h3 className="font-[family-name:var(--font-display)] font-bold text-wc-gold">
          Group {group.groupId}
        </h3>
      </div>
      <table className="w-full text-sm">
        <thead>
          <tr className="text-left text-xs text-emerald-400/50">
            <th className="px-3 py-2">#</th>
            <th className="px-3 py-2">球队</th>
            <th className="px-2 py-2 text-center">赛</th>
            <th className="px-2 py-2 text-center">胜</th>
            <th className="px-2 py-2 text-center">平</th>
            <th className="px-2 py-2 text-center">负</th>
            <th className="px-2 py-2 text-center">GD</th>
            <th className="px-3 py-2 text-center font-bold">Pts</th>
          </tr>
        </thead>
        <tbody>
          {group.rows.map((row) => (
            <tr
              key={row.team.id}
              className={`border-t border-wc-border/50 ${
                row.rank <= 2 ? 'bg-wc-green/5' : row.rank === 3 ? 'bg-orange-500/5' : ''
              }`}
            >
              <td className="px-3 py-2.5">
                <span className="flex items-center gap-1.5">
                  <span className={`h-1.5 w-1.5 rounded-full ${STATUS_DOT[row.qualificationStatus]}`} />
                  {row.rank}
                </span>
              </td>
              <td className="px-3 py-2.5 font-medium">
                <span className="mr-1.5">{row.team.flag}</span>
                {row.team.nameZh ?? row.team.name}
              </td>
              <td className="px-2 py-2.5 text-center tabular-nums">{row.played}</td>
              <td className="px-2 py-2.5 text-center tabular-nums">{row.won}</td>
              <td className="px-2 py-2.5 text-center tabular-nums">{row.drawn}</td>
              <td className="px-2 py-2.5 text-center tabular-nums">{row.lost}</td>
              <td className="px-2 py-2.5 text-center tabular-nums">
                {row.goalDifference > 0 ? `+${row.goalDifference}` : row.goalDifference}
              </td>
              <td className="px-3 py-2.5 text-center font-bold tabular-nums text-wc-gold">
                {row.points}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
