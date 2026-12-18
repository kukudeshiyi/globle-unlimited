# Archive Search Landing

## ADDED Requirements

### Requirement: Archive 使用专属 TDH 和首屏文案

`/globle-archive/` SHALL 承接按日期找旧题、查看旧答案和回玩旧题的意图，不承担首页今日题或 Practice 随机练习的定位。唯一 H1 兼作 Archive 顶栏名称，在列表和游戏状态都显示 `Globle Archive`。不得在 Archive 顶栏、页脚或分享预览套用 `Globle Unlimited` 的品牌文案。下表英文原文是 Archive 文案的验收标准，不使用同义改写作为验收。首屏在日期操作之前显示简介，不新增营销 Hero。

关键词按大小写不敏感的精确短语核对，不要求词频。不将 `globle unlimited`、`globle practice`、`globle unblocked` 或网址导航词作为本页优化目标；相关产品名可以出现在对应的内链卡片中。

#### Scenario: 检查首屏和 TDH

- **WHEN** 读取初始正式 HTML 或禁用 JavaScript 打开 Archive
- **THEN** 初始 HTML 包含唯一 title、description、H1 和完整首屏简介；日期查找没有被长篇正文或卡片挡住，并通过以下文案与关键词落点验收。

| 位置 | 英文文案 |
|---|---|
| Title | `Globle Archive: Past Puzzles and Answers` |
| Meta description | `Browse the Globle archive by date to find past answers, replay earlier country puzzles, and revisit past daily challenges.` |
| H1 / 顶栏 | `Globle Archive` |
| 首屏简介 | `Browse the Globle archive for earlier country puzzles. Choose a date to play or reveal the answer.` |
| 页脚显示名称 | `Globle Archive`（沿用现有版权格式与年份规则） |

| 短语 | 自然落点 |
|---|---|
| `globle archive`（主词） | URL `globle-archive`、Title、meta description、H1、开场首句 |
| `globle archive by date` | Meta description |
| `past globle puzzles` / `play past globle puzzles` | 玩法说明 H2 |
| `globle answers by date` | 对应的 FAQ H3 |

### Requirement: 日期查找、状态和归档操作文案

日期区及归档游戏 SHALL 使用下列可见英文文案。`{start}`、`{end}`、`{date}` 替换为对应日期，`{country}` 替换为该题的国家名称，不显示花括号。起止日期、列表、查询结果和游戏日期统一显示英文全月名、日、四位年份（例如 `December 16, 2026`）；日期输入可使用浏览器原生显示格式。

初始静态 HTML SHALL 包含日期区 H2、说明、表单标签和禁用 JavaScript 提示；依赖本地时间、存档或用户操作的数据由客户端显示。首屏和日期列表默认不泄露答案。游戏内部的通用控件文案沿用 Country；不得保留首页专属的“午夜刷新以开始新题”或“查看每日统计”完成提示。

#### Scenario: 从归档列表或查询结果进入游戏

- **WHEN** 玩家找到一个历史日期，其中可能已有进度
- **THEN** 操作仍显示 `Play`，进入后才恢复对应存档或开始新局，并显示 `Archived puzzle: {date}`

#### Scenario: 验收日期区域的英文文案

- **WHEN** 检查日期查找、日期范围、状态反馈及游戏上下文
- **THEN** 使用下表对应的可见英文原文

| 位置或状态 | 英文文案 |
|---|---|
| 日期查找 H2 | `Find a Globle Puzzle by Date` |
| 日期输入标签 / 查询按钮 | `Puzzle date` / `Find puzzle` |
| 日期范围说明 | `Available dates: {start} to {end}.` |
| 近期列表 H2 / 说明 | `Recent Globle Puzzles` / `Browse the latest seven archived puzzles, or use the date picker to find another date.` |
| 查询结果日期标识 | `Puzzle for {date}` |
| 选日期为空或无效 | `Enter a valid date.` |
| 日期不在归档范围内（包括今天和未来） | `Choose a date from {start} to {end}.` |
| 无可用历史日期 | `No archived puzzles are available yet.` |
| 日期行和查询结果的操作 | `Play` / `Show answer`；答案显示后切换为 `Hide answer` |
| 展开答案 | `Answer: {country}` |
| 游戏日期标识 / 返回 / 完成后重开 | `Archived puzzle: {date}` / `Back to archive` / `Play again` |
| 禁用 JavaScript 提示 | `Enable JavaScript to look up or play an archived puzzle.` |

### Requirement: 玩法说明和 FAQ 使用完整的静态文案

下列文案 SHALL 在主要交互之后纳入初始静态 HTML；正文使用 H2，FAQ 问题是其下的 H3，答案紧跟问题直接可读，不靠点击展开或客户端加载。下列 `{start}` 由归档范围配置在构建时格式化为英文日期。当前 `{start}` 必须渲染为 `January 1, 1970`，不在静态文案硬编码会随设备时区变动的“昨天”的具体日期。

#### Scenario: 用户和抓取器读取归档说明

- **WHEN** 在初始 HTML 中检查正文和 FAQ
- **THEN** 日期范围、如何玩、如何按日期查看答案、进度保存和重玩范围均有清楚、无重复 FAQ 的说明；所有承诺与玩法规格相符

**H2:** `How to Play Past Globle Puzzles`

The section SHALL include this paragraph before the steps:

`Choose any date in the archive to revisit its country puzzle. The game uses the globe, country search, distance feedback, and guess list that make each round easy to follow. Start with a country you know, then use the warmer and colder feedback to decide where to search next. A guess closer to the answer appears warmer, while a distant guess appears colder. The map and list keep previous attempts visible, so you can compare guesses and narrow the mystery country without a guess limit. If you only need the result, use Show answer from the date list or inside the puzzle. Returning to a date restores its saved guesses on this device, and Play again lets you restart that date when you want another attempt.`

The ordered steps SHALL use the following text:

1. `Choose a date from the Globle Archive to open that day’s puzzle. Select a recent date or use the date picker to find an older archived puzzle.`
2. `Play the puzzle by selecting a country on the globe or searching for one by name. Each guess stays in your list and gives color and distance clues about how close you are to the mystery country.`
3. `Review or replay the puzzle after you find the answer. Use Show answer when you are ready, then select Play again to clear that date’s guesses and start another attempt.`

**H2:** `Globle Archive FAQ`

| H3 | 直接回答 |
|---|---|
| `Which dates does the Globle Archive cover?` | `The Globle Archive covers this site's daily country puzzles from January 1, 1970 through yesterday, based on your device's local date.` |
| `Can I find Globle answers by date?` | `Yes. Find a date and select Show answer to see the mystery country without opening the game or changing your guesses.` |
| `Can I continue or replay an archived puzzle?` | `Yes. Returning to a date restores the guesses you made there on this device. After you finish, select Play again to clear that date’s guesses and start another attempt. Other archived dates keep their own progress.` |

### Requirement: 页面语义、响应式与图片一致

页面 SHALL 只有一个 H1；日期区、玩法说明和 FAQ 用 H2，FAQ 问题用 H3。`Explore More` 使用普通文字为导航命名，不用 heading；`Your guesses`、日期状态、卡片名称和按钮不占用 heading 层级。日期条目可用语义列表与 `<time datetime="YYYY-MM-DD">`。键盘与触屏均可访问日期、按钮、设置和答题区；移动端与桌面端保留同样的关键文案和链接。沿用现有卡片图片尺寸占位和懒加载；每张 Explore More 卡片图片使用描述其实际内容的自然 alt 文本，不堆叠关键词。游戏地球维持 Country 的按需加载，不阻塞日期查询和静态内容。

#### Scenario: 检查初始页面和进入游戏后的结构

- **WHEN** 检查桌面、窄屏和禁用 JavaScript 的初始页面，以及进入归档游戏后的页面
- **THEN** 各状态保持单一 H1 与顺序合理的标题树，重要文字可读且游戏在需要时才加载

### Requirement: Archive 提供三张 Explore More 卡片并与现有页面互链

Archive SHALL 在日期列表或所选日期游戏区域之后、玩法说明和 FAQ 之前显示一块 `Explore More`，沿用现有卡片 UI 和交互。只显示以下三张卡片，不链接 Archive 自己。卡片标题是链接的可访问名称；按下表顺序与文案输出。Country 卡片在 Archive 使用下面的 `Daily challenge` 文案，复用 Country 图标，不修改其他页面既有的 Country 卡片标题。

首页、Practice、Capitals SHALL 在各自现有 `Explore More` 最后追加同一张卡片，不移动区块或改写既有导览。卡片信息从共享配置读取，独立于页面 TDH。

#### Scenario: 禁用 JavaScript 检查互链

- **WHEN** 用户或抓取器读取任一页面的初始 HTML
- **THEN** 四个页面各有三张指向其他页面的静态 `<a href>` 卡片，标题、描述与 href 正确，不重复或用 JS 按钮替代，并符合以下卡片原文

**Archive 页**

| 卡片标题 / 锚文本 | 描述 | href |
|---|---|---|
| `Daily challenge` | `Guess today's mystery country.` | `/` |
| `Globle Practice` | `Guess a mystery country and start a fresh round anytime.` | `/globle-practice/` |
| `Globle Capitals` | `Find the mystery capital using color and distance clues.` | `/globle-capitals/` |

**从其他三个页面链接到 Archive**

| 卡片标题 / 锚文本 | 描述 | href |
|---|---|---|
| `Globle Archive` | `Replay a past country puzzle or look up its answer by date.` | `/globle-archive/` |

### Requirement: 正式页、预览和日期参数的索引信号正确

正式 Archive 页 SHALL 返回 HTTP 200，并输出 `lang="en"`、viewport、唯一 TDH、自引用绝对 canonical `https://globleunlimited.app/globle-archive/`；无尾斜杠路径沿现有部署方式归一。正式 sitemap 仅收录规范路径一次，正式 HTML 和 HTTP 响应不带 `noindex`，robots 允许正式页面和关键资源的抓取。Cloudflare Pages 分支部署沿用 Country 的托管 `X-Robots-Tag: noindex`，部署验收时检查实际响应；不为此任务部署分支。本地 `npm run preview` 验收生产产物，不注入 `noindex`；不得把托管预览信号带入正式页面。

`?date=YYYY-MM-DD` 只承载同页游戏状态；其 canonical、`og:url` 和 TDH 与干净 URL 相同，不产出日期级路径，不把日期参数页面加入 sitemap 或静态导航。详情局内提示和答案不注入索引文案或元数据。

#### Scenario: 验证正式、带日期和预览的搜索信号

- **WHEN** 检查正式构建、带合法日期的 URL 及预览响应
- **THEN** 正式规范路径可索引，日期参数使用同一 canonical，sitemap 无日期条目，预览按 Country 规范防索引

### Requirement: Archive 分享图和元数据明确且无剧透

分享图 SHALL 为可访问的 1200 × 630 优化图片（沿用站点分享规格），画面含 `Globle Archive` 和地球，不显示具体日期或答案。Archive 不复制首页的 `og:site_name` 文案，不新增 FAQPage、评分或其他无可见内容支持的结构化数据。页面可添加与可见 Archive 内容一致的 `CollectionPage` JSON-LD，用于明确该页面是按日期浏览历史题目的集合页。

#### Scenario: 验证分享图与文案

- **WHEN** 读取普通归档页或带合法日期 URL 的分享元数据
- **THEN** 图片有效、文案无剧透，并符合以下字段值

| 分享字段 | 规定值 |
|---|---|
| `og:title` / `twitter:title` | 同「Archive 使用专属 TDH 和首屏文案」中的 Title 原文 |
| `og:description` / `twitter:description` | 同「Archive 使用专属 TDH 和首屏文案」中的 Meta description 原文 |
| `og:url` | 同 canonical |
| `og:type` / `twitter:card` | `website` / `summary_large_image` |
| `og:image` / `twitter:image` | 正式域名下 `/images/globle-archive-share.png` 的绝对 URL |
| `og:image:alt` / `twitter:image:alt` | `Globle Archive title beside a globe.` |

### Requirement: SEO 按规格验收

自动检查 SHALL 验证 Archive 的唯一 TDH、英文文案与上述短语的实际落点、静态正文和卡片 alt、`CollectionPage` JSON-LD、分享字段、canonical、robots 与 sitemap；人工检查 SHALL 核对日期搜索意图、表达自然度、移动端内容完整性、可见与可抓取内容一致性以及交互和正文没有承诺超出范围。不得用关键词密度、关键词重复次数或 SEO 插件评分代替验收。

#### Scenario: 本地构建检查 Archive 搜索可见性

- **WHEN** 执行项目 SEO 检查及浏览器验收
- **THEN** 文案、层级、静态链接或索引信号不符合规格时判定失败；查找、查看答案和游玩的承诺均可在页面上验证
