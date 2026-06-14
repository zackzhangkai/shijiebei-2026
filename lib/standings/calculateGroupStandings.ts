import type { GroupId, GroupStandings, GroupStandingRow, MatchResult, QualificationStatus, Team } from '@/types';
import { GROUP_IDS } from '@/config/tournament';
import { getTeam } from '@/data/mock/teams';

function emptyRow(team: Team, rank: number): GroupStandingRow {
  return {
    rank,
    team,
    played: 0,
    won: 0,
    drawn: 0,
    lost: 0,
    goalsFor: 0,
    goalsAgainst: 0,
    goalDifference: 0,
    points: 0,
    qualificationStatus: 'pending',
  };
}

function sortRows(rows: GroupStandingRow[]): GroupStandingRow[] {
  return [...rows].sort((a, b) => {
    if (b.points !== a.points) return b.points - a.points;
    if (b.goalDifference !== a.goalDifference) return b.goalDifference - a.goalDifference;
    return b.goalsFor - a.goalsFor;
  }).map((row, i) => ({ ...row, rank: i + 1 }));
}

function assignQualification(rows: GroupStandingRow[]): GroupStandingRow[] {
  return rows.map((row, i) => {
    let status: QualificationStatus = 'pending';
    if (row.played >= 3) {
      if (i < 2) status = 'qualified';
      else if (i === 2) status = 'third_place_race';
      else status = 'eliminated';
    } else if (row.played > 0) {
      if (i < 2) status = 'possible';
      else if (i === 2) status = 'third_place_race';
      else status = 'possible';
    }
    return { ...row, qualificationStatus: status };
  });
}

export function calculateGroupStandings(
  results: MatchResult[],
  teamsByGroup: Record<GroupId, Team[]>,
): GroupStandings[] {
  return GROUP_IDS.map((groupId) => {
    const teams = teamsByGroup[groupId] ?? [];
    const map = new Map(teams.map((t) => [t.id, emptyRow(t, 0)]));

    const groupMatches = results.filter(
      (r) => r.groupId === groupId && (r.status === 'finished' || r.status === 'aet' || r.status === 'penalties'),
    );

    for (const m of groupMatches) {
      const home = map.get(m.homeTeamId);
      const away = map.get(m.awayTeamId);
      if (!home || !away) continue;

      home.played++; away.played++;
      home.goalsFor += m.homeScore; home.goalsAgainst += m.awayScore;
      away.goalsFor += m.awayScore; away.goalsAgainst += m.homeScore;

      if (m.homeScore > m.awayScore) { home.won++; home.points += 3; away.lost++; }
      else if (m.homeScore < m.awayScore) { away.won++; away.points += 3; home.lost++; }
      else { home.drawn++; away.drawn++; home.points++; away.points++; }

      home.goalDifference = home.goalsFor - home.goalsAgainst;
      away.goalDifference = away.goalsFor - away.goalsAgainst;
    }

    const rows = assignQualification(sortRows([...map.values()]));
    return { groupId, rows, isComplete: groupMatches.length >= 6 };
  });
}

export function buildTeamsByGroup(): Record<GroupId, Team[]> {
  const map = {} as Record<GroupId, Team[]>;
  for (const gid of GROUP_IDS) {
    map[gid] = [];
  }
  for (const gid of GROUP_IDS) {
    const ids: Record<GroupId, string[]> = {
      A: ['usa', 'mex', 'can', 'ecu'],
      B: ['arg', 'bra', 'col', 'par'],
      C: ['fra', 'ger', 'esp', 'por'],
      D: ['eng', 'ned', 'bel', 'ita'],
      E: ['jpn', 'kor', 'aus', 'sau'],
      F: ['uru', 'chi', 'irn', 'qat'],
      G: [], H: [], I: [], J: [], K: [], L: [],
    };
    map[gid] = (ids[gid] ?? []).map(getTeam);
  }
  return map;
}
