import type { GroupId, Team } from './team';

/** 单队在小组内的积分榜行 */
export interface GroupStandingRow {
  rank: number;
  team: Team;
  played: number;
  won: number;
  drawn: number;
  lost: number;
  goalsFor: number;
  goalsAgainst: number;
  /** 净胜球 */
  goalDifference: number;
  /** 积分 */
  points: number;
  /** 出线状态 */
  qualificationStatus: QualificationStatus;
}

/** 出线/淘汰状态 */
export type QualificationStatus =
  | 'qualified'           // 确定出线（前 2 或最好第三）
  | 'possible'            // 仍有机会
  | 'third_place_race'    // 争夺小组第三
  | 'eliminated'          // 已淘汰
  | 'pending';            // 尚未开赛

/** 单组完整积分榜 */
export interface GroupStandings {
  groupId: GroupId;
  rows: GroupStandingRow[];
  /** 该组是否已全部打完 */
  isComplete: boolean;
}

/** 小组第三跨组排名行（2026：12 进 8） */
export interface ThirdPlaceStandingRow {
  /** 跨 12 组的横向排名 1–12 */
  rank: number;
  groupId: GroupId;
  team: Team;
  played: number;
  points: number;
  goalDifference: number;
  goalsFor: number;
  /** 是否进入最好的 8 个小组第三 */
  qualifies: boolean;
  /** 2026 官方比较项：公平竞赛分等，可选扩展 */
  fairPlayPoints?: number;
}

/** 「最好的 8 个小组第三」完整视图 */
export interface ThirdPlaceRanking {
  rows: ThirdPlaceStandingRow[];
  /** 晋级 cutoff：第 8 名分数线（便于 UI 画分界线） */
  cutoff: {
    points: number;
    goalDifference: number;
    goalsFor: number;
  };
  updatedAt: string;
}

/** 2026 小组第三排名比较规则（FIFA  tiebreaker 简化版） */
export interface ThirdPlaceRankingCriteria {
  /** 优先级从高到低 */
  order: Array<
    | 'points'
    | 'goalDifference'
    | 'goalsFor'
    | 'fairPlayPoints'
    | 'drawingOfLots'
  >;
}
