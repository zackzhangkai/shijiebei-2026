import type { GroupId } from './team';
import type { MatchDetail, MatchQueryParams, MatchSummary } from './match';
import type { GroupStandings, ThirdPlaceRanking } from './standing';
import type { KnockoutBracket } from './knockout';
import type { LiveUpdate } from './event';

/**
 * 数据提供者抽象接口。
 * mockDataProvider / 真实 API adapter 均实现此接口，
 * Route Handlers 只依赖接口，不依赖具体数据源。
 */
export interface DataProvider {
  getMatches(params?: MatchQueryParams): Promise<MatchSummary[]>;
  getMatchById(matchId: string): Promise<MatchDetail | null>;
  getStandings(groupId?: GroupId): Promise<GroupStandings[]>;
  getThirdPlaceRanking(): Promise<ThirdPlaceRanking>;
  getKnockoutBracket(): Promise<KnockoutBracket>;
  /** 模拟 live tick，返回有变化的比赛更新 */
  pollLiveUpdates?(since?: string): Promise<LiveUpdate[]>;
}
