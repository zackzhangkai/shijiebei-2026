import type { GroupId } from './team';
import type { MatchSummary } from './match';
import type { TournamentStage } from './tournament';

/** 淘汰赛单节点（树中的一个槽位） */
export interface BracketMatchNode {
  id: string;
  stage: TournamentStage;
  /** 在该轮中的序号 1-based */
  slot: number;
  /** 关联的实际比赛 ID，未确定时为空 */
  matchId?: string;
  /** 嵌入比赛摘要（便于渲染，避免二次请求） */
  match?: MatchSummary;
  /** 晋级来源描述，如 "Winner Group A" / "3rd Group E" */
  homeSource?: BracketSlotSource;
  awaySource?: BracketSlotSource;
  /** 树结构：下一轮节点 ID */
  nextMatchId?: string;
  /** 树结构：上一轮（或两组）来源节点 IDs */
  previousMatchIds?: string[];
}

/** 淘汰赛槽位来源（2026 32 强对阵规则） */
export type BracketSlotSource =
  | { type: 'group_winner'; groupId: GroupId }
  | { type: 'group_runner_up'; groupId: GroupId }
  | { type: 'best_third'; groupId: GroupId; thirdPlaceRank: number }
  | { type: 'winner'; matchId: string };

/** 单轮淘汰赛 */
export interface BracketRound {
  stage: TournamentStage;
  label: string;
  matches: BracketMatchNode[];
}

/** 完整淘汰赛树 */
export interface KnockoutBracket {
  rounds: BracketRound[];
  /** 当前进行到的阶段 */
  currentStage: TournamentStage;
  updatedAt: string;
}

/** 用户点击节点后的高亮路径（UI 状态） */
export interface BracketHighlightPath {
  selectedNodeId: string;
  /** 从该节点到 Final 的路径 */
  forwardNodeIds: string[];
  /** 从该节点追溯到 R32 的路径 */
  backwardNodeIds: string[];
}
