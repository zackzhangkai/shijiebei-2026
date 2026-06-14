/** 球员场上位置 */
export type PlayerPosition = 'GK' | 'DF' | 'MF' | 'FW' | '未知';

/** 单名球员 */
export interface Player {
  id: string;
  name: string;
  number: string;
  position: PlayerPosition;
  positionLabel: string;
  nation?: string;
  /** 场上坐标（可选，用于阵型图） */
  coordinate?: { x: number; y: number };
  /** 本场事件：进球/黄牌等 */
  incidents?: string[];
}

/** 单队阵容 */
export interface TeamLineup {
  teamName: string;
  formation: string;
  starters: Player[];
  substitutes: Player[];
}

/** 比赛双方阵容 */
export interface MatchLineup {
  confirmed: boolean;
  referee?: string;
  court?: string;
  home: TeamLineup;
  away: TeamLineup;
}

export function parsePositionLabel(raw: string): { position: PlayerPosition; label: string } {
  const label = raw.replace(/\s*\d+号$/, '').trim();
  if (label.includes('门将')) return { position: 'GK', label: '门将' };
  if (label.includes('后卫')) return { position: 'DF', label: '后卫' };
  if (label.includes('中场')) return { position: 'MF', label: '中场' };
  if (label.includes('前锋')) return { position: 'FW', label: '前锋' };
  return { position: '未知', label: label || raw };
}

export const POSITION_COLORS: Record<PlayerPosition, string> = {
  GK: 'bg-yellow-500/20 text-yellow-300',
  DF: 'bg-blue-500/20 text-blue-300',
  MF: 'bg-emerald-500/20 text-emerald-300',
  FW: 'bg-wc-red/20 text-red-300',
  未知: 'bg-wc-border text-emerald-400/60',
};
