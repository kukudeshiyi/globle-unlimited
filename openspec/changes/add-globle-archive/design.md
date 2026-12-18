# Design

## Context

Country 首页提供当日本地日期谜题；Practice 提供随机练习局。Archive 承接过去日期的谜题回玩/答案查询意图。用户已确认参考竞品的关键交互：每个 archive 日期单独持久化进度，重访可继续；完成后可 Play again。此页面不是另一套游戏，游玩界面应沿用 Country。

## Goals / Non-Goals

- 按日期查找、查看答案并游玩已支持的过去 Country 谜题。
- 游玩状态按归档日期隔离并本地保存，重进直接恢复；完成后可重玩。
- 视觉和游戏操作沿用 Country；归档页只增加日期上下文、返回归档入口与自身品牌。
- 明确服务 `globle archive` 搜索意图，SEO 文案自然、可见且符合现行 On-Page SEO 指南。
- 不变更 Country 每日选题、当地日切换、每日存档与每日统计；不将 Archive 猜测写入每日战绩或 Practice 战绩。
- 不实现服务器端用户档案、跨设备同步、练习模式入口替代或 archive 全局排行榜。

## Decisions

### 页面信息架构与导航

- 正式路径为 `/globle-archive/`。默认显示日期查找与近期列表；明确点击 `Play` 后在同一页面挂载游戏并写入 `?date=YYYY-MM-DD`，不新增日期级页面。
- 顶栏品牌使用唯一 H1 `Globle Archive`，禁止显示 `Globle Unlimited` 字标。归档游戏状态显示明确的 `Archived puzzle` 与所选日期，并有 `Back to archive`；不额外重复 H1。
- 归档列表的操作文案统一为 `Play`，即使该日期已有进度也不改成 `Continue`。点击后程序自行恢复该日期存档；无可用存档则以该日期谜题开始。
- 默认最近 7 个历史日（本地昨天起、倒序、不含今天）；不自动打开一局。V1 只做精确日期查找，不做月份分页。日期选择器可选择或键入完整日期，`Find puzzle` 只显示单日结果，查找更早日期不会清掉近期列表。
- 查找范围不是 7 天，而是固定下限 `1970-01-01` 至设备本地昨天，含两端。依据当前 `answerForDay` 的现有日期映射，`1970-01-01` 是在不修改索引计算的前提下能够稳定返回有效国家的最早日期。Archive 即时计算所选日期的答案，不声称保存了逐日历史快照。范围常量供静态 FAQ、日期选择器的 `min`、客户端限制和 URL 校验共同使用。
- 归档列表视图进入或恢复焦点时以设备当地日重新检查范围，使用日历日运算覆盖夏令时、跨年及闰日；不替换已打开的归档局。今天留给每日挑战。
- 列表和查找结果默认不露答案；`Show answer` 是独立操作，可用 `Hide answer` 收起，不启动游戏、不改存档。只有 `Play` 才进入对应日期游戏。
- `Explore More` 放在主要交互之后、玩法正文之前。Archive 显示 Daily challenge、Globle Practice、Globle Capitals 三张卡；现有三页各在原区域末尾追加 Globle Archive 卡。不改其他卡片或首页顶部入口。

### 游戏 UI、设置与结果隔离

- 归档游戏采用 Country 的现有游戏组合和顺序：紧凑顶栏/帮助/设置、猜测输入与联想、地球、线索与提示/答案操作、猜测列表及胜利状态。尺寸、宽度、间距、响应式断点、地图比例、按钮/缩放控件和移动端行为均以 Country 为准。
- 将选中日期作为游戏会话的题目日期和答案输入到复用逻辑；地图、颜色/距离反馈、输入校验、猜测呈现、hint/reveal 和无障碍反馈沿用 Country，不另造 Archive 版游戏组件或风格。
- `Game settings` 沿用 Country 的选项及交互：`Dark theme`、`Colour Blind Mode`、`Rainbow colors`、`Country suggestions`。这些设置偏好与 Country 共用；Archive 中开启/关闭设置不可改变 Country 的谜题状态。两种配色选项同时启用时沿用 Country 已有优先级。
- Archive 不展示 Country 每日统计入口、每日分享结算或午夜刷新提示，也不新增累计战绩；只显示所选日期的局内结果与重玩操作。
- Archive 进度以日期为 key 独立保存在浏览器。保存该日有效猜测，完成状态由猜测和谜底推导；按现有存储恢复能力还原地图标记、距离与反馈。新猜测立即更新对应日期存档。存储不可用时提示与 Country 一致，并允许当前会话继续。
- 同一天反复进入沿用现有日期存档；多个归档日期之间不覆盖。Archive 的猜中结果不得写入或改变 Country 每日 streak、每日 wins、Practice 局数及其统计。设置为共享偏好而数据进度隔离。
- 猜中后的完成状态提供 `Play again`。玩家选择后仅清空当前所选日期的 Archive 猜测并从同一日期谜题重新开始；不改其他日期档案、Country 每日存档或统计。其他日期存档始终保留。
- `Play`、`Show answer` 和 `Play again` 不通过切换到首页来实现；Archive 仍有自己的上下文与页面标题。

### SEO 策略（遵循 `docs/on-page-seo-guidelines.md`）

- 搜索意图为按日期找旧题、看旧答案、重玩旧题。首屏以日期查找为主，辅助正文说明规则，不承担首页今日题或 Practice 随机练习定位。
- **文案唯一来源**：`specs/archive-search-landing/spec.md`。Title、meta description、H1、首屏、日期区、玩法正文、FAQ、卡片锚文本/描述及分享文案均在该 spec 锁定。`globle archive` 优先进入 TDH、URL 和开场；相关短语分布在描述、玩法 H2 和对应 FAQ，不设密度目标，不为插词拆分问题。
- 单一可索引落地页。日期参数只保存游戏状态并指向页面 canonical；正式 sitemap 仅收录规范 URL，Cloudflare Pages 分支部署沿用 Country 的托管 `X-Robots-Tag: noindex`；本地 `npm run preview` 用于验收生产构建，不等同分支部署，不注入 `noindex`。首屏简介、标题、日期区说明、正文/FAQ 和内链为静态 HTML；本地日期数据、游戏和显式答案揭晓由客户端处理。桌面与移动端不删减关键内容。归档游戏与 Country 使用同一渲染组件、容器、断点、地球尺寸和缩放控件，不另加 Archive 游戏断点。

## Risks / Trade-offs

- 必须确保日期答案严格调用 Country 当前同一日期函数，不能重写/偏移每日选题；加入历史日期参数时要回归首页今日答案不变。
- 共用游戏组件需显式注入模式/答案/存储入口，避免 Archive 写入每日题的存档与统计。
- Archive 沿用当前 `answerForDay` 的确定性日期映射，不修改 Country 首页算法，也不把算法结果描述为保存的逐日历史快照。
- 同页切换列表与游戏要支持返回焦点、浏览器后退/刷新以及直接打开带日期 URL 的行为；静态 HTML 初始响应仍须有可索引 Archive 主体文案。
