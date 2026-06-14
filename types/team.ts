/** ISO 3166-1 alpha-3 国家代码，用于国旗与唯一标识 */
export type CountryCode =
  | 'USA' | 'CAN' | 'MEX' // 东道主
  | 'ARG' | 'BRA' | 'COL' | 'ECU' | 'PAR' | 'URU' | 'CHI' // CONMEBOL 示例
  | 'ENG' | 'FRA' | 'GER' | 'ESP' | 'POR' | 'NED' | 'BEL' | 'ITA' // UEFA 示例
  | 'JPN' | 'KOR' | 'AUS' | 'SAU' | 'IRN' | 'QAT' // AFC 示例
  | string; // 扩展至全部 48 队

/** 小组标识 A–L */
export type GroupId =
  | 'A' | 'B' | 'C' | 'D' | 'E' | 'F'
  | 'G' | 'H' | 'I' | 'J' | 'K' | 'L';

/** 球队基础信息（静态） */
export interface Team {
  id: string;
  name: string;
  /** 中文简称，可选 */
  nameZh?: string;
  /** ISO 3166-1 alpha-3 */
  code: CountryCode;
  /** emoji 国旗或 public/flags 路径 */
  flag: string;
  /** FIFA 排名，可选 */
  fifaRank?: number;
  /** 所属小组（小组赛阶段） */
  groupId?: GroupId;
}

/** 球队在比赛上下文中的快照（含当场比分） */
export interface TeamMatchSnapshot {
  team: Team;
  score: number;
  /** 点球大战得分（仅 PEN 阶段） */
  penaltyScore?: number;
}
