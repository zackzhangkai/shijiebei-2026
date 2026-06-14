import type {
  BracketMatchNode,
  BracketRound,
  DataProvider,
  GroupId,
  KnockoutBracket,
  MatchDetail,
  MatchQueryParams,
  MatchSummary,
  GroupStandings,
  ThirdPlaceRanking,
  LiveUpdate,
} from '@/types';
import { MATCHES, MATCH_RESULTS } from '@/data/mock/matches';
import { getMatchEvents, getMatchStats } from '@/data/mock/events';
import { calculateGroupStandings, buildTeamsByGroup } from '@/lib/standings/calculateGroupStandings';
import { rankThirdPlaceTeams } from '@/lib/standings/rankThirdPlaceTeams';
import { getTeam } from '@/data/mock/teams';
import { STAGE_LABELS } from '@/types';

function filterMatches(params?: MatchQueryParams): MatchSummary[] {
  let list = [...MATCHES];
  if (params?.status === 'live') {
    list = list.filter((m) => m.status === 'live' || m.status === 'halftime');
  } else if (params?.status) {
    list = list.filter((m) => m.status === params.status);
  }
  if (params?.groupId) list = list.filter((m) => m.groupId === params.groupId);
  if (params?.stage) list = list.filter((m) => m.stage === params.stage);
  if (params?.date) {
    list = list.filter((m) => m.kickoffTime.startsWith(params.date!));
  }
  return list;
}

function buildKnockoutBracket(): KnockoutBracket {
  const r32: BracketMatchNode[] = Array.from({ length: 16 }, (_, i) => ({
    id: `r32-${i + 1}`,
    stage: 'round_of_32',
    slot: i + 1,
    matchId: i < 2 ? MATCHES[5 + (i % 2)]?.id : undefined,
    homeSource: i % 2 === 0
      ? { type: 'group_winner', groupId: String.fromCharCode(65 + i) as GroupId }
      : { type: 'best_third', groupId: 'E', thirdPlaceRank: 3 },
    awaySource: { type: 'group_runner_up', groupId: String.fromCharCode(75 - i) as GroupId },
    nextMatchId: `r16-${Math.floor(i / 2) + 1}`,
  }));

  const r16: BracketMatchNode[] = Array.from({ length: 8 }, (_, i) => ({
    id: `r16-${i + 1}`,
    stage: 'round_of_16',
    slot: i + 1,
    nextMatchId: `qf-${Math.floor(i / 2) + 1}`,
    previousMatchIds: [`r32-${i * 2 + 1}`, `r32-${i * 2 + 2}`],
  }));

  const qf: BracketMatchNode[] = Array.from({ length: 4 }, (_, i) => ({
    id: `qf-${i + 1}`,
    stage: 'quarter_final',
    slot: i + 1,
    matchId: i === 0 ? 'm-fin-aet' : undefined,
    match: i === 0 ? MATCHES.find((m) => m.id === 'm-fin-aet') : undefined,
    nextMatchId: `sf-${Math.floor(i / 2) + 1}`,
    previousMatchIds: [`r16-${i * 2 + 1}`, `r16-${i * 2 + 2}`],
  }));

  const sf: BracketMatchNode[] = Array.from({ length: 2 }, (_, i) => ({
    id: `sf-${i + 1}`,
    stage: 'semi_final',
    slot: i + 1,
    nextMatchId: 'final-1',
    previousMatchIds: [`qf-${i * 2 + 1}`, `qf-${i * 2 + 2}`],
  }));

  const third: BracketMatchNode = {
    id: 'third-1',
    stage: 'third_place',
    slot: 1,
    previousMatchIds: ['sf-1', 'sf-2'],
  };

  const final: BracketMatchNode = {
    id: 'final-1',
    stage: 'final',
    slot: 1,
    previousMatchIds: ['sf-1', 'sf-2'],
  };

  const rounds: BracketRound[] = [
    { stage: 'round_of_32', label: STAGE_LABELS.round_of_32, matches: r32 },
    { stage: 'round_of_16', label: STAGE_LABELS.round_of_16, matches: r16 },
    { stage: 'quarter_final', label: STAGE_LABELS.quarter_final, matches: qf },
    { stage: 'semi_final', label: STAGE_LABELS.semi_final, matches: sf },
    { stage: 'third_place', label: STAGE_LABELS.third_place, matches: [third] },
    { stage: 'final', label: STAGE_LABELS.final, matches: [final] },
  ];

  return { rounds, currentStage: 'quarter_final', updatedAt: new Date().toISOString() };
}

export const mockDataProvider: DataProvider = {
  async getMatches(params) {
    return filterMatches(params);
  },

  async getMatchById(matchId) {
    const summary = MATCHES.find((m) => m.id === matchId);
    if (!summary) return null;
    return {
      ...summary,
      events: getMatchEvents(matchId),
      stats: getMatchStats(matchId),
      officials: { referee: 'S. Marciniak', var: 'T. Bramlage' },
      attendance: 78500,
    } satisfies MatchDetail;
  },

  async getStandings(groupId?) {
    const all = calculateGroupStandings(MATCH_RESULTS, buildTeamsByGroup());
    return groupId ? all.filter((g) => g.groupId === groupId) : all;
  },

  async getThirdPlaceRanking() {
    const standings = await this.getStandings();
    return rankThirdPlaceTeams(standings);
  },

  async getKnockoutBracket() {
    return buildKnockoutBracket();
  },

  async pollLiveUpdates() {
    const live = MATCHES.filter((m) => m.status === 'live');
    return live.map((m): LiveUpdate => ({
      matchId: m.id,
      timestamp: new Date().toISOString(),
      minute: (m.minute ?? 0) + 1,
      homeScore: m.home.score,
      awayScore: m.away.score,
    }));
  },
};

export { getTeam };
