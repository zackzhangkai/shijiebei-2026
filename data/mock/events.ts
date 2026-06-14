import type { MatchEvent, MatchStats } from '@/types';

export const MATCH_EVENTS: Record<string, MatchEvent[]> = {
  'm-live-1': [
    { id: 'e1', type: 'kick_off', minute: 0, description: '比赛开始' },
    { id: 'e2', type: 'goal', minute: 12, teamId: 'arg', playerName: 'L. Messi', assistName: 'J. Álvarez' },
    { id: 'e3', type: 'yellow_card', minute: 34, teamId: 'bra', playerName: 'Casemiro' },
    { id: 'e4', type: 'goal', minute: 41, teamId: 'bra', playerName: 'Vini Jr.', assistName: 'Rodrygo' },
    { id: 'e5', type: 'half_time', minute: 45 },
    { id: 'e6', type: 'substitution', minute: 58, teamId: 'arg', playerName: 'González', playerOutName: 'Paredes' },
    { id: 'e7', type: 'var', minute: 63, teamId: 'bra', varDecision: 'overturned', varReason: '越位判罚取消进球' },
    { id: 'e8', type: 'goal', minute: 74, teamId: 'arg', playerName: 'L. Messi' },
  ],
  'm-live-2': [
    { id: 'e1', type: 'kick_off', minute: 0 },
    { id: 'e2', type: 'goal', minute: 23, teamId: 'fra', playerName: 'Mbappé' },
    { id: 'e3', type: 'goal', minute: 31, teamId: 'ger', playerName: 'Wirtz', assistName: 'Musiala' },
    { id: 'e4', type: 'yellow_card', minute: 52, teamId: 'fra', playerName: 'Tchouaméni' },
    { id: 'e5', type: 'half_time', minute: 45 },
    { id: 'e6', type: 'goal', minute: 67, teamId: 'fra', playerName: 'Griezmann' },
  ],
  'm-fin-1': [
    { id: 'e1', type: 'kick_off', minute: 0 },
    { id: 'e2', type: 'goal', minute: 19, teamId: 'usa', playerName: 'Pulisic' },
    { id: 'e3', type: 'goal', minute: 44, teamId: 'mex', playerName: 'Lozano' },
    { id: 'e4', type: 'half_time', minute: 45 },
    { id: 'e5', type: 'goal', minute: 78, teamId: 'usa', playerName: 'Weah' },
    { id: 'e6', type: 'full_time', minute: 90 },
  ],
};

export const MATCH_STATS: Record<string, MatchStats> = {
  'm-live-1': {
    possession: { home: 54, away: 46 },
    shots: { home: 14, away: 11 },
    shotsOnTarget: { home: 6, away: 4 },
    corners: { home: 5, away: 3 },
    fouls: { home: 9, away: 12 },
    offsides: { home: 2, away: 1 },
    yellowCards: { home: 1, away: 2 },
    redCards: { home: 0, away: 0 },
  },
  'm-live-2': {
    possession: { home: 48, away: 52 },
    shots: { home: 10, away: 13 },
    shotsOnTarget: { home: 5, away: 7 },
    corners: { home: 4, away: 6 },
    fouls: { home: 11, away: 8 },
    offsides: { home: 1, away: 3 },
    yellowCards: { home: 2, away: 1 },
    redCards: { home: 0, away: 0 },
  },
  'm-fin-1': {
    possession: { home: 51, away: 49 },
    shots: { home: 12, away: 9 },
    shotsOnTarget: { home: 5, away: 3 },
    corners: { home: 6, away: 2 },
    fouls: { home: 10, away: 14 },
    offsides: { home: 0, away: 2 },
    yellowCards: { home: 2, away: 3 },
    redCards: { home: 0, away: 0 },
  },
};

export function getMatchEvents(matchId: string): MatchEvent[] {
  return MATCH_EVENTS[matchId] ?? [];
}

export function getMatchStats(matchId: string): MatchStats {
  return MATCH_STATS[matchId] ?? {
    possession: { home: 50, away: 50 },
    shots: { home: 0, away: 0 },
    shotsOnTarget: { home: 0, away: 0 },
    corners: { home: 0, away: 0 },
    fouls: { home: 0, away: 0 },
    offsides: { home: 0, away: 0 },
    yellowCards: { home: 0, away: 0 },
    redCards: { home: 0, away: 0 },
  };
}
