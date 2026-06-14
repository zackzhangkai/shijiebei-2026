import type { MatchResult, MatchSummary } from '@/types';
import { getTeam } from './teams';
import { getVenue } from './venues';

/** 原始赛果 — 积分榜计算输入 */
export const MATCH_RESULTS: MatchResult[] = [
  { matchId: 'm-fin-1', groupId: 'A', stage: 'group', homeTeamId: 'usa', awayTeamId: 'mex', homeScore: 2, awayScore: 1, status: 'finished', kickoffTime: '2026-06-12T00:00:00Z' },
  { matchId: 'm-fin-2', groupId: 'A', stage: 'group', homeTeamId: 'can', awayTeamId: 'ecu', homeScore: 1, awayScore: 1, status: 'finished', kickoffTime: '2026-06-12T03:00:00Z' },
  { matchId: 'm-fin-3', groupId: 'B', stage: 'group', homeTeamId: 'arg', awayTeamId: 'par', homeScore: 3, awayScore: 0, status: 'finished', kickoffTime: '2026-06-13T00:00:00Z' },
  { matchId: 'm-fin-4', groupId: 'B', stage: 'group', homeTeamId: 'bra', awayTeamId: 'col', homeScore: 2, awayScore: 2, status: 'finished', kickoffTime: '2026-06-13T03:00:00Z' },
  { matchId: 'm-fin-5', groupId: 'C', stage: 'group', homeTeamId: 'fra', awayTeamId: 'por', homeScore: 1, awayScore: 0, status: 'finished', kickoffTime: '2026-06-14T00:00:00Z' },
  { matchId: 'm-fin-6', groupId: 'C', stage: 'group', homeTeamId: 'ger', awayTeamId: 'esp', homeScore: 2, awayScore: 1, status: 'finished', kickoffTime: '2026-06-14T03:00:00Z' },
  { matchId: 'm-fin-7', groupId: 'D', stage: 'group', homeTeamId: 'eng', awayTeamId: 'ita', homeScore: 0, awayScore: 0, status: 'finished', kickoffTime: '2026-06-15T00:00:00Z' },
  { matchId: 'm-fin-8', groupId: 'D', stage: 'group', homeTeamId: 'ned', awayTeamId: 'bel', homeScore: 2, awayScore: 1, status: 'finished', kickoffTime: '2026-06-15T03:00:00Z' },
];

export const MATCHES: MatchSummary[] = [
  {
    id: 'm-live-1',
    stage: 'group',
    groupId: 'B',
    home: { team: getTeam('arg'), score: 2 },
    away: { team: getTeam('bra'), score: 1 },
    status: 'live',
    period: 'second_half',
    minute: 74,
    stoppageTime: 2,
    kickoffTime: '2026-06-14T23:00:00Z',
    venue: getVenue('metlife'),
    lastGoal: { scorerName: 'L. Messi', minute: 74, teamId: 'arg' },
  },
  {
    id: 'm-live-2',
    stage: 'group',
    groupId: 'C',
    home: { team: getTeam('fra'), score: 2 },
    away: { team: getTeam('ger'), score: 1 },
    status: 'live',
    period: 'second_half',
    minute: 82,
    kickoffTime: '2026-06-14T20:00:00Z',
    venue: getVenue('sofi'),
    lastGoal: { scorerName: 'Griezmann', minute: 67, teamId: 'fra' },
  },
  {
    id: 'm-sched-1',
    stage: 'group',
    groupId: 'D',
    home: { team: getTeam('eng'), score: 0 },
    away: { team: getTeam('ned'), score: 0 },
    status: 'scheduled',
    period: 'not_started',
    kickoffTime: '2026-06-15T19:00:00Z',
    venue: getVenue('att'),
  },
  {
    id: 'm-sched-2',
    stage: 'group',
    groupId: 'E',
    home: { team: getTeam('jpn'), score: 0 },
    away: { team: getTeam('kor'), score: 0 },
    status: 'scheduled',
    period: 'not_started',
    kickoffTime: '2026-06-15T22:00:00Z',
    venue: getVenue('bmo'),
  },
  {
    id: 'm-fin-1',
    stage: 'group',
    groupId: 'A',
    home: { team: getTeam('usa'), score: 2 },
    away: { team: getTeam('mex'), score: 1 },
    status: 'finished',
    period: 'full_time',
    kickoffTime: '2026-06-12T00:00:00Z',
    venue: getVenue('azteca'),
  },
  {
    id: 'm-fin-pen',
    stage: 'round_of_16',
    home: { team: getTeam('esp'), score: 1, penaltyScore: 4 },
    away: { team: getTeam('por'), score: 1, penaltyScore: 5 },
    status: 'penalties',
    period: 'full_time',
    kickoffTime: '2026-07-05T20:00:00Z',
    venue: getVenue('metlife'),
  },
  {
    id: 'm-fin-aet',
    stage: 'quarter_final',
    home: { team: getTeam('fra'), score: 3 },
    away: { team: getTeam('ger'), score: 2 },
    status: 'aet',
    period: 'full_time',
    kickoffTime: '2026-07-10T20:00:00Z',
    venue: getVenue('sofi'),
  },
];

export function getAllMatchIds(): string[] {
  return MATCHES.map((m) => m.id);
}
