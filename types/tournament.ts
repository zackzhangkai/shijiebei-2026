import type { GroupId } from './team';

/** 赛事阶段 */
export type TournamentStage =
  | 'group'           // 小组赛
  | 'round_of_32'     // 32 强（2026 新增）
  | 'round_of_16'     // 16 强
  | 'quarter_final'   // 四分之一决赛
  | 'semi_final'      // 半决赛
  | 'third_place'     // 三四名决赛
  | 'final';          // 决赛

/** 比赛状态 */
export type MatchStatus =
  | 'scheduled'   // 未开赛
  | 'live'        // 进行中
  | 'halftime'    // 中场休息（仍视为 live 家族）
  | 'finished'    // 常规时间结束
  | 'aet'         // 加时赛后结束
  | 'penalties'   // 点球大战中或点球大战后结束
  | 'postponed'   // 延期
  | 'cancelled';  // 取消

/** 比赛进行时段（用于 UI 文案「下半场 74'」） */
export type MatchPeriod =
  | 'not_started'
  | 'first_half'
  | 'halftime'
  | 'second_half'
  | 'extra_time_first'
  | 'extra_time_halftime'
  | 'extra_time_second'
  | 'penalties'
  | 'full_time';

/** 场馆信息 */
export interface Venue {
  id: string;
  name: string;
  city: string;
  country: 'USA' | 'CAN' | 'MEX';
  capacity?: number;
}

/** 赛事全局元信息 */
export interface TournamentMeta {
  name: string;
  edition: 2026;
  hostCountries: Array<'USA' | 'CAN' | 'MEX'>;
  totalTeams: 48;
  totalGroups: 12;
  groupIds: GroupId[];
  knockoutStartRound: 'round_of_32';
  totalMatches: 104;
  thirdPlaceQualifiers: 8; // 12 组中最好的 8 个第三
  startDate: string; // ISO date
  endDate: string;
}

/** 阶段显示标签映射（供 UI 使用） */
export const STAGE_LABELS: Record<TournamentStage, string> = {
  group: 'Group Stage',
  round_of_32: 'Round of 32',
  round_of_16: 'Round of 16',
  quarter_final: 'Quarter-finals',
  semi_final: 'Semi-finals',
  third_place: 'Third Place',
  final: 'Final',
};
