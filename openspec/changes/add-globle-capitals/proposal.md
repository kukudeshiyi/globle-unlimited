# Proposal

## Why

`globle capitals` 的主要搜索意图是直接玩每日首都猜谜。新增专用页面，让玩家使用城市之间的距离和地球上的线索找出当天的首都，同时沿用首页熟悉的游戏界面。

## What Changes

- 在 `/globle-capitals/` 提供每日首都挑战。每天一题，单题可持续提交不同的有效猜测，猜中即完成。
- 复用首页的顶栏、帮助、设置、个人统计与分享体验。首都题的进度和战绩独立保存。
- 在地球下方提供默认折叠的首字母提示、今日答案和昨日答案，使用本站 Capitals 题序。
- 两个游戏页在玩法正文上方通过 `Explore More` 卡片互链。
- 为新页定义独立的 TDH、英文玩法正文、FAQ、社交分享元数据和索引规则。玩法、提示和答案入口集中在同一路径。

## Capabilities

### New Capabilities

- `capitals-search-landing` 定义独立站内页面的搜索意图、精确上线文案及索引验收。

### Modified Capabilities

## Impact

游戏与 UI 的方案在 `design.md`。Capitals 独立成页，正文集中说明首都玩法、每日题与提示答案入口。两页的互链位于游戏区和正文之间。
