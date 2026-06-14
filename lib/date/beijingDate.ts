/**
 * 北京时间（Asia/Shanghai, UTC+8）相关工具函数
 *
 * 设计原则：所有日期字符串（YYYY-MM-DD）的计算和比较，
 * 必须以北京时间的自然日（00:00 - 23:59）为边界。
 * 服务器（Cloudflare Pages / Vercel）运行在 UTC 环境，
 * 绝不能依赖本地时区的 Date 方法（getFullYear / getMonth / getDate）。
 */

const BEIJING_TIME_ZONE = 'Asia/Shanghai';

/**
 * 将任意 ISO 时间字符串转换为北京时间的日期字符串（YYYY-MM-DD）。
 * 这是分组和日期比较的核心函数，确保按北京时间自然日边界划分。
 *
 * @param iso - ISO 8601 时间字符串（UTC 或带时区偏移）
 * @returns 北京时间日期，例如 "2026-06-14"
 */
export function getBeijingDateStr(iso: string): string {
  const d = new Date(iso);
  // 使用 Intl.DateTimeFormat 显式指定时区，
  // 避免运行环境（服务器 UTC / 客户端本地时区）导致的日期漂移。
  const parts = new Intl.DateTimeFormat('en-CA', {
    timeZone: BEIJING_TIME_ZONE,
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  }).formatToParts(d);

  const year = parts.find((p) => p.type === 'year')?.value;
  const month = parts.find((p) => p.type === 'month')?.value;
  const day = parts.find((p) => p.type === 'day')?.value;

  return `${year}-${month}-${day}`;
}

/**
 * 获取"今天"的北京时间日期字符串。
 * 等价于：现在这个时刻，北京时间是几月几日。
 *
 * @param d - 参考时间点（可选，默认当前时间）
 * @returns 北京时间日期，例如 "2026-06-14"
 */
export function getBeijingTodayStr(d: Date = new Date()): string {
  return getBeijingDateStr(d.toISOString());
}

/**
 * 将北京时间日期字符串（YYYY-MM-DD）格式化为中文日期标题。
 * 无论运行环境是 UTC 还是其他时区，都按北京时间显示年月日和星期。
 *
 * @param dateStr - 北京时间日期（YYYY-MM-DD）
 * @returns 格式化后的中文日期，例如 "2026年6月14日 星期日"
 */
export function formatBeijingDateHeader(dateStr: string): string {
  // 将日期当作北京时间中午 12:00，确保跨时区日期不会偏移
  const d = new Date(dateStr + 'T12:00:00+08:00');
  return d.toLocaleDateString('zh-CN', {
    timeZone: BEIJING_TIME_ZONE,
    year: 'numeric',
    month: 'long',
    day: 'numeric',
    weekday: 'long',
  });
}

/**
 * 将北京时间日期字符串格式化为简短日期（月日 + 周几）。
 * 用于日期筛选芯片等紧凑显示场景。
 */
export function formatBeijingShortDate(dateStr: string): string {
  const d = new Date(dateStr + 'T12:00:00+08:00');
  return d.toLocaleDateString('zh-CN', {
    timeZone: BEIJING_TIME_ZONE,
    month: 'numeric',
    day: 'numeric',
    weekday: 'short',
  });
}
