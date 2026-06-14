import { mockDataProvider } from '@/data/providers/mockDataProvider';
import { GroupStandingsTable } from '@/components/groups/GroupStandingsTable';

export default async function GroupsPage() {
  const standings = await mockDataProvider.getStandings();

  return (
    <div>
      <h1 className="mb-2 font-[family-name:var(--font-display)] text-3xl font-bold">小组赛积分榜</h1>
      <p className="mb-8 text-emerald-300/60">12 组 · 每组前 2 名直接晋级 · 第 3 名进入跨组排名争夺 8 个 32 强席位</p>
      <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
        {standings.filter((g) => g.rows.length > 0).map((g) => (
          <GroupStandingsTable key={g.groupId} group={g} />
        ))}
      </div>
    </div>
  );
}
