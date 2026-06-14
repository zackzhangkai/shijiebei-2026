'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { Trophy } from 'lucide-react';

const NAV = [
  { href: '/', label: 'Dashboard' },
  { href: '/schedule/', label: '赛程' },
  { href: '/groups/', label: '积分榜' },
  { href: '/third-place/', label: '小组第三' },
  { href: '/knockout/', label: '淘汰赛' },
];

export function Header() {
  const pathname = usePathname();

  return (
    <header className="sticky top-0 z-50 border-b border-wc-border bg-wc-bg/90 backdrop-blur-md">
      <div className="mx-auto flex max-w-7xl items-center justify-between px-4 py-4">
        <Link href="/" className="flex items-center gap-2">
          <Trophy className="h-6 w-6 text-wc-gold" />
          <span className="font-[family-name:var(--font-display)] text-lg font-bold tracking-tight text-white">
            WC 2026
          </span>
          <span className="hidden text-xs text-emerald-400/70 sm:inline">美加墨 · 48 队 · 104 场</span>
        </Link>
        <nav className="flex gap-1">
          {NAV.map(({ href, label }) => {
            const active = pathname === href || pathname === href.replace(/\/$/, '');
            return (
              <Link
                key={href}
                href={href}
                className={`rounded-lg px-3 py-1.5 text-sm transition-colors ${
                  active
                    ? 'bg-wc-green text-white'
                    : 'text-emerald-200/60 hover:bg-wc-surface hover:text-white'
                }`}
              >
                {label}
              </Link>
            );
          })}
        </nav>
      </div>
    </header>
  );
}
