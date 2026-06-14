'use client';

import { useCallback, useEffect, useMemo, useState } from 'react';
import type { MatchSummary } from '@/types';
import { getBeijingDateStr } from '@/lib/date/beijingDate';

interface ScheduleResponse {
  matches: MatchSummary[];
  dates?: string[];
  updatedAt?: string;
  error?: string;
}

export function useSchedule(scope: 'upcoming' | 'all' = 'upcoming', dateFilter?: string | null) {
  const [matches, setMatches] = useState<MatchSummary[]>([]);
  const [dates, setDates] = useState<string[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [updatedAt, setUpdatedAt] = useState<string | null>(null);

  const fetchSchedule = useCallback(async () => {
    try {
      const params = new URLSearchParams({ scope });
      if (dateFilter) params.set('date', dateFilter);
      const res = await fetch(`/api/matches?${params}`, { cache: 'no-store' });
      const data: ScheduleResponse = await res.json();
      if (data.matches) {
        setMatches(data.matches);
        setDates(data.dates ?? []);
        setError(data.error ?? null);
      }
      setUpdatedAt(data.updatedAt ?? new Date().toISOString());
    } catch (e) {
      setError(e instanceof Error ? e.message : '加载失败');
    } finally {
      setLoading(false);
    }
  }, [scope, dateFilter]);

  useEffect(() => {
    fetchSchedule();
  }, [fetchSchedule]);

  return { matches, dates, loading, error, updatedAt, refresh: fetchSchedule };
}

export function groupMatchesByDate(matches: MatchSummary[]): Map<string, MatchSummary[]> {
  const map = new Map<string, MatchSummary[]>();
  for (const m of matches) {
    // ✅ 关键修复：使用北京时间（Asia/Shanghai）的自然日作为分组 key
    // 而不是直接截取 kickoffTime（UTC 时间）的日期部分。
    // 例如：UTC 时间 2026-06-13T22:00:00Z 对应北京时间 2026-06-14 06:00，
    // 应该被分到 "2026-06-14" 这一组，而不是 "2026-06-13"。
    const dateKey = getBeijingDateStr(m.kickoffTime);
    if (!map.has(dateKey)) map.set(dateKey, []);
    map.get(dateKey)!.push(m);
  }
  for (const [, list] of map) {
    list.sort((a, b) => a.kickoffTime.localeCompare(b.kickoffTime));
  }
  return new Map([...map.entries()].sort(([a], [b]) => a.localeCompare(b)));
}

export function useGroupedSchedule(scope: 'upcoming' | 'all' = 'upcoming', dateFilter?: string | null) {
  const result = useSchedule(scope, dateFilter);
  const grouped = useMemo(() => groupMatchesByDate(result.matches), [result.matches]);
  return { ...result, grouped };
}
