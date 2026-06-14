import type { MatchPeriod, MatchStatus } from './tournament';

/** 比赛事件类型 */
export type MatchEventType =
  | 'kick_off'
  | 'goal'
  | 'own_goal'
  | 'penalty_goal'
  | 'penalty_missed'
  | 'yellow_card'
  | 'second_yellow'
  | 'red_card'
  | 'substitution'
  | 'var'
  | 'injury_time'
  | 'half_time'
  | 'full_time'
  | 'extra_time_start'
  | 'penalty_shootout_start';

/** VAR 判定结果 */
export type VarDecision = 'upheld' | 'overturned' | 'review' | 'no_change';

/** 单条比赛事件（时间轴节点） */
export interface MatchEvent {
  id: string;
  type: MatchEventType;
  /** 比赛分钟，点球大战可用 120+ 或单独 period */
  minute: number;
  stoppageTime?: number;
  /** 所属球队 */
  teamId?: string;
  /** 相关球员 */
  playerName?: string;
  /** 被换下球员（换人事件） */
  playerOutName?: string;
  /** 助攻（进球事件） */
  assistName?: string;
  /** VAR 详情 */
  varDecision?: VarDecision;
  varReason?: string;
  /** 补充说明 */
  description?: string;
}

/** 比赛技术统计（对比条数据源） */
export interface MatchStats {
  possession: { home: number; away: number }; // 0–100
  shots: { home: number; away: number };
  shotsOnTarget: { home: number; away: number };
  corners: { home: number; away: number };
  fouls: { home: number; away: number };
  offsides: { home: number; away: number };
  yellowCards: { home: number; away: number };
  redCards: { home: number; away: number };
}

/** SSE / 轮询推送的 live 更新包 */
export interface LiveUpdate {
  matchId: string;
  timestamp: string;
  status?: MatchStatus;
  period?: MatchPeriod;
  minute?: number;
  homeScore?: number;
  awayScore?: number;
  newEvents?: MatchEvent[];
  stats?: Partial<MatchStats>;
}
