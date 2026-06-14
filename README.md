# 世界杯 2026 · FIFA World Cup Tracker

2026 美加墨世界杯赛事数据可视化与实时追踪网站。

## 功能

- **Dashboard** — 即时 / 未开赛 / 已完赛比赛卡片流
- **积分榜** — 12 组 (A–L) 实时积分、净胜球计算
- **小组第三** — 12 进 8 跨组排名与晋级线
- **淘汰赛** — Round of 32 → Final 树状图，路径高亮
- **比赛详情** — 0–90+ 分钟事件时间轴 + 技术统计对比

## 技术栈

Next.js 15 · Tailwind CSS 4 · Framer Motion · Recharts · TypeScript

## 本地开发

```bash
npm install
npm run dev
```

## 构建（Cloudflare Pages 静态导出）

```bash
npm run build
# 输出目录: out/
```

## 赛制

- 48 支球队 · 12 小组 · 104 场比赛
- 每组前 2 + 最好的 8 个小组第三 → 32 强

## License

MIT
