# 新版 UI 独立复核

日期：2026-11-29。Reviewer：`/root/revised_ui_review`，未参与本轮代码实现，仅审阅并记录报告。对象为本地未提交工作区及 `http://127.0.0.1:4173` 生产预览。

## 结论

未发现阻止交付本地视觉审核的缺陷。新版已落实紧凑顶栏、直接输入、地球、猜测记录、正文的单列布局；此前 hero、装饰徽章、白色游戏卡片和左右分栏已清除。是否符合用户最终审美仍须用户看预览确认；自动检查不能代替视觉认可。本报告不授权部署。

## 独立核验

阅读 `scripts/generate-site.mjs`、`site/content.mjs`、`public/site.css`、`src/pages/Game.tsx`、`src/App.tsx` 及相关回归脚本；查看 `desktop-ready.png`、`mobile-ready.png`，确认游戏为首屏主体，正文置于游戏后，无营销首屏。

本 reviewer 使用独立新建的 headless Chrome 会话，实际加载当前生产预览，逐一核对 320×568、390×844、1280×720、1440×900：均仅一个 H1，提示文字精确为 `Need help? How to play`，无横向溢出，输入框完整可见，地球矩形完整处于首屏。独立测量如下：

| 视口 | 输入底部 | 地球顶部/高度 | 横溢出 |
| --- | --- | --- | --- |
| 320×568 | 144.5px | 220px / 288px | 无 |
| 390×844 | 144.5px | 205px / 358px | 无 |
| 1280×720 | 158.5px | 224.5px / 490px | 无 |
| 1440×900 | 158.5px | 224.5px / 600px | 无 |

点击新手链接后实际确认 hash 为 `#how-to-play`、`document.activeElement.id` 为 `how-to-play`。静态源码中的真实链接、初始正文和目标 `tabindex=-1` 支持无 JS 导航，不依赖 React 生成正文。其余无 JS、存档不变、长记录、WebKit 和六尺寸结果交叉参考 `ui-revision/ui-results.json`、`revised-first-screen.json`；这些由实现方执行，不能混称本 reviewer 的独立运行。

布局源码采用正常文档流，结果仅在有猜测时出现；`.win-card` 虽保留类名，样式为普通文字及按钮，无卡片背景/边框/阴影，不构成被否决设计的残留。正文有 H2/H3，顶部紧凑 H1 不与正文重复。首屏图符合原版游戏为主的方向。

## 证据版本与边界

审阅时 `build/index.html` SHA-256：`5d5385e5afcfadd79d0429e9e2acb7cfc890b5a6d2f538970b7bddd1d781e9fe`；`build/site.css`：`0f2de21b9094eaa4b92d4582f53bb35f20016cdd6de6f8f9fa6979000c9cc872`。旧报告的 HTML 指纹不可作为本次产物身份。

没有真实 iPhone 虚拟键盘、实体 Safari、浏览器 UI 200% 缩放或线上 CDN 性能证据；模拟环境不能替代这些项目。1280×720 首屏下缩放按钮可能需要轻微滚动，当前约定只要求完整输入和至少一半地球，符合验收。原版渐变背景仍保留，属于用户要求沿用原版视觉关系；不将其视为新增宣传设计。

未修改代码、未推送、未部署。


## 最终追加复核：24 项与图标

本 reviewer 对照 `docs/research/seo-audits/globleunlimited-com-review.md` 的现行24项矩阵和旧独立报告，重新读取当前构建三页HTML、生成器及对应资源。以下仅指本地检查；远程项目继续保留未验证。

| 项目 | 本轮复核结论 |
| --- | --- |
| 1 Canonical | 三页各一个绝对 self canonical，独立解析确认；正式响应待部署。 |
| 2 HTTP Status | 当前预览首页实际200；其余200/301/404有本地已有证据与配置，平台路由待部署。 |
| 3 Crawler Access | robots通配Allow适用于两种爬虫，静态正文及资源未禁止；真实抓取待部署。 |
| 4 Indexability | 三页HTML无意外noindex，404单列；远程预览和正式响应头待部署。 |
| 5 Meta Refresh | 三页独立解析无meta refresh，保持HTTP旧入口归一。 |
| 6 robots Validity | 独立读取为通配Allow及绝对sitemap；远程MIME待部署。 |
| 7 XML Sitemap | 标准库独立解析成功，共3个URL；无伪造lastmod。 |
| 8 Structured Data | 首页真实WebSite，未因UI新增虚构评分或重复类型。 |
| 9 Title | 三页各自明确title，首页每日及无限猜测描述准确。 |
| 10 Description | 三页独立description，规则未变为无限局。 |
| 11 Metadata in head | 查看当前生成器及构建HTML，元信息位于head。 |
| 12 Snippet Controls | 无意外nosnippet等限制；平台响应头待部署。 |
| 13 JS Dependence | 正文/教程仍在静态HTML；游戏保持依赖JS/WebGL。 |
| 14 Initial Content | 构建生成正文未改为仅客户端内容；不需要运行时SSR。 |
| 15 Main Heading | 三页静态解析各一H1；首页独立浏览器四尺寸同样一H1。 |
| 16 Image Alt | 当前正文无img；装饰SVG aria-hidden，canvas结果有文字列表。旧表“图标alt通过”表述应按此精确理解。 |
| 17 Heading Order | H1站名后正文H2及其H3，游戏记录H2，无样式跳级；教程锚点为H2。 |
| 18 Content Depth | 原创规则、实例、距离、UTC、统计、FAQ保留，未因紧凑UI删除正文。 |
| 19 Crawlable Links | 静态a[href]保留；新手链接实际可达教程。 |
| 20 Link Text | 游戏规则/About/Privacy/来源文字明确，图标导航提供可访问名称。 |
| 21 HTTPS | 本地HTTP；正式HTTPS、混合内容和HTTP归一未验证。 |
| 22 Viewport | 三页独立解析width=device-width, initial-scale=1；两端布局实测通过。 |
| 23 Language | 初始英文lang/en正文，设置不改变站点索引语言。 |
| 24 Zoom | 无禁止缩放配置，CSS/等效视口有证据；真实浏览器UI200%仍未验证。 |

图标专项：独立读取当前build文件头，PNG确认16/32/96/180/192/512px；ICO确认含16/32/48帧。三页引用同一icon/apple-touch/manifest资源，manifest为本站名，192/512仅purpose:any，不误称maskable。原选定A母图和小尺寸浅深背景记录继续有效，UI改造未替换这组资产。实际iOS主屏、正式HTTP/MIME与抓取仍待后续。旧报告保留作历史，不将其旧HTML指纹当成本轮版本。

## 最终追加复核：加载占位修复

最新源码新增 `#root { min-height: calc(min(600px, 100vw - 32px) + 166px); }`。它按响应宽度为游戏加载前预留空间，仍为正常文档流的最小高度，长记录会继续撑开；没有absolute正文或固定1000px补位。源代码与构建CSS一致。预留上限在较矮桌面窗口可能比实际高度略大，但不将输入或地球推出首屏，不构成本次阻塞问题。

实施方已更新慢网样本：旧CLS 0.15062为失败历史，新样本CLS约0.03189、LCP约928ms、输入约6.37s、一次提交响应约173ms。已读取最终JSON确认改进；这是实施方实验室样本，不冒称独立重测、真实设备或现场指标。冷启动输入仍约6秒，需保留记录，在获准部署且CDN压缩后复测。新版13项UI、17项基础、7项扩展和三页SEO结果结合本轮独立检查，可交付用户本地审核。

## 增量复核：首屏隐藏 UTC（2026-11-29）

用户最新选择是不在初始游戏区域展示日期/UTC。独立查看 `Game.tsx` 确认 `.puzzle-meta` 仅保留 `Unlimited guesses`；每日选题、保存与统计逻辑未改动。`site/content.mjs` 的下方 daily 教程明确午夜00:00、UTC全称、全球共同时间基准及本地重置时刻可能不同，并使用真实英文维基百科链接。设计第2.1节同步，源码与规格一致，无阻塞问题。

独立读取新构建HTML确认上述说明和链接已在静态正文，生产主脚本保留Unlimited guesses。此次仅源码/构建增量复核，未重复全套浏览器测试；前述回归证据属于紧邻上一版本。最终 `build/index.html` SHA-256 更新为 `511448befba31f635d8e6874f44b1a29881f320612da47b07a31c1c2db281760`；CSS仍为 `0f2de21b9094eaa4b92d4582f53bb35f20016cdd6de6f8f9fa6979000c9cc872`。此前报告指纹保留为对应历史节点，最新指纹以本节为准。
