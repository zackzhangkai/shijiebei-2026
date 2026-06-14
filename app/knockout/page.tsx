import { mockDataProvider } from '@/data/providers/mockDataProvider';
import { KnockoutBracketView } from '@/components/knockout/KnockoutBracketView';

export default async function KnockoutPage() {
  const bracket = await mockDataProvider.getKnockoutBracket();

  return (
    <div>
      <h1 className="mb-2 font-[family-name:var(--font-display)] text-3xl font-bold">淘汰赛对阵</h1>
      <p className="mb-8 text-emerald-300/60">Round of 32 → Final · 点击节点高亮晋级路径</p>
      <KnockoutBracketView bracket={bracket} />
    </div>
  );
}
