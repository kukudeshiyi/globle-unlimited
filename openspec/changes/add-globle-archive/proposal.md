# Proposal

## Why

用户希望查找过去日期的 Globle 谜题与答案，并能像每日 Country 游戏一样实际游玩归档题。当前站点没有独立归档页。需要用单独页面承接 `globle archive` 搜索意图，同时保留现有每日挑战与 Practice 的玩法、存档和 SEO 定位。

## What Changes

- 新增 `/globle-archive/` 归档页：默认展示最近 7 个历史日，可精确查找 `1970-01-01` 至本地昨天的 Country 谜题，按需游玩或查看答案。
- 游玩界面复用 Country 游戏现有布局、地图、输入、线索、猜测列表、帮助和设置；页面品牌显示 `Globle Archive`，不显示 `Globle Unlimited`。Archive 不展示或改写 Country 每日统计。
- 按所选日期独立保存归档局进度；从归档列表再次点 `Play` 时自动恢复已有进度，没有存档则开始新局；完成后允许 `Play again` 重开同一天的谜题。
- Archive 与首页、Practice、Capitals 通过各自 `Explore More` 互链，Archive 不显示指向自己的卡片。
- 增加符合 `docs/on-page-seo-guidelines.md` 的独立 TDH、正文、FAQ、可抓取内部链接与索引验收，不改写 Country 的每日选题规则或每日统计。

## Capabilities

### New Capabilities
- `archive-gameplay`: 归档日期选择、游戏体验、日期隔离的本地进度及重玩。
- `archive-search-landing`: Globle Archive 搜索落地页内容、TDH、结构、内链和技术 SEO。

### Modified Capabilities
- 无。首页、Practice 与 Capitals 现有规则不变；仅在其 Explore More 导航中增加指向归档页的入口。

## Impact

- 影响静态页面生成、React 路由/页面挂载、国家游戏状态与日期存储、Explore More 卡片配置、sitemap/SEO 检查。
- Country 每日题答案计算、题目日期、每日存档与统计必须保持原样；Archive 使用所选日期调用相同的既有日期答案逻辑，但使用独立进度键与独立结果范围。
