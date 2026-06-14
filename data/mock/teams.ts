import type { Team } from '@/types';

export const TEAMS: Team[] = [
  { id: 'usa', name: 'United States', nameZh: '美国', code: 'USA', flag: '🇺🇸', fifaRank: 11, groupId: 'A' },
  { id: 'mex', name: 'Mexico', nameZh: '墨西哥', code: 'MEX', flag: '🇲🇽', fifaRank: 14, groupId: 'A' },
  { id: 'can', name: 'Canada', nameZh: '加拿大', code: 'CAN', flag: '🇨🇦', fifaRank: 48, groupId: 'A' },
  { id: 'ecu', name: 'Ecuador', nameZh: '厄瓜多尔', code: 'ECU', flag: '🇪🇨', fifaRank: 31, groupId: 'A' },
  { id: 'arg', name: 'Argentina', nameZh: '阿根廷', code: 'ARG', flag: '🇦🇷', fifaRank: 1, groupId: 'B' },
  { id: 'bra', name: 'Brazil', nameZh: '巴西', code: 'BRA', flag: '🇧🇷', fifaRank: 5, groupId: 'B' },
  { id: 'col', name: 'Colombia', nameZh: '哥伦比亚', code: 'COL', flag: '🇨🇴', fifaRank: 12, groupId: 'B' },
  { id: 'par', name: 'Paraguay', nameZh: '巴拉圭', code: 'PAR', flag: '🇵🇾', fifaRank: 52, groupId: 'B' },
  { id: 'fra', name: 'France', nameZh: '法国', code: 'FRA', flag: '🇫🇷', fifaRank: 2, groupId: 'C' },
  { id: 'ger', name: 'Germany', nameZh: '德国', code: 'GER', flag: '🇩🇪', fifaRank: 16, groupId: 'C' },
  { id: 'esp', name: 'Spain', nameZh: '西班牙', code: 'ESP', flag: '🇪🇸', fifaRank: 8, groupId: 'C' },
  { id: 'por', name: 'Portugal', nameZh: '葡萄牙', code: 'POR', flag: '🇵🇹', fifaRank: 6, groupId: 'C' },
  { id: 'eng', name: 'England', nameZh: '英格兰', code: 'ENG', flag: '🏴󠁧󠁢󠁥󠁮󠁧󠁿', fifaRank: 4, groupId: 'D' },
  { id: 'ned', name: 'Netherlands', nameZh: '荷兰', code: 'NED', flag: '🇳🇱', fifaRank: 7, groupId: 'D' },
  { id: 'bel', name: 'Belgium', nameZh: '比利时', code: 'BEL', flag: '🇧🇪', fifaRank: 3, groupId: 'D' },
  { id: 'ita', name: 'Italy', nameZh: '意大利', code: 'ITA', flag: '🇮🇹', fifaRank: 9, groupId: 'D' },
  { id: 'jpn', name: 'Japan', nameZh: '日本', code: 'JPN', flag: '🇯🇵', fifaRank: 18, groupId: 'E' },
  { id: 'kor', name: 'South Korea', nameZh: '韩国', code: 'KOR', flag: '🇰🇷', fifaRank: 23, groupId: 'E' },
  { id: 'aus', name: 'Australia', nameZh: '澳大利亚', code: 'AUS', flag: '🇦🇺', fifaRank: 24, groupId: 'E' },
  { id: 'sau', name: 'Saudi Arabia', nameZh: '沙特', code: 'SAU', flag: '🇸🇦', fifaRank: 56, groupId: 'E' },
  { id: 'uru', name: 'Uruguay', nameZh: '乌拉圭', code: 'URU', flag: '🇺🇾', fifaRank: 15, groupId: 'F' },
  { id: 'chi', name: 'Chile', nameZh: '智利', code: 'CHI', flag: '🇨🇱', fifaRank: 42, groupId: 'F' },
  { id: 'irn', name: 'Iran', nameZh: '伊朗', code: 'IRN', flag: '🇮🇷', fifaRank: 20, groupId: 'F' },
  { id: 'qat', name: 'Qatar', nameZh: '卡塔尔', code: 'QAT', flag: '🇶🇦', fifaRank: 37, groupId: 'F' },
];

export const teamMap = Object.fromEntries(TEAMS.map((t) => [t.id, t])) as Record<string, Team>;

export function getTeam(id: string): Team {
  return teamMap[id] ?? { id, name: id, code: id.toUpperCase(), flag: '🏳️' };
}
