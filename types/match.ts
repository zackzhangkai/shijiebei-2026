import type { GroupId, Team, TeamMatchSnapshot } from './team';
import type { MatchPeriod, MatchStatus, TournamentStage, Venue } from './tournament';
import type { MatchEvent } from './event';
import type { MatchStats } from './event';
import type { MatchLineup } from './player';

/** 比赛列表项（Dashboard 卡片用，轻量） */
export interface MatchSummary {
  id: string;
  stage: TournamentStage;
  /** 小组赛时必填 */
  groupId?: GroupId;
  /** 淘汰赛轮次序号，如 R32 第 3 场 */
  knockoutMatchNumber?: number;
  home: TeamMatchSnapshot;
  away: TeamMatchSnapshot;
  status: MatchStatus;
  period: MatchPeriod;
  /** 当前比赛分钟（live 时），如 74 */
  minute?: number;
  /** 补时分钟 */
  stoppageTime?: number;
  /** 开球时间 ISO 8601（含时区） */
  kickoffTime: string;
  venue: Venue;
  /** 最近进球摘要（live/finished 卡片展示） */
  lastGoal?: {
    scorerName: string;
    minute: number;
    teamId: string;
  };
}

/** 比赛详情（单场页用，完整） */
export interface MatchDetail extends MatchSummary {
  /** 事件时间轴，按 minute 升序 */
  events: MatchEvent[];
  /** 技术统计 */
  stats: MatchStats;
  /** 双方阵容 */
  lineup?: MatchLineup;
  /** 裁判组，可选 */
  officials?: {
    referee?: string;
    assistants?: string[];
    var?: string;
  };
  /** 观众人数 */
  attendance?: number;
}

/** 用于 mock/API 的原始赛果记录（计算积分榜的输入） */
export interface MatchResult {
  matchId: string;
  groupId?: GroupId;
  stage: TournamentStage;
  homeTeamId: string;
  awayTeamId: string;
  homeScore: number;
  awayScore: number;
  /** 加时赛比分（可选） */
  homeScoreAET?: number;
  awayScoreAET?: number;
  /** 点球比分（可选） */
  homePenaltyScore?: number;
  awayPenaltyScore?: number;
  status: MatchStatus;
  kickoffTime: string;
}

/** API 查询参数 */
export interface MatchQueryParams {
  date?: string;       // YYYY-MM-DD
  status?: MatchStatus | 'live'; // 'live' = live + halftime
  groupId?: GroupId;
  stage?: TournamentStage;
  teamId?: string;
}

/** Dashboard 分组展示 */
export interface MatchesByStatus {
  live: MatchSummary[];
  scheduled: MatchSummary[];
  finished: MatchSummary[];
}
