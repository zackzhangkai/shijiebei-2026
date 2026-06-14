# 2026 美加墨世界杯 — 项目架构设计（Step 1）

## 赛制要点（2026 新规）

| 维度 | 规则 |
|------|------|
| 参赛队 | 48 支 |
| 小组赛 | 12 组（A–L），每组 4 队 |
| 小组赛出线 | 每组前 2 名 + **成绩最好的 8 个小组第三** → 共 32 强 |
| 淘汰赛 | Round of 32 → R16 → QF → SF → 3rd Place → Final |
| 总场次 | 104 场（48 组内 72 + 淘汰赛 32） |

---

## 技术栈

- **框架**: Next.js 15 (App Router) + TypeScript
- **样式**: Tailwind CSS v4
- **图标**: Lucide React
- **动画**: Framer Motion
- **图表**: Recharts（统计对比条）+ 自研 Canvas/SVG（淘汰赛树、比赛时间轴）
- **数据**: Route Handlers + 内存/文件 Mock → 后期可接真实 API / SSE

---

## 目录结构

```
shijiebei/
├── app/                              # Next.js App Router
│   ├── layout.tsx                    # 根布局（字体、主题、全局导航）
│   ├── page.tsx                      # Dashboard：今日/即时比赛滚动卡片
│   ├── globals.css                   # Tailwind + 设计 token（WC2026 主题色）
│   │
│   ├── groups/
│   │   └── page.tsx                  # 12 组积分榜总览
│   │
│   ├── third-place/
│   │   └── page.tsx                  # 「成绩最好的 8 个小组第三」动态排名
│   │
│   ├── knockout/
│   │   └── page.tsx                  # 32 强淘汰赛树状图
│   │
│   ├── match/
│   │   └── [matchId]/
│   │       └── page.tsx              # 单场比赛详情 + 进程时间轴
│   │
│   └── api/                          # Route Handlers（数据层入口）
│       ├── matches/
│       │   ├── route.ts              # GET 比赛列表（支持 ?status=live&date=）
│       │   └── [matchId]/
│       │       └── route.ts          # GET 单场比赛详情 + 事件流
│       ├── standings/
│       │   └── route.ts              # GET 12 组积分榜
│       ├── third-place/
│       │   └── route.ts              # GET 12 个小组第三横向排名
│       ├── knockout/
│       │   └── route.ts              # GET 淘汰赛 bracket 树
│       └── stream/
│           └── route.ts              # SSE：推送 live 比分/事件更新（可选）
│
├── components/                       # UI 组件（Step 2+ 逐步实现）
│   ├── layout/
│   │   ├── Header.tsx
│   │   ├── NavTabs.tsx
│   │   └── Footer.tsx
│   │
│   ├── dashboard/
│   │   ├── MatchCard.tsx             # 单场卡片（Scheduled / Live / Finished）
│   │   ├── MatchCardList.tsx         # 横向滚动列表
│   │   ├── LiveBadge.tsx             # 闪烁 LIVE 标签
│   │   └── MatchStatusBadge.tsx
│   │
│   ├── groups/
│   │   ├── GroupStandingsTable.tsx   # 单组积分榜
│   │   ├── GroupGrid.tsx             # 12 组网格布局
│   │   └── StandingRow.tsx           # 单行（含晋级/淘汰态）
│   │
│   ├── third-place/
│   │   ├── ThirdPlaceRanking.tsx     # 12 队横向排名条
│   │   └── QualificationCutoff.tsx   # 第 8 名 cutoff 线可视化
│   │
│   ├── knockout/
│   │   ├── KnockoutBracket.tsx       # 树状图容器
│   │   ├── BracketRound.tsx          # 单轮（R32 / R16 / …）
│   │   ├── BracketMatchNode.tsx      # 节点（可点击高亮路径）
│   │   └── BracketConnector.tsx      # 连线 SVG
│   │
│   ├── match-detail/
│   │   ├── MatchTimeline.tsx         # 0–90+ 分钟事件时间轴
│   │   ├── MatchEventIcon.tsx        # 进球/黄牌/换人/VAR 图标
│   │   ├── MatchStatsBars.tsx        # 控球/射门等对比条
│   │   └── MatchHeader.tsx           # 比分 + 状态 + 场馆
│   │
│   └── ui/                           # 通用原子组件
│       ├── Flag.tsx                  # 国旗 emoji / SVG
│       ├── ScoreDisplay.tsx
│       ├── ProgressBar.tsx
│       └── Skeleton.tsx
│
├── lib/                              # 纯逻辑（无 React 依赖）
│   ├── standings/
│   │   ├── calculateGroupStandings.ts    # 根据赛果计算 W/D/L/GD/PTS
│   │   └── rankThirdPlaceTeams.ts        # 12 个小组第三跨组排名算法
│   ├── knockout/
│   │   ├── buildBracket.ts               # 从出线结果构建 32 强对阵树
│   │   └── highlightPath.ts              # 点击节点时计算高亮路径
│   ├── match/
│   │   ├── formatMatchTime.ts            # 「下半场 74'」等文案
│   │   └── aggregateScore.ts             # 含 AET / PEN 的最终比分
│   └── api/
│       └── fetcher.ts                    # 客户端 SWR/fetch 封装
│
├── data/                             # Mock 数据 & 种子（与 UI 解耦）
│   ├── mock/
│   │   ├── teams.ts                  # 48 支球队基础信息
│   │   ├── groups.ts                 # A–L 分组配置
│   │   ├── matches.ts                # 104 场比赛骨架
│   │   ├── standings.ts              # 积分榜快照
│   │   ├── knockout.ts               # 淘汰赛树快照
│   │   └── events.ts                 # 比赛事件流（按 matchId 索引）
│   └── providers/
│       └── mockDataProvider.ts       # 实现 DataProvider 接口，供 API 调用
│
├── types/                            # ★ 核心 TypeScript 定义（Step 1 交付）
│   ├── index.ts                      # barrel export
│   ├── team.ts
│   ├── match.ts
│   ├── standing.ts
│   ├── knockout.ts
│   ├── event.ts
│   └── tournament.ts
│
├── hooks/                            # React Hooks（Step 2+）
│   ├── useMatches.ts
│   ├── useStandings.ts
│   ├── useKnockoutBracket.ts
│   ├── useMatchEvents.ts
│   └── useLivePolling.ts             # 轮询 / SSE 订阅
│
├── config/
│   └── tournament.ts                 # 常量：组名、阶段枚举、Third-place 规则权重
│
├── public/
│   └── flags/                        # 可选：本地 SVG 国旗资源
│
├── docs/
│   └── ARCHITECTURE.md               # 本文件
│
├── package.json
├── tsconfig.json
├── next.config.ts
├── tailwind.config.ts
└── README.md
```

---

## 数据流架构

```
┌─────────────┐     ┌──────────────────┐     ┌─────────────────┐
│ data/mock/* │ ──► │ mockDataProvider │ ──► │ app/api/*       │
└─────────────┘     └──────────────────┘     └────────┬────────┘
                                                        │
                     ┌──────────────────┐               │ JSON
                     │ lib/standings/*  │ ◄─────────────┤
                     │ lib/knockout/*   │               │
                     └──────────────────┘               ▼
                                              ┌─────────────────┐
                                              │ hooks + pages   │
                                              │ components      │
                                              └─────────────────┘
```

**原则**：
1. UI 组件只消费 `types/` 中的接口，不直接读 mock 文件。
2. 积分榜、小组第三排名等**衍生数据**在 `lib/` 计算，mock 只提供原始赛果。
3. 后期替换真实数据源时，只需实现新的 `DataProvider`，API 路由签名不变。

---

## 路由规划

| 路径 | 页面 | 说明 |
|------|------|------|
| `/` | Dashboard | 今日/即时比赛卡片流 |
| `/groups` | 小组赛 | 12 组积分榜 |
| `/third-place` | 小组第三排名 | 8 席争夺可视化 |
| `/knockout` | 淘汰赛 | 32 强树状图 |
| `/match/[matchId]` | 比赛详情 | 时间轴 + 统计 |

---

## API 契约（预览）

| Method | Path | Query | Response |
|--------|------|-------|----------|
| GET | `/api/matches` | `date`, `status`, `group`, `stage` | `MatchSummary[]` |
| GET | `/api/matches/[id]` | — | `MatchDetail` |
| GET | `/api/standings` | `group?` | `GroupStandings[]` |
| GET | `/api/third-place` | — | `ThirdPlaceRanking` |
| GET | `/api/knockout` | — | `KnockoutBracket` |
| GET | `/api/stream` | — | SSE `LiveUpdate` events |

---

## 实现顺序（Step 2 起，待确认）

1. **Scaffold** — `create-next-app` + Tailwind + 依赖安装
2. **Dashboard** — `MatchCard` + 三种状态 + API `/api/matches`
3. **Groups** — 积分榜计算 + `GroupGrid`
4. **Third Place** — 跨组排名 UI + cutoff 线
5. **Knockout** — Bracket 树 + 路径高亮
6. **Match Detail** — 时间轴 + 统计条 + Canvas/SVG
7. **Live** — SSE 或轮询模拟实时更新

---

## 设计 Token（预留）

```css
--wc-primary:    #006847;  /* 世界杯绿 */
--wc-accent:     #CE1126;  /* 直播红 */
--wc-gold:       #FFD700;  /* 冠军/晋级 */
--wc-live-pulse: animate-pulse + ring-red-500;
```
