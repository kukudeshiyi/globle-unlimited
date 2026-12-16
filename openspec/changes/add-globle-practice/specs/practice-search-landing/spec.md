# Practice Search Landing

## ADDED Requirements

### Requirement: Practice 使用独立 TDH 和静态简介

`/globle-practice/` SHALL 对应 `globle practice` 的搜索意图。首屏提供可操作的猜国家界面，玩家可以随时开新局。以下英文文案 SHALL 由正式静态 HTML 输出，保留原拼写和词序。H1 由顶栏页面名输出，全页只出现一次。首屏通过 H1 放入主词，并在导览行后直接显示输入区和地球。简介放在下方 `How to play Globle Practice` 标题后、玩法步骤前。桌面和移动端均保留简介及游戏入口。

#### Scenario: 搜索结果和首屏匹配练习意图

- **WHEN** 浏览器或抓取工具读取 Practice 的初始 HTML
- **THEN** HTML 包含以下文案、首屏游戏容器和可抓取导览链接

| 位置 | 页面文案 |
| --- | --- |
| Title | Globle Practice — Guess Countries in Unlimited Rounds |
| Meta description | Play Globle Practice and guess a mystery country using color and distance clues. Get a hint if you're stuck, or start a new round whenever you're ready. |
| H1 | Globle Practice |
| 玩法简介 | In Globle Practice, use color and distance clues to find a mystery country. There’s no guess limit, and you can start a new round whenever you like. |

### Requirement: 正文和 FAQ 使用可直接上线的英文文案

游戏后提供 `Explore more`，随后展示玩法、帮助和 FAQ。玩法与 FAQ 的标题及正文 SHALL 采用以下文案。标题层级用 H2 和 H3，三步玩法使用有序列表。提示、揭晓和猜测状态用控件与状态文本承载。

#### 英文正文

**H2** — How to play Globle Practice

1. **Guess a country.** Enter any country to put your first guess on the globe.
2. **Follow the clues.** With the default colors, warmer shades mean a closer guess. The distance shows the approximate gap between country borders. A shared border can give you a distance of zero even when your guess is wrong.
3. **Find the answer.** Use your previous guesses to narrow down where to look. The correct country turns green and finishes the round.

**H2** — Hints, answers, and new rounds

> Choose **Show hint** to see the first letter of the country’s English name. **Reveal answer** shows the country without adding a guess or ending the round. Select **New round** whenever you want a different country. The new round starts with an empty guess list.

**H2** — Frequently asked questions

**H3** — Does my practice round reset at midnight?

> You can keep playing the same round past midnight. If browser storage is available, you can also resume it after reloading or coming back another day.

**H3** — How are practice statistics counted?

> Your stats show how many practice rounds you’ve won and your average guesses across those wins. You can reset your practice stats while keeping your current round.

#### 精确关键词落点

| 关键词 | 页面与落点 |
| --- | --- |
| `globle practice` | Practice URL `/globle-practice/`、Title、Meta description、H1、玩法简介、H2 `How to play Globle Practice`、分享图文件名及替代文本 |
| `globle practice` | 首页和 Capitals 的 `Explore more` 卡片标题、首页 FAQ 上下文锚文本 |

显示文案按大小写不敏感的连续完整短语核对，URL 按短横线形式核对。正文其余部分围绕规则、距离、即时换题和本地保存使用自然表述。此表以已确认的 `globle practice` 为基准。今日和昨日答案查询继续由现有每日题页面对应处理。

#### Scenario: 不执行 JavaScript 时也能读懂玩法

- **WHEN** 抓取工具读取初始 HTML 正文
- **THEN** 步骤、提示答案说明和 FAQ 显示为完整文本，H2/H3 层级正确，游戏状态使用独立的状态文本

### Requirement: 首页和 Practice 顶部提供对等入口

首页 SHALL 在游戏上方保留 `Need help? How to play`，并在同一导览区域添加次级文字链接 `Practice mode` 指向 `/globle-practice/`。Practice 顶部 SHALL 对应提供 `Daily challenge` 指向 `/`，并让自己的 `How to play` 指向本页规则。窄屏链接允许折行，复用现有主题、交互样式及可见键盘焦点。

#### Scenario: 使用顶部入口切换每日题和练习

- **WHEN** 玩家在首页或 Practice 使用顶部的游戏入口
- **THEN** 静态 `<a href>` 直接打开对方页面，窄屏和键盘均可使用

### Requirement: 三个游戏页在 Explore more 互链

Country 首页、Practice 和 Capitals 的 `Explore More` 站内导航 SHALL 各展示另外两个游戏的卡片。用 `<p>` 显示 `Explore More`，并用 `aria-labelledby` 将该文案设为 `<nav>` 的名称。卡片使用静态 `<a href>`，沿用现有样式和键盘焦点。Practice 卡片字段 SHALL 统一维护，由首页和 Capitals 共用。

#### Scenario: 每页提供另外两个游戏的入口

- **WHEN** 玩家查看任一游戏页的 `Explore more`
- **THEN** 区域恰好显示下表两个链接，均可直接打开目标页面

| 当前页面 | 卡片 |
| --- | --- |
| Country 首页 `/` | Globle Capitals `/globle-capitals/`、Globle Practice `/globle-practice/` |
| Globle Practice `/globle-practice/` | Globle Unlimited `/`、Globle Capitals `/globle-capitals/` |
| Globle Capitals `/globle-capitals/` | Globle Unlimited `/`、Globle Practice `/globle-practice/` |

#### Scenario: Practice 卡片在两处使用统一内容

- **WHEN** 页面显示 Practice 卡片
- **THEN** 卡片使用以下字段

| 字段 | 值 |
| --- | --- |
| 名称 | Globle Practice |
| 描述 | Guess a mystery country and start a fresh round anytime. |
| 目标 | `/globle-practice/` |
| 缩略图 | `/images/game-card-practice.webp` |

### Requirement: 首页 FAQ 准确描述每日和练习的区别

首页 SHALL 继续以单道每日国家题为首屏、TDH 和主要规则的主题。将第二条 FAQ 整项替换为以下文案，以解决原回答中 `Random practice rounds are not available in this version.` 与新入口的冲突。

#### Scenario: FAQ 的语义与两个页面一致

- **WHEN** 玩家询问一天能玩几轮并从首页 FAQ 打开 Practice
- **THEN** FAQ 采用以下文案，Practice 链接直接打开可随时开新局的练习页

**问题** — Can I play more than one round of Globle Unlimited a day?

**回答** — The daily game has one mystery country per local calendar day and unlimited guesses. Refreshing on the same day takes you back to that puzzle. For more rounds, play [Globle Practice](/globle-practice/) and start a new round anytime.

首页第一段、每日题规则、当日及昨日谜底说明已准确描述首页玩法。新增的模式说明由此 FAQ 和卡片承担。

### Requirement: 同步 About 和 Privacy 草稿

`site/content.mjs` 中的 About 和 Privacy 草稿 SHALL 同步描述随机练习与本地存储。

#### Scenario: 使用相同的模式说明

- **WHEN** 更新辅助页草稿
- **THEN** 将 About 的 `Our version` 段落替换为下表文案，Privacy 在 `Progress and preferences` 下添加下表段落

| 位置 | 页面文案 |
| --- | --- |
| About — Our version | There are no accounts or global rankings. Records stay in your browser. Play one daily country puzzle with unlimited guesses, or start a new round anytime in [Globle Practice](/globle-practice/). Read the [game rules](/#how-to-play) and [privacy information](/privacy) for details. |
| Privacy — Progress and preferences | Globle Practice saves your current round and practice statistics separately from the daily game. Resetting practice statistics keeps your current practice round saved. |

### Requirement: Practice 可被索引

正式 canonical 和 `og:url` SHALL 为 `https://globleunlimited.app/globle-practice/`。该路径 SHALL 返回 HTTP 200 并在正式 `sitemap.xml` 中出现一次。无尾斜杠路径沿现有部署方式归一，查询参数使用同一 canonical。正式页允许被索引，正式 `robots.txt` 允许抓取路径和关键资源。托管预览沿用 Country 的防索引策略，通过响应头 `X-Robots-Tag: noindex` 或既有等效方式生效，正式页面与响应保持可索引。

#### Scenario: 检查生产构建和托管预览

- **WHEN** 检查生产 HTML、sitemap、robots 与正式及预览响应
- **THEN** 正式 URL 以 HTTPS 返回 HTTP 200，具备正确 canonical 及唯一 sitemap 条目，正式 HTML 和 HTTP 响应头允许索引，三个游戏页的互链均有效，托管预览返回防索引信号

### Requirement: Practice 使用自己的分享资料

OG 和 Twitter 卡片 SHALL 使用 Practice 的 Title、Description 和下述分享图。沿用现有 `WebSite` 结构化数据标识站点。页面 FAQ 使用可见 HTML，结构化数据中的站点名称和 URL 与站点一致。保留 `lang="en"`、适配移动端的 viewport 和缩放能力。

#### Scenario: 分享图可访问且准确描述练习画面

- **WHEN** 检查分享元数据和页面卡片
- **THEN** 使用独立分享图 `/images/globle-practice-share.png`，尺寸 1200×630，显示实际练习界面及地图猜测，不泄露实际谜底。两组分享标签的图像替代文本使用 `Globle Practice game screen with color-coded guesses on the globe`。卡片缩略图复用当前图片尺寸和加载设置，若仅配合卡片标题做装饰则使用空 alt。两种图片均压缩并核对显示和体积。缩略图使用 WebP，视觉清晰时以低于 100 KB 为优化目标。分享图使用 PNG。

### Requirement: 检查移动端和桌面端首屏性能

Practice SHALL 沿用 Country 的按需加载方式。分享图通过社交元数据引用。首屏游戏区域与卡片图片预留布局空间。移动端与桌面端 SHALL 可阅读相同的玩法正文和 FAQ。

#### Scenario: 使用生产构建检查首屏与地图加载

- **WHEN** 在相同设备和网络条件下测试 Practice 及改动前后的 Country 首页
- **THEN** 记录移动端和桌面端的 LCP、CLS 和游戏控件可操作时间，核查游戏控件或地图加载时的布局跳动、重复加载的地球资源及卡片图片对首屏的影响

### Requirement: 发布后跟踪页面和主词表现

发布后 SHALL 通过站点已有渠道检查 Practice 的索引状态、三页卡片链接和 `globle practice` 查询表现。数据可用时关注查询展现、点击和 CTR，并对照实际进入搜索结果的是哪个页面。

#### Scenario: 复核查询与落地页是否匹配

- **WHEN** 已有监测渠道提供足够的查询数据
- **THEN** 核对该查询主要对应 Practice 页，若落地页或表现与预期有偏差，复核 TDH、首屏意图与内链锚文本
