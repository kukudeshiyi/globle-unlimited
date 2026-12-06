# 竞品 SEO 报告与本站规格对照

## 来源与使用方式

- 原始报告：[AITDK 原文](globleunlimited-com-aitdk-2026-11-29.md)，从用户附件原样保存，不修改第三方结论。
- 归档日期：2026-11-29；报告未提供实际扫描时间，文件日期仅表示收到日期。
- 目标 URL：https://globleunlimited.com/ 。报告称 93/100、21 PASS、1 WARN、2 INFO，共列 24 项，其中 22 项计分。
- 这是用户提供的竞品扫描快照，不是我们当前游戏的测试结果，也不是流量、排名、品牌权属或原创性证明。
- 本站实施后填入下表的结果、日期、版本和证据。本地完成源码/静态预览/渲染检查后交付审核；所有远程响应、平台与线上 AITDK 复测须等用户允许部署。
- 报告称一个 H1，先前浏览器观察到游戏 UI 与外层正文各有 H1。观察时刻/状态可能不同，不能把任一结论视为所有状态都成立；本站必须同时核验原始 HTML、挂载后 DOM 及弹窗/帮助状态。

## 24 项验收矩阵

### 独立 subagent review 要求

用户明确要求：实施后的这份24项对照表必须由未参与该部分实现的独立 subagent review，主执行者不能用自己的复核替代。主执行者可运行检查和提供证据；reviewer 必须独立查看代码、构建 HTML、渲染状态及可复现证据，对各项确认通过、发现问题、未验证或不适用，并记录理由、版本、审阅身份和报告路径。

本地改造完成后先进行一次独立 review，再交付用户审核；获准部署并补齐远程证据后，再由独立 subagent 复核远程项目。问题由主执行者修复，再交 reviewer 复核闭环。未验证项不得标记通过；subagent 不可用时如实报告尚未完成独立 review，不自行替代。独立 review 不代替用户审核和部署许可，也不授权 reviewer 提前部署。

2026-11-29本地结果已填。证据目录：`../local-validation/` 与 `../../verification/seo-local.json`；构建版本指纹为 `../../verification/build-sha256.json`。新版独立审阅见 `../local-validation/independent-review-revised.md`；`independent-review.md` 仅为旧版历史。当前紧凑H1/单列版的六尺寸首屏证据见 `../local-validation/revised-first-screen.json`，性能以最新 `mobile-performance.json` 为准。本地通过不代表远程通过。

| # | 报告检查项（竞品结果） | 本站要求与验证证据 | 规格覆盖/补充 | 本站实测 |
| --- | --- | --- | --- | --- |
| 1 | Canonical（WARN） | 每个可索引页一个绝对 self canonical；对应正式 200 URL，与站点图一致 | 已覆盖；本站补齐竞品缺项 | 线上首页 200，唯一 canonical 指向正式首页，与 sitemap 一致。 |
| 2 | HTTP Status（PASS） | 计划页面 200，旧入口 301/308，未知路径 404；本地与获准部署后分别记录 | 已覆盖 | 线上首页 200，旧游戏和设置入口 301，未发布页面与未知路径真实 404。 |
| 3 | Crawler Access（PASS） | 正式 robots 不阻止 Googlebot/Bingbot 访问页面及必要资源 | 补充明确双爬虫检查 | 线上 robots 允许。Googlebot 与 Bingbot 模拟请求成功，实际 Google 抓取待 Search Console 或验证日志确认。 |
| 4 | Indexability（PASS） | 正式 meta 与响应头均无意外 noindex；不设全站 nofollow；预览按要求 noindex | 已覆盖，补充头部/HTML双查 | 正式首页无 `noindex`。部署专属地址有 `X-Robots-Tag: noindex`，未进入 sitemap。 |
| 5 | Meta Refresh（PASS） | 不用 meta refresh 或延迟 JS 跳转归一旧 URL；用 HTTP 重定向 | 本次明确 | 本地通过，无meta refresh |
| 6 | robots Validity（PASS） | 文件返回文本、指令语法有效，不把 HTML/404 当 robots | 本次明确 | 线上 robots 返回 200 和纯文本，声明正式 sitemap。 |
| 7 | XML Sitemap（PASS） | XML 可解析，robots 声明绝对地址，仅列正式可索引 URL | 已覆盖，补充语法检查 | 线上 sitemap 返回 200 和 XML，仅含正式首页。 |
| 8 | Structured Data（INFO） | 首版不以富结果为目标；若输出则与可见信息一致且语法有效，尤其站点名称不得冒认竞品 | 已覆盖，补充名称一致性 | WebSite JSON解析通过；VideoGame本期省略，理由见实施记录 |
| 9 | Title（PASS） | 准确、唯一、主关键词自然靠前；不把字符长度当硬门槛 | 已覆盖 | 本地首页 title 唯一，准确描述每日猜国家和无限猜测。 |
| 10 | Meta Description（PASS） | 独立、准确反映每日模式与无限猜测；不照抄竞品“6次”错误 | 已覆盖 | 本地首页 description 唯一，准确描述每日猜国家和无限猜测。 |
| 11 | Metadata in head（PASS） | title、description、canonical 与适用 meta 均在有效 head，不能被无效标签提前截断 | 本次明确 | 本地有效head检查通过 |
| 12 | Snippet Controls（PASS） | 不误设 nosnippet、max-snippet:0 或把核心正文整体 data-nosnippet | 本次明确 | 本地无错误摘要限制。线上首页无 `X-Robots-Tag`，线上 AITDK 复测待完成。 |
| 13 | JavaScript Dependence（INFO） | SEO 正文无需 JS，游戏本身仍需 JS/WebGL，两个结论分别记录 | 已覆盖，避免虚称全站无 JS 依赖 | 独立 reviewer 在 Chrome 关闭 JavaScript 后确认英文教程与 FAQ 可读。游戏依赖 JavaScript/WebGL。 |
| 14 | Server-Rendered Content（PASS） | 构建时输出初始 HTML 即可，不为此引入服务端渲染 | 已覆盖 | 构建静态正文通过，无运行时SSR |
| 15 | Main Heading（PASS） | 原始与渲染后均一个清晰可见 H1，交互不增加 H1 | 已覆盖 | 线上独立 reviewer 验证无 JS 和游戏挂载后均只有一个 H1。本地已验证弹窗不增加 H1。 |
| 16 | Image Alt（PASS） | 有意义图片用准确 alt，装饰图 alt 为空；canvas 不靠 alt 替代文字结果 | 已覆盖于 responsive-game-experience | 当前页面无img；装饰SVG为aria-hidden；canvas有国家/距离文字结果列表，新版独立review已核对 |
| 17 | Heading Order（PASS） | H2/H3 合理归属，不为样式跳级或堆关键词 | 已覆盖 | 本地H2/H3顺序通过 |
| 18 | Content Depth（PASS） | 规则、示例、距离、每日与统计、FAQ 有实质帮助；不要求复制458字 | 已覆盖 | 本地规则、演示和 FAQ 可读。演示已按算法复核，国家名称 FAQ 已移除语言设置说明。 |
| 19 | Crawlable Links（PASS） | 页面导航输出 a[href]，不能仅靠按钮 onClick；游戏操作仍用 button | 本次明确 | 本地a[href]导航通过 |
| 20 | Link Text（PASS） | 链接有描述性文字；不用空 href、伪链接或无意义锚文本，不为凑数增加游戏目录 | 部分覆盖，本次补齐 | 本地描述性链接通过 |
| 21 | HTTPS（PASS） | 正式 HTTPS，资源无混合内容，HTTP 归一 | 已覆盖 | 线上 HTTPS 首页和抽查资源均正常。HTTP、www、Pages 默认生产域均 301 指向正式 HTTPS 域名。 |
| 22 | Mobile Viewport（PASS） | width=device-width, initial-scale=1，配合实际双端测试 | 补充明确配置值 | viewport及320–1440宽度通过 |
| 23 | Language（PASS） | 默认英文 HTML lang=en；首版单语言索引，不虚构 hreflang 变体 | 已覆盖，补充 hreflang 边界 | 本地首页为英文，HTML 声明 lang=en，未输出 hreflang。 |
| 24 | Zoom（PASS） | 不设 user-scalable=no 或 maximum-scale=1，200% 缩放可操作 | 已覆盖，补充静态检查 | viewport不禁缩放通过；等效视口通过，真实200%浏览器缩放尚未验证 |

## 独立线上复核（2026-11-29）

审阅者为 `/root/seo_review`。版本为 `0a7120bb4cad3d145679ba8d109a6abde5e613ec`。线上响应证据见 [HTTP 检查记录](../../verification/production-http-2026-11-29.json)。

- Chrome 实测正式首页返回 200。关闭 JavaScript 后教程与 FAQ 仍可读，启用后游戏可用，H1 在两种状态均唯一。语言切换说明已移除。Title、description、canonical、社交元数据和 `WebSite` 结构化数据都与本站一致。
- 正式域 robots 和 sitemap 可读，旧路由跳转与未发布页面的 404 符合规格。部署专属地址带 `noindex`。图标、manifest 和 1200×630 分享图线上返回 200，格式和尺寸核对通过。
- 默认 Python User-Agent 返回 `403 / 1010`。Chrome、模拟 Googlebot、Google Inspection Tool 和 Bingbot 请求能访问首页及抽查的抓取文件与图标。实际搜索引擎抓取、收录与排名仍待确认。
- 正式域 HTML 含 Cloudflare 注入的 Web Analytics 脚本，部署专属地址未发现该脚本。与设计的首版追踪约定有差异，待确认。此次复核未修改线上设置。
- 线上 AITDK、Search Console 和线上性能基线尚未完成。

## 报告之外继续保留的验收

- 独立文案与图例、规则准确性、无原站推广或运营身份。
- 真正双端游玩、加载异常、性能、CLS、键盘和触摸，而不是仅凭 viewport 标签通过。
- 正确域名/环境隔离、真实 404、图片与分享预览资源，以及全站品牌一致性。
- 原创favicon专项（不改变原报告24项）：核对候选选定记录、母图及生成说明、ICO/PNG/Apple touch/manifest尺寸与格式、所有静态页引用、小尺寸及浅/深背景；正式状态码、MIME与抓取检查留到获准部署后。本地图标格式、尺寸、接入与浅深背景已核验，证据见assets-http-results.json和icons-small-backgrounds.png；已纳入独立review，正式图标、manifest 和分享图返回 200，reviewer 已检查格式、尺寸和模拟爬虫访问。
- Google 是否实际抓取、索引和产生查询/点击，需获准上线后才能观察；AITDK 分数不能代替这些证据。

## 品牌名调查边界

以下保留此前调查与建议的背景。当前产品决定已明确：本期使用 Globle Unlimited 与 globleunlimited.app，不将另选品牌或再次确认名称作为开发前置条件；统一网站身份并准确声明独立运营及来源。

本次核对官方原则，未完成 Globle 或 Globle Unlimited 的联邦、州及在先使用商标清查，不作“名称可安全使用”结论。竞品正在使用同名，同类服务尤其容易产生来源混淆；不能仅凭可以买到 .app 域名推断有品牌权利。

- Google 的内容重复/抓取、Google 搜索结果站点名称，以及商标/来源混淆是不同问题。
- Google 的站点名称指南要求准确、独特、不误导，并倾向避免通用名称；同名会影响自动选择的站点名称，独立域名不保证得到独立同名展示。
- USPTO 说明类似名称与相关商品/服务组合可能产生混淆；完整清查不只查询联邦登记，还应调查其他登记及实际在先使用。
- 建议将 `globle unlimited` 保留为自然描述玩法的目标词；品牌优先另选可区分的名称。若继续使用同名，应先确认相关权利；加 .app 或“独立站”说明并不能保证排除名称风险。
- 按当前已对齐名称统一可见标识、manifest、OG、WebSite/name、分享和页脚；H1/title 仍须准确描述游戏，不伪造 alternateName/sameAs。此前另选品牌建议保留为研究记录，不再作为未完成任务。

## 官方参考

- Google links：https://developers.google.com/search/docs/crawling-indexing/links-crawlable
- Google snippets：https://developers.google.com/search/docs/appearance/snippet
- Google valid metadata：https://developers.google.com/search/docs/crawling-indexing/valid-page-metadata
- Google site names：https://developers.google.com/search/docs/appearance/site-names
- USPTO likelihood of confusion：https://www.uspto.gov/trademarks/search/likelihood-confusion
- USPTO clearance search：https://www.uspto.gov/trademarks/search/comprehensive-clearance-search-similar-trademarks
