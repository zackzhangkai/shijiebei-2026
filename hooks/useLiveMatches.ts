'use client';

import { useCallback, useEffect, useState } from 'react';
import type { MatchSummary } from '@/types';
import { LIVE_POLL_INTERVAL_MS } from '@/config/tournament';

interface MatchesResponse {
  matches: MatchSummary[];
  updatedAt: string;
  error?: string;
}

export function useLiveMatches(scope: 'today' | 'all' = 'today') {
  const [matches, setMatches] = useState<MatchSummary[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [updatedAt, setUpdatedAt] = useState<string | null>(null);

  const fetchMatches = useCallback(async () => {
    try {
      const res = await fetch(`/api/matches?scope=${scope}`, { cache: 'no-store' });
      const data: MatchesResponse = await res.json();
      if (data.matches?.length) {
        setMatches(data.matches);
        setError(null);
      } else if (data.error) {
        setError(data.error);
      }
      setUpdatedAt(data.updatedAt ?? new Date().toISOString());
    } catch (e) {
      setError(e instanceof Error ? e.message : '加载失败');
    } finally {
      setLoading(false);
    }
  }, [scope]);

  useEffect(() => {
    fetchMatches();
    const timer = setInterval(fetchMatches, LIVE_POLL_INTERVAL_MS);
    return () => clearInterval(timer);
  }, [fetchMatches]);

  return { matches, loading, error, updatedAt, refresh: fetchMatches };
}

export function useMatchDetail(matchId: string | null) {
  const [match, setMatch] = useState<import('@/types').MatchDetail | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchMatch = useCallback(async () => {
    if (!matchId) return;
    try {
      const res = await fetch(`/api/match?matchId=${encodeURIComponent(matchId)}`, { cache: 'no-store' });
      if (!res.ok) throw new Error('比赛未找到');
      setMatch(await res.json());
      setError(null);
    } catch (e) {
      setError(e instanceof Error ? e.message : '加载失败');
    } finally {
      setLoading(false);
    }
  }, [matchId]);

  useEffect(() => {
    fetchMatch();
    const timer = setInterval(fetchMatch, LIVE_POLL_INTERVAL_MS);
    return () => clearInterval(timer);
  }, [fetchMatch]);

  return { match, loading, error, refresh: fetchMatch };
}
