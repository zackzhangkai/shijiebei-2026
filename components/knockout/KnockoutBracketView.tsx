'use client';

import { useState, useCallback } from 'react';
import Link from 'next/link';
import type { KnockoutBracket, BracketMatchNode } from '@/types';

function collectPath(
  nodeId: string,
  nodeMap: Map<string, BracketMatchNode>,
  direction: 'forward' | 'backward',
): string[] {
  const ids: string[] = [];
  let current = nodeMap.get(nodeId);
  if (!current) return ids;

  if (direction === 'forward') {
    while (current?.nextMatchId) {
      ids.push(current.nextMatchId);
      current = nodeMap.get(current.nextMatchId);
    }
  } else {
    const queue = [...(current.previousMatchIds ?? [])];
    const visited = new Set<string>();
    while (queue.length) {
      const id = queue.shift()!;
      if (visited.has(id)) continue;
      visited.add(id);
      ids.push(id);
      const prev = nodeMap.get(id);
      if (prev?.previousMatchIds) queue.push(...prev.previousMatchIds);
    }
  }
  return ids;
}

export function KnockoutBracketView({ bracket }: { bracket: KnockoutBracket }) {
  const [selectedId, setSelectedId] = useState<string | null>(null);

  const nodeMap = new Map<string, BracketMatchNode>();
  for (const round of bracket.rounds) {
    for (const node of round.matches) nodeMap.set(node.id, node);
  }

  const highlightIds = new Set<string>();
  if (selectedId) {
    highlightIds.add(selectedId);
    collectPath(selectedId, nodeMap, 'forward').forEach((id) => highlightIds.add(id));
    collectPath(selectedId, nodeMap, 'backward').forEach((id) => highlightIds.add(id));
  }

  const handleSelect = useCallback((id: string) => {
    setSelectedId((prev) => (prev === id ? null : id));
  }, []);

  return (
    <div className="overflow-x-auto pb-4">
      <div className="flex min-w-max gap-6">
        {bracket.rounds.map((round) => (
          <div key={round.stage} className="flex w-44 flex-col gap-3">
            <h3 className="text-center text-xs font-bold uppercase tracking-wider text-wc-gold">
              {round.label}
            </h3>
            <div className="flex flex-1 flex-col justify-around gap-3">
              {round.matches.map((node) => {
                const highlighted = !selectedId || highlightIds.has(node.id);
                const dimmed = selectedId && !highlightIds.has(node.id);
                const m = node.match;

                return (
                  <button
                    key={node.id}
                    type="button"
                    onClick={() => handleSelect(node.id)}
                    className={`rounded-xl border p-3 text-left transition-all ${
                      selectedId === node.id
                        ? 'border-wc-gold bg-wc-gold/10 ring-1 ring-wc-gold'
                        : highlighted
                          ? 'border-wc-green/40 bg-wc-surface hover:border-wc-green'
                          : 'border-wc-border/30 bg-wc-surface/40 opacity-30'
                    } ${dimmed ? 'opacity-20' : ''}`}
                  >
                    {m ? (
                      <Link
                        href={`/match/?id=${encodeURIComponent(m.id)}`}
                        onClick={(e) => e.stopPropagation()}
                        className="block space-y-1"
                      >
                        <MiniTeam flag={m.home.team.flag} name={m.home.team.nameZh ?? m.home.team.name} score={m.home.score} />
                        <MiniTeam flag={m.away.team.flag} name={m.away.team.nameZh ?? m.away.team.name} score={m.away.score} />
                      </Link>
                    ) : (
                      <div className="space-y-1 text-xs text-emerald-400/40">
                        <p>{formatSource(node.homeSource)}</p>
                        <p className="text-emerald-400/20">vs</p>
                        <p>{formatSource(node.awaySource)}</p>
                      </div>
                    )}
                  </button>
                );
              })}
            </div>
          </div>
        ))}
      </div>
      {selectedId && (
        <p className="mt-4 text-center text-xs text-emerald-400/50">
          点击节点高亮晋级路径 · 再次点击取消
        </p>
      )}
    </div>
  );
}

function MiniTeam({ flag, name, score }: { flag: string; name: string; score: number }) {
  return (
    <div className="flex items-center justify-between text-xs">
      <span><span className="mr-1">{flag}</span>{name}</span>
      <span className="font-bold tabular-nums">{score}</span>
    </div>
  );
}

function formatSource(source?: BracketMatchNode['homeSource']): string {
  if (!source) return 'TBD';
  switch (source.type) {
    case 'group_winner': return `1st Gr.${source.groupId}`;
    case 'group_runner_up': return `2nd Gr.${source.groupId}`;
    case 'best_third': return `3rd Gr.${source.groupId}`;
    case 'winner': return `W ${source.matchId}`;
    default: return 'TBD';
  }
}
