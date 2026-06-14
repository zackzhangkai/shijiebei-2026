import type { GroupStandings, ThirdPlaceRanking, ThirdPlaceStandingRow } from '@/types';
import { THIRD_PLACE_RANKING_CRITERIA } from '@/config/tournament';

export function rankThirdPlaceTeams(standings: GroupStandings[]): ThirdPlaceRanking {
  const thirdRows: ThirdPlaceStandingRow[] = standings
    .filter((g) => g.rows.length >= 3)
    .map((g) => {
      const third = g.rows[2];
      return {
        rank: 0,
        groupId: g.groupId,
        team: third.team,
        played: third.played,
        points: third.points,
        goalDifference: third.goalDifference,
        goalsFor: third.goalsFor,
        qualifies: false,
        fairPlayPoints: [4, 3, 5, 2, 1, 3, 4, 2, 5, 1, 3, 4][g.groupId.charCodeAt(0) - 65] ?? 3,
      };
    });

  const sorted = [...thirdRows].sort((a, b) => {
    for (const key of THIRD_PLACE_RANKING_CRITERIA.order) {
      if (key === 'drawingOfLots') break;
      if (key === 'fairPlayPoints') {
        if (b.fairPlayPoints! !== a.fairPlayPoints!) return b.fairPlayPoints! - a.fairPlayPoints!;
        continue;
      }
      if (b[key] !== a[key]) return (b[key] as number) - (a[key] as number);
    }
    return 0;
  });

  const ranked = sorted.map((row, i) => ({
    ...row,
    rank: i + 1,
    qualifies: i < 8,
  }));

  const cutoffRow = ranked[7] ?? ranked[ranked.length - 1];

  return {
    rows: ranked,
    cutoff: {
      points: cutoffRow?.points ?? 0,
      goalDifference: cutoffRow?.goalDifference ?? 0,
      goalsFor: cutoffRow?.goalsFor ?? 0,
    },
    updatedAt: new Date().toISOString(),
  };
}
