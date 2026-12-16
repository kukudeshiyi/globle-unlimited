# Spec Delta

## Purpose

定义面向英语搜索用户的 Capitals 页面及上线文案。

## ADDED Requirements

### Requirement: 搜索意图与关键词分工

`/globle-capitals/` SHALL 服务 `globle capitals` 的每日首都游戏意图。核心词在 title、H1、英文导语和玩法 H2 自然出现。首都提示、今日首都答案和昨日首都答案 SHALL 由同页入口和说明覆盖。下表中需覆盖的目标短语 SHALL 以原样连续字符串出现在可见英文文案中（大小写不敏感；不得用近义词替代），并按对应意图放在 TDH、正文或 FAQ。唯一主词为 `globle capitals`；其余短语为辅助词，按玩家意图整合到提示、答案、换题和猜测次数说明。Capitals 正文 SHALL 独立描述首都游戏。`unlimited globle`、`globe unlimited`、`globle unblocked`、`globe org` SHALL 排除，不得放入该页文案、TDH 或 FAQ。

| Semrush 短语（精确匹配） | 放置文案/位置 |
| --- | --- |
| `globle capitals` | Title、Meta description、H1、导语、玩法 H2 等 |
| `globle hint` | H3：`Need a Globle hint today?` |
| `globle hint today` | 同一 H3：`Need a Globle hint today?` |
| `globle game answer` | 提示与答案区的共用揭晓说明 |
| `todays globle answer` | 今日答案说明段的日期核对句 |
| `daily globle answer` | 每日答案说明段 |
| `globle answer yesterday` | 昨日答案说明段 |
| `what is the globe today` | 今日答案说明段的日期核对句 |
| `what is the globe of the day` | 每日换题说明段 |
| `what is todays global` | 今日答案说明段的日期核对句 |
| `globe game unlimited` | FAQ `How many guesses do I get?` 的回答 |

上述问答须准确说明本站提供的是每日首都题、提示或答案入口；答案须由玩家主动展开，且不得声称本站是其他域名/品牌的官方网站。按表逐字验收 11 个短语。`globe org` 属于网址导航意图，排除在本页的搜索目标之外。顶栏的站名承担唯一 H1。游戏 SHALL 紧接顶栏出现在首屏。输入附近保留首页的 `Need help? How to play`，链接 `#how-to-play`。

#### Scenario: 进入首都页面

- **WHEN** 玩家通过搜索结果直接进入 `/globle-capitals/`
- **THEN** 可见标题明确这是 Capitals，首屏可以开始猜首都，提示和答案在同页可找到

### Requirement: 精确 TDH 与分享元数据

正式路由 SHALL 按验收场景中的表格输出独立的英文 TDH 和分享元数据。文案为上线值，全文仅有一个可见 H1。

#### Scenario: 检查静态 Head 与分享预览

- **WHEN** 在执行 JavaScript 前读取页面 HTML 并请求分享图片
- **THEN** TDH、canonical 和分享字段与表格一致，页面仅有一个 H1，分享图地址返回对应资源

| 字段 | 上线值 |
| --- | --- |
| Title | `Globle Capitals — Daily Capital City Guessing Game` |
| Meta description | `Play Globle Capitals and guess the mystery capital city each day. Follow color and distance clues, or reveal a hint or the answer if you get stuck.` |
| H1 | `Globle Capitals` |
| Canonical / `og:url` | `https://globleunlimited.app/globle-capitals/` |
| HTML `lang` | `en` |
| `og:type` / `og:site_name` | `website` / `Globle Unlimited` |
| `og:title` / `twitter:title` | 与 Title 相同 |
| `og:description` / `twitter:description` | 与 Meta description 相同 |
| `twitter:card` | `summary_large_image` |
| `og:image` / `twitter:image` | `https://globleunlimited.app/images/globle-capitals-share.png` |
| 分享图尺寸 | `1200 × 630` |
| `og:image:alt` / `twitter:image:alt` | `Globle Capitals daily capital city guessing game` |

分享图 SHALL 延续首页视觉，用 Capitals 名称和地球点位表达玩法，使用固定的示意画面。favicon、Apple touch 图标和 manifest 沿用首页资源。结构化数据若沿用站点标记，`WebSite` 仍代表根域的 `Globle Unlimited`。FAQ 使用可见 HTML。

### Requirement: 上线英文导语、玩法和线索说明

以下英文文案与层级 SHALL 直接输出到初始 HTML。导语紧接游戏区，`How to play Globle Capitals` 对应 `#how-to-play`。固定示例与当日题目独立，距离与配色用 Capitals 实际算法核对。

#### Scenario: 阅读可抓取规则

- **WHEN** 禁用 JavaScript 或只请求静态 HTML
- **THEN** 导语、玩法步骤、距离与颜色说明、固定示例和每日题说明仍完整可见，教程锚点可用，游戏区提示交互需要 JavaScript

**导语**

> Globle Capitals is a daily geography game. Guess the mystery capital city and use color and distance clues to find it.

**H2 `How to play Globle Capitals`**

1. **Start with a capital city.** Enter a national capital you know and submit your guess. Your first guess gives you a point on the globe and a distance clue.
2. **Compare your guesses.** Check how far each city is from the mystery capital. The line between consecutive guesses changes color along the way, showing which parts of the route come closer to the answer.
3. **Keep narrowing it down.** Try another capital in the region your clues point to. The correct guess is shown in deep red and completes the puzzle.

**H2 `Read the color and distance clues`**

> Warmer colors mark places closer to the mystery capital. Guesses 8,000 km or more away share the darkest shade. Check Your guesses for their distances.
>
> Starting with your second guess, “warmer” means closer than your previous guess and “cooler” means farther away. To find your best guess overall, look for “Closest so far”.
>
> Distances follow Earth’s surface. Use the toggle in Your guesses to switch between kilometers and miles. Values below 10 display as “< 10” in the selected unit, and the rest round to the nearest 10.

**H3 `A worked example`**

> Imagine Paris is the answer. London is warmer than Tokyo, so try a capital near London next.

**H2 `Daily puzzles and your statistics`**

> Globle Capitals has one puzzle per day. Wondering “what is the globe of the day?” Refresh or reopen the page after midnight in your time zone for the new puzzle. If you leave the tab open, you can finish the puzzle you started.
>
> Your browser saves your guesses, wins, and streaks, so you can refresh and pick up where you left off on the same day. Clearing site data erases those records. After a win, you can share your guess count and a spoiler-free color grid.

#### Scenario: 加载游戏后复查内容

- **WHEN** React 游戏加载完毕并打开帮助或统计入口
- **THEN** 核心正文仍位于游戏后且只出现一份，页面标题层级保留一个 H1

### Requirement: 上线英文提示与答案文案

以下内容 SHALL 输出为可见 HTML。`Globle Capitals Hints and Answers` 为 H2，对应 `#hints-and-answers`。控件区域 SHALL 在初始 HTML 中保留与下表一致的锚点。题目日期和首都答案 SHALL 在主动展开对应控件后展示。这里的答案均对应本站题序。英文文案 SHALL 使用静态说明，实时答案仅出现在主动展开的日期化结果中。

#### Scenario: 从正文寻找当日答案

- **WHEN** 玩家点击正文的 `Reveal today’s answer` 链接
- **THEN** 跳转到当前页对应按钮，玩家主动展开后看到本站题目日期和相应首都

| H3 | 上线正文 |
| --- | --- |
| `Need a Globle hint today?` | Select [Show hint](#show-hint) to see the first letter of the mystery capital’s English name. |
| `Today’s Globle Capitals answer` | Select [Reveal today’s answer](#reveal-today) to see the daily Globle answer. If you’re asking “what is the globe today?” or arrived by searching “todays globle answer” or “what is todays global”, check the date shown with the answer. |
| `Yesterday’s puzzle` | If you missed the Globle answer yesterday, select [Reveal yesterday’s answer](#reveal-yesterday) to see the capital from the day before the displayed puzzle date. |

三个 H3 依次介绍提示、今日答案与昨日答案。三个入口后 SHALL 使用一段共用说明。

> You can keep guessing after revealing the Globle game answer.

### Requirement: 上线英文 FAQ

FAQ SHALL 使用 H2 `Frequently asked questions` 和以下两个 H3 问题与正文。换题和存档说明集中在 `Daily puzzles and your statistics`。Capitals 的正文不含 Country 比较、跨游戏存档说明或跳往 Country 的链接。

#### Scenario: 核对问答和标题层级

- **WHEN** 用桌面和手机查看正文并检查 HTML heading
- **THEN** FAQ 的两个问题位于 FAQ 的 H2 下，答案可阅读，正文保留三个对应实际提示及答案按钮的同页入口

| H3 | 上线正文 |
| --- | --- |
| `Which cities can I guess?` | Globle Capitals accepts primary national capitals and alternate spellings in its city list. Turn on Capital suggestions in Settings to see matching cities as you type. Pick one, then select Guess. |
| `How many guesses do I get?` | Searching for “globe game unlimited”? In Globle Capitals, you can make unlimited guesses in each daily puzzle. Only new, valid guesses count toward your total. |

### Requirement: Explore More 站内游戏互链

Country 首页与 Capitals 页 SHALL 在完整游戏区之后、玩法导语之前渲染 `Explore More` 站内导航。用 `<p>` 显示 `Explore More`，并用 `aria-labelledby` 将该文案设为 `<nav>` 的名称。首页展示 `Globle Capitals` 卡片并指向 `/globle-capitals/`。Capitals 展示 `Globle Unlimited` 卡片并指向 `/`。整卡 SHALL 为初始 HTML 中的 `<a href>`。可见链接标题使用游戏名。卡片名称、简介、缩略图和路径按游戏集中维护，与页面 TDH 独立。区块沿用两页的 672 px 内容宽度、移动端边距、深浅主题和焦点样式。卡片网格在桌面用两列，在窄屏用一列。单张卡片在两列布局中靠左。

#### Scenario: 从另一款游戏进入

- **WHEN** 玩家通过鼠标、触控或键盘打开 `Explore More` 中的游戏卡片
- **THEN** 浏览器跳转到另一款游戏的规范路径。关闭 JavaScript 时也可访问这两个入口

### Requirement: 正式路径、索引和首屏验收

正式 `https://globleunlimited.app/globle-capitals/` SHALL 直接返回可索引的 HTTP 200 并在正式 sitemap 中出现一次。无尾斜杠路径按部署配置永久归一，查询参数使用同一 canonical。正式页面保留首页相同的移动端 viewport 和缩放能力。预览部署 SHALL 沿用 Country 页的防索引行为（优先由部署平台对预览 URL 返回 `X-Robots-Tag: noindex`，或等效 robots 信号）；正式 HTML 与正式响应 SHALL 不含 `noindex`。不得将预览专用信号写入正式页面 HTML。robots.txt SHALL 声明正式 sitemap 的绝对地址，并允许抓取正式页面与关键资源。

正式构建 SHALL 检查原始 HTML 和渲染 DOM 的 TDH、heading 层级、玩法与 FAQ 文案、正文锚点、canonical、robots、HTTP 状态和 sitemap。预览部署检查 SHALL 确认预览地址带有 Country 页同等防索引信号；正式域名检查 SHALL 确认不含 noindex。本次页面 SHALL 沿用 Country 首页的移动端与桌面端断点、内容宽度、排列顺序、控件尺寸及触控/键盘交互规范；Capitals 专属地球、输入和猜测记录按相同响应式规则适配，并在手机与桌面视口分别验收。地球模块加载失败时仍可操作输入与猜测记录。站点的 SEO 检查 SHALL 覆盖两条游戏路由。

#### Scenario: 区分预览与正式环境索引信号

- **WHEN** 检查预览部署与正式域名的响应头和初始 HTML
- **THEN** 预览地址与 Country 预览地址一样返回 `X-Robots-Tag: noindex` 或等效信号；正式 Capitals 页面无 `noindex` 并可索引

#### Scenario: 核对正式构建与线上页面

- **WHEN** 核查正式构建及线上完整与省略尾斜杠路径
- **THEN** 正式路径以 200 可索引 HTML 提供，省略尾斜杠的路径永久跳转到规范地址，正式 sitemap 以唯一条目列出 Capitals 正式 URL
