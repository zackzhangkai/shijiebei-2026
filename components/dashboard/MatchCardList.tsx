'use client';

import { MatchCard } from './MatchCard';
import type { MatchSummary } from '@/types';

interface MatchCardListProps {
  title: string;
  matches: MatchSummary[];
  accent?: 'live' | 'default';
}

export function MatchCardList({ title, matches, accent = 'default' }: MatchCardListProps) {
  if (matches.length === 0) return null;

  return (
    <section className="mb-10">
      <h2
        className={`mb-4 font-[family-name:var(--font-display)] text-xl font-bold ${
          accent === 'live' ? 'text-wc-red' : 'text-white'
        }`}
      >
        {title}
        {accent === 'live' && (
          <span className="ml-2 inline-block h-2 w-2 animate-pulse rounded-full bg-wc-red" />
        )}
      </h2>
      <div className="scrollbar-hide flex gap-4 overflow-x-auto pb-2">
        {matches.map((m) => (
          <MatchCard key={m.id} match={m} />
        ))}
      </div>
    </section>
  );
}
