import type { GroupId, TournamentMeta, ThirdPlaceRankingCriteria } from '../types';

/** 全部 12 个小组 */
export const GROUP_IDS: GroupId[] = [
  'A', 'B', 'C', 'D', 'E', 'F',
  'G', 'H', 'I', 'J', 'K', 'L',
];

/** 2026 世界杯静态元信息 */
export const TOURNAMENT_META: TournamentMeta = {
  name: 'FIFA World Cup 2026',
  edition: 2026,
  hostCountries: ['USA', 'CAN', 'MEX'],
  totalTeams: 48,
  totalGroups: 12,
  groupIds: GROUP_IDS,
  knockoutStartRound: 'round_of_32',
  totalMatches: 104,
  thirdPlaceQualifiers: 8,
  startDate: '2026-06-11',
  endDate: '2026-07-19',
};

/** 小组第三跨组排名 tiebreaker（与 FIFA 2026 规则对齐的简化优先级） */
export const THIRD_PLACE_RANKING_CRITERIA: ThirdPlaceRankingCriteria = {
  order: ['points', 'goalDifference', 'goalsFor', 'fairPlayPoints', 'drawingOfLots'],
};

/** 淘汰赛轮次顺序（用于 Bracket 渲染） */
export const KNOCKOUT_STAGES = [
  'round_of_32',
  'round_of_16',
  'quarter_final',
  'semi_final',
  'third_place',
  'final',
] as const;

/** Live 轮询间隔（ms） */
export const LIVE_POLL_INTERVAL_MS = 30_000;

/** SSE 心跳间隔（ms） */
export const SSE_HEARTBEAT_MS = 15_000;
