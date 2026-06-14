import { mockDataProvider } from '@/data/providers/mockDataProvider';
import { ThirdPlaceRankingView } from '@/components/third-place/ThirdPlaceRankingView';

export default async function ThirdPlacePage() {
  const ranking = await mockDataProvider.getThirdPlaceRanking();

  return (
    <div>
      <h1 className="mb-2 font-[family-name:var(--font-display)] text-3xl font-bold">小组第三排名</h1>
      <p className="mb-8 text-emerald-300/60">12 进 8 · 动态追踪最好的小组第三晋级 32 强</p>
      <ThirdPlaceRankingView ranking={ranking} />
    </div>
  );
}
