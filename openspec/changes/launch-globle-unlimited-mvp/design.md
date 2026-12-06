# Design

## Context

2026-11-29 UI修订：已完成一轮本地实施，但用户否决了新增的宣传首屏、卡片化及分栏视觉；本轮仅修订规格，下一轮实施应以原版外观为基础调整。上一轮功能/SEO证据保留为历史记录，不能证明修订后的UI已通过。竞品HTML与布局补充检查见 `docs/research/competitor-layout-review-2026-11-29.md`。以下为原版基线背景：

见 proposal.md 的动机与范围。实际代码为 React 17、TypeScript、CRA 5，入口 `src/index.tsx` 使用客户端 ReactDOM.render；`public/index.html` 的 root 为空，带原站广告/CMP脚本、域名和社交信息。`App.tsx` 首页为 Help、游戏在 /game，布局使用绝对定位。Header 自带 H1；Globe 根据设备判断固定为 320 或 600 像素。

`answer.ts` 从国家数据和模块加载时计算的本地日期确定答案；`Game.tsx` 已有通过 query 参数进入的练习分支。猜测和统计保存于 localStorage，原版 share 标题误写为 Plurality Stats。距离为边界离散点的最短球面距离近似，不是首都距离。此前仅验证开发编译及 HTTP 资源可用，尚未完成真实浏览器交互或生产构建验收。

## Goals / Non-Goals

**Goals:**

- 在保留地球和主要玩法代码的前提下，让索引内容初始可读、游戏首页可玩、双端布局稳定。
- 用一份内容来源生成英文页面，保持静态正文、帮助、元信息和规则一致；保留原版视觉与单列玩法，首屏直接输入与操作地球。
- 以页面加载时的当地日期绑定本局答案、进度与统计；开页跨日不打断本局。

**Non-Goals:**

- 本轮不迁移 Next.js、不引入 SSR 服务或后端数据库；不重写地图数据和距离算法。
- 不增加其他游戏页、排行榜、翻译站群、练习模式或以堆积文章扩大范围。

## Decisions

### 1. 保留 CRA，增加构建时静态页面壳

建立统一英文内容数据及小型 Node 生成器：生成可编辑预览所需的 `public/index.html`，生产构建后保留带正确哈希资源引用的首页，并输出 `404.html`。关于与隐私文案留在源码中，首版不输出页面。开发与生产使用同一内容源，不手工维护两套文案。首页 shell 的 header、单一 main、游戏挂载容器和规则正文位于 React root 外；React 仅控制游戏、设置与统计，不再另输出 H1/main 或重复帮助正文。静态按钮在 React 接管前禁用并提供加载反馈，帮助使用可用的页内链接。

核心正文始终对用户和搜索引擎显示；不做按 User-Agent 区分内容的动态渲染，也不把可读内容仅放入 noscript。生产构建检查生成 HTML，浏览器检查挂载后未重复。模板和内容写入源码，生成器明确输入输出，构建失败不沿用旧页面。相比迁移完整框架，这保留浏览器专用 WebGL 的加载方式并降低首版改造成本；相比只加 meta，能够提供真正的正文。

### 2. 首页结构与原创内容契约

默认站点语言为 `en`；中文仅用于 OpenSpec 与内部文档，不新增语言索引页。站点现有语言/主题能力优先保留为游戏设置，初始页面及其主 heading 不随设备语言切换；本次不扩写多语言 SEO 文案。

建议英文元信息草案，最终在实现时按真实行为检查：

- Title：`Globle Unlimited — Daily Country Game, Unlimited Guesses`
- Description：`Play Globle Unlimited and find today's mystery country with unlimited guesses. Follow color and distance clues, track your streak, and return for a new daily puzzle.`
- 游戏下方正文简介（不放进独立首屏宣传区）：`Guess one mystery country each day with as many guesses as you need. Use warmer colors and distance clues to narrow it down. A new daily puzzle is available from midnight in your local time. Refresh to start it; an open game stays on its original puzzle.`

字符长度仅为编辑复核参考，不为凑长度追加关键词。首页正文目标是解决问题，不设最低词数、图片数或关键词密度。建议 heading 顺序如下，heading 文案在本提案中为原创初稿：

| 层级 | 英文标题 | 内容职责 |
| --- | --- | --- |
| H1 | Globle Unlimited | 顶部紧凑站名即全页唯一主标题，不另建大标题区；游戏用短文字说明 daily + unlimited guesses |
| H2 | How to play Globle Unlimited | 三步说明：输入国家、观察反馈、继续缩小范围 |
| H2 | Understand the color and distance clues | 默认颜色与近似边界距离；深色/高对比模式的差异 |
| H3 | A worked example | 与每日选题无关联的固定演示场景，明确标注为示例，按实际距离/颜色算法核对；不读取或提示当日答案 |
| H2 | Daily puzzles and your statistics |当地零点切题、刷新保存、连胜和统计口径 |
| H2 | Frequently asked questions | 下面的真实常见问题 |
| H3 | Is there a limit on guesses? | 每局无限猜，非法/重复输入不计数 |
| H3 | Can I play more than one puzzle a day? | 首版每天一个，没有随机重开 |
| H3 | When does the mystery country change? | 每天当地零点提供新题；已打开的旧局可继续，刷新或重新打开才换题 |
| H3 | How are distances measured? | 数据边界离散点近似；接壤零距离不等于答案 |
| H3 | Where are my progress and stats saved? | 当前浏览器存储，不同步，无全球排行榜 |

顶部站名本身输出可见 H1，不放在按钮内部，不在后文重复主标题。游戏区域用具名 section（例如 aria-label）标识，不为SEO新增一个可见的“Play today's country puzzle”标题。按钮不用 heading。帮助直接定位规则，统计弹窗标题为 H2、必要小节 H3。404 是独立页面，拥有自己的一个 H1。视觉主次与语义主次一致。单一 H1 是本项目的清晰结构约定，不宣称多个 H1 就必然被 Google 惩罚。

内容只借鉴竞品覆盖的问题，不复制其句式、段落或介绍顺序；示例由本站数据实际算出并核对，再辅以适量图例及可访问文字。关于页准确说明独立改造和来源，不冒充原站；隐私页按实际网络请求和保存行为编写，不虚构运营信息。保留来源与许可证说明，与移除原站推广分开处理。

#### 2.1 游戏优先的页面顺序与新手提示

首页顺序为：紧凑原版风格顶栏（帮助/站名/统计/设置）→ 输入及提交、简短反馈/每日规则 → 地球 → 猜测记录与胜利反馈 → 原创简介、教程、距离解释、每日统计说明、FAQ → 简洁页脚。两端均使用居中单列游戏；不为桌面新建左右结果面板。不新增独立hero、宣传口号、eyebrow、DAILY PUZZLE装饰徽章、白色圆角游戏外框、阴影或营销卡片；保留按钮、输入等功能控件必要边界。固定演示用朴素文字/列表，教程不额外包装为步骤卡片。

顶部站名保留H1语义，视觉尺寸遵循原版紧凑栏；不因SEO把关键词另放大到首屏。地球上方仅保留普通短文字 Unlimited guesses，不展示日期或时区。当地零点、跨午夜和刷新换题的解释留在下方教程；不展示UTC或相关维基链接。原版背景/主题视觉优先沿用其关系；需要背景效果时使用本地资源或CSS，不恢复已删除的第三方图片/字体请求。已选A图标继续使用，不重新生图或扩展品牌设计。

新手提示放在输入区域附近，以普通小号文字展示 `Need help? How to play`；后半句使用真实 `<a href="#how-to-play">`，导航中的帮助也指向同一教程。提示常驻，不依赖新用户追踪、不使用弹窗/遮罩、不自动滚动、不阻挡提交，不要求阅读后才能玩。静态链接在React加载前与无JS时仍可用。点击后教程标题清楚可见，键盘焦点能到达目标（目标可设tabindex=-1），不被顶栏遮挡；减少动态效果偏好下不强制平滑滚动。跳转不重挂载游戏，不清空猜测、不更换题目、不修改统计。

所有区块在正常文档流中排列，游戏记录增加时自然推后正文；不沿用竞品absolute正文及固定1000px补位，也不固定整页高度或强迫地球占满100vh。缺少JS/WebGL时保留可读教程和局部错误提示。借鉴竞品的紧凑布局与静态正文，不照搬其重复H1、规则矛盾、游戏目录、广告或作者推广。

### 3. URL、元信息与抓取

首版仅索引 `/`，首页有静态 title/description、单一 H1 和绝对 self canonical。/game 用 301 或 308 归一到 `/`；/settings 归一到首页设置界面（例如 `/#settings`），帮助为 `/#how-to-play`。练习 query 不改变答案并被清除，查询变体 canonical 指向干净首页；不生成日期或国家答案页面。

修正 OG 使用 property 属性、图片绝对 URL 与正确站点身份；更换原创 favicon 和分享图，保留有用资源归属。robots 允许正式页面并声明绝对 sitemap；sitemap 仅列上述正式 200 canonical URL，不使用自动刷新日期伪造 lastmod。预览 noindex 用响应头验证，不能仅靠 robots 禁爬代替。

首版可输出与可见信息一致的 WebSite 和 VideoGame JSON-LD，字段仅含已确认信息；不输出虚构评价/评分、不为游戏主页强加 Article/HowTo，也不把 FAQ 富结果作为交付条件。最终类型与字段在实施时用官方文档和验证器核查。

补齐审计细节：所有页面导航采用真实 `a[href]` 和描述性文字，游戏操作使用 button，避免 onclick 跳转充当站内链接。title、description、canonical 与适用 meta 必须处于有效 head；不设置 meta refresh，正式环境同时核对 meta 和响应头中的索引及摘要限制，不误用 nosnippet、max-snippet:0 或覆盖核心正文的 data-nosnippet。robots 校验指令与 Googlebot/Bingbot 路径，sitemap 校验 XML 语法及绝对 URL。viewport 使用 `width=device-width, initial-scale=1`，不限制缩放；单英文索引版本不添加虚构 hreflang。

本期使用已对齐的 `Globle Unlimited` 名称，统一站点标识、OG site_name、manifest、分享、页脚及适用 WebSite.name，不将另选品牌作为开发前置条件。不得借 sameAs/alternateName 冒认竞品或原版官方关系；关于页准确说明独立运营与来源。此前品牌讨论保留于研究记录，不作为待确认任务。

#### 3.1 原创 favicon 与多平台图标

实施时先提供 2–3 个原创图标候选，以简洁地球/国家猜测为探索方向；不放完整品牌长文字，不照搬原站或竞品轮廓与配色。可以用生图工具探索方形高分辨率母图；若最终是简单几何图形，优先整理成可维护 SVG，避免直接缩小复杂插画。先比较 16/32/48 像素实际显示及浅/深标签栏，再交用户选定方向；此为本地视觉选择，不涉及部署许可。

定稿后保存母图、生成提示词（使用生图时）、工具与转换说明到仓库开发资源目录。使用 RealFaviconGenerator 或本地可重复转换，从同一母图生成 `favicon.ico`（含 16/32/48）、96×96 PNG、180×180 Apple touch icon，以及现有 manifest 所需 192×192/512×512 PNG。保留合理安全边距，Apple 图标采用实色背景，不把普通图标直接声明为 maskable；本期不新增 PWA 安装/离线能力。SVG 仅在实际具备合适矢量源时提供，保留 ICO/PNG 回退。

检查生成器输出而非整包盲拷：静态模板中首页与 404 共用同一套 icon/apple-touch-icon/manifest 引用，本站名称和路径一致；只保留需要的文件与标签。图标使用稳定 URL，站点及图标资源允许抓取，正式域名上线后核对状态码与 MIME。搜索结果是否及何时展示图标由搜索引擎决定，不能把标签存在视作已经展示。社交分享图使用同一视觉语言另行排版，不能直接把小图标拉伸成 OG 图。

本地验收覆盖文件格式/真实尺寸、ICO 内嵌尺寸、manifest 引用、无失效请求、小尺寸辨识度和浅/深背景；有相应环境时检查 Safari 主屏图标并记录未覆盖项。纳入实施后的独立 subagent review，与现有24项对照表一起提交证据；远程检查仍等用户审核并允许部署。

### 4. 每日状态和存档

保留原版在页面加载时确定日期和答案的方式，沿用设备当地日期。本局打开后固定题目：即使跨过当地零点、切换标签页或重新聚焦，也继续原来的国家与猜测，不主动清空或替换。

次日刷新或重新打开页面时，才按新的当地日期进入新题；旧题的猜测不带入新题。同一当地日内刷新仍恢复同一道题及进度。跨日后继续旧局并获胜，统计和分享仍记在该局打开时的题目日期。不增加定时切题、聚焦切题或提交前自动换题逻辑，也不需要可更新的 puzzleId。

优先沿用原版 guesses/stats 存储结构，不做复杂旧存档迁移；仅统一日期口径并保留损坏或不可写存储的基础容错。新域名不迁移原站的跨域记录。已有练习参数关闭，避免隐藏入口使 FAQ 失真。

### 5. 双端布局与性能

将 App 绝对铺满布局改为正常文档流，游戏和正文各自限宽；地球根据容器尺寸响应，避免 320/600 的设备判断。保持原版字体、主题、控件及单列视觉关系，覆盖浅色、深色和高对比度下的文字与反馈；必要修改限于响应式、可访问性、SEO语义及已确认清理，不做全面视觉重写。撤掉上一轮实现新增的hero、装饰标签、游戏卡片和桌面分栏。

保留懒加载地球及固定占位空间；首屏文字和导航不等待地图，非首屏示例图片可延迟加载，首屏关键资源不机械 lazy。移除广告/CMP及统计推广块，检查字体、纹理是否需要本地化与压缩。WebGL 或关键 chunk 失败由局部错误状态接管，保留规则正文。

首屏验收同时检查高度：320×568、375×667、390×844、768×1024、1440×900（另含1280×720桌面）。在无猜测初始状态、浏览器100%缩放下，不滚动即可看见完整输入/提交和至少一半高度的地球；教程与宣传文字不得将游戏推出首屏。长猜测列表在地球后正常延伸，手机键盘出现时输入可见、可提交，允许正常滚动而不要求键盘占位后仍显示完整地球。先提供桌面/手机首屏截图供用户核对原版方向；用户未批准的视觉扩展不能因自动测试通过视为接受。

验收按 320/375/390/768/1440 宽度、移动横屏、200% 缩放、键盘流程和真实触屏或设备模拟执行；测试桌面 Chrome、移动 Safari 与 Chrome 的主要操作。对代表移动环境记录 Lighthouse 和网络情况，优先修复内容可见性、阻塞、明显布局跳动和操作卡顿。LCP≤2.5s、CLS≤0.1、INP≤200ms 作为后续真实访问 p75 的体验目标；本地实验测试不冒充现场数据，也不以单次审计总分作排名保证。

### 6. Cloudflare Pages 静态部署

部署分为“本地准备”和“审核后远程执行”。本地阶段可编写配置、生成静态产物并在 localhost 检查；所有远程预览也属于部署，必须等用户审核当前改造并明确允许部署。不得提前创建/连接会自动发布的 Pages Git 集成，或向已绑定的部署分支推送触发发布；也不得提前修改线上域名、DNS 或提交 Search Console。批准提案、要求开发、构建成功、账户可用都不替代这次审核。到达门槛时交付具体本地版本、改动清单、双端与 SEO 验收记录，部署任务保持未完成。

提案选择 Pages 连接当前 GitHub fork，以 master 为生产分支，`npm ci` 后执行生产 build，输出 `build/`。运行时版本在验证可用后固定并记录；旧锁文件若需要调整，先复现生产构建错误再最小修复，不顺手全面升级依赖。

在根产物提供真实 `404.html`，避免默认 SPA fallback 把所有路径返回 200。`/about`、`/privacy` 和旧 `/info` 首版返回 404，帮助与设置使用首页 hash；`_redirects` 处理已知旧路径。使用 Pages 自定义域名和 Cloudflare 规则归一 HTTP/www/默认生产域名，避免循环和影响分支预览。依赖 Pages 的预览 noindex 默认行为但逐个检查实际响应，必要时补充环境配置，不能对全部产物无条件加 noindex。

不添加应用后端、题目 API 或存储服务。搜索站点验证优先采用 DNS，避免与 HTML 发布耦合；只有获得对应账户权限时才实际提交 sitemap，不把缺少 Search Console 授权阻塞已完成的网站构建。

### 7. 原站内容、广告与资源专项清理

以下清单来自当前源码检查，是后续实施清单，本次仅修改规格。删除前检查引用，删除后同时检查源码、产物、完整界面和网络，不只用 CSS 隐藏模块。

| 范围与现有位置 | 处理要求 | 验收依据 |
| --- | --- | --- |
| `src/components/Footer.tsx`：原作者主页、Twitter、个人 GitHub 图标入口 | 删除个人导流和“by The Abe Train”的运营呈现；改为一行居中的本站版权文字 | 首页及所有调用 Footer 的位置均无旧社交按钮 |
| `src/pages/Info.tsx`：联系原作者的 GitHub/Twitter 指引 | 删除旧联系路径；FAQ 使用本站准确说明，未提供本站联系方式时不虚构联系方式 | 帮助及各可达语言不再引导向原作者报错或私信 |
| `src/i18n/messages/*`：Footer1/2/3、a7 等原作者/捐赠文案 | 删除无引用文案或同步替换仍使用的文案，不能只改英语后切换语言又出现旧内容 | 逐项检查可达语言和 key 引用 |
| `src/components/Statistics.tsx`：Plurality 推广和错误分享标题 | 删除推广区及其专用按钮、图片引用；分享标题改本站品牌 | 统计弹窗无外部游戏推广，分享内容属于本站 |
| `src/components/Auxilliary.tsx`：Globle Capitals 广告；Header/Auxilliary 的广告注释残留 | 删除首都版推广、广告空位与相关注释/失效导入 | 游戏反馈区没有首都版链接和空白推广位置 |
| `src/components/SnackAdUnit.tsx` 与 `src/App.tsx` | 删除广告组件、loader、全局调用、移动/桌面广告分支、unit/site ID 和广告专用布局；设备判断若仍用于正常功能则保留 | 无 snack loader 请求、发布者 ID 或占位容器，构建无失效导入 |
| `public/index.html`：snack CMP 与 btloader | 删除脚本和配置，检查生成模板同样清理；首版不添加替代广告/追踪服务 | 原始 HTML、产物与网络均无该两类服务 |
| `public/ads.txt` | 删除原站完整广告授权列表；首版没有广告，不保留旧发布者/转售商配置或以空壳掩盖残留 | 构建不再携带该文件及旧广告标识 |
| `public/index.html` 的 Twitter/OG、`Statistics.tsx` 分享文案 | 删除原作者 twitter:creator、替换原站域名与分享标题；保留正确的 twitter:card/image 等通用分享元信息 | head 与分享结果不指向原作者账号或旧域名 |
| `public/favicon/*`、`public/images/preview.png`、manifest | 换成本项目 favicon、预览图和品牌信息，清理被替换且不再引用的旧素材 | favicon、社交分享和 manifest 显示本站身份 |
| `public/images/plurality.png`、`src/data/social_svgs.json`、图标查找工具 | 删除无其他用途的推广图片及 Twitter/GitHub/coffee 图标条目；工具若仍被其他图标使用则保留 | 引用检查无悬空资源，构建无无用推广资源 |
| `src/components/BodyStyle.tsx` 的 CodePen/S3 背景、`src/index.css` 的 Google Fonts、`src/components/List.tsx` 的 flagcdn | 这些是显示资源，逐个核对用途、来源和体积；首版优先本地化或用现有样式替代。必须保留外链时记录理由和实际请求，并同步隐私说明 | 不以“清理广告”为由破坏背景、国旗、字体或地球；每项外部请求有明确用途 |
| README、来源/许可证、国家数据与必要素材归属 | 保留真实来源及历史记录；首版在 `license.txt` 保留原作名称、作者、站点和许可说明。网站不使用 GitHub 作为来源或联系入口 | 本站仓库、个人 GitHub 与 Issues 不出现在页面或站点元信息；Git upstream、fork 关系和仓库内来源记录保留 |

#### 公开名称、邮箱与身份信息替换表

用户已确认：本站运营姓名和邮箱上线后再添加，首版仅展示品牌；广告接入须待验证流量后再单独考虑，当前直接删除，不做预留广告组件、开关、占位或隐藏加载。

本次检查 `src`、`public`、`package.json` 与 README 未发现邮箱或 mailto 链接；已发现原作者显示名、Twitter creator、旧分享标题和 manifest 名称。实施时按下表复核所有可达语言、HTML、JSON-LD、manifest、分享文本及构建产物。

| 信息 | 替换/清理方式 |
| --- | --- |
| 主标题、页脚品牌、分享标题、manifest name/short_name | 使用 `Globle Unlimited`；必要的短名称仍使用同一品牌，不显示原站运营者名称 |
| `by The Abe Train`、各语言作者文案、`New game from the creator of Globle!` | 从运营区和推广区删除，不替换成用户真实姓名；原作作者归属仅在来源说明保留 |
| 帮助中“联系我、发 Twitter 私信、去 GitHub 提 Issue” | 删除旧指引；无已确认本站联系渠道时移除这段或仅保留客观规则说明，不改指向本站仓库 |
| 个人姓名、邮箱、公司和用户名 | 不从全局 Git 配置、提交记录、系统路径或登录账号读取并注入网站；不拿开发身份充当对外运营身份 |
| 本站联系姓名、邮箱、mailto、Contact/反馈入口 | 按用户决定上线后再加；首版不设置，不猜测 hello@/support@ 等地址，不显示占位邮箱、失效入口或虚构人员信息 |
| 原站邮箱/个人账号（若实施复核时发现） | 从页面、meta 和结构化数据的运营联系字段删除；源码来源/许可声明单独核对，不自动改成本站身份 |
| `twitter:creator` / `twitter:site` 与 JSON-LD author/publisher/contactPoint/sameAs | 未确认的账号和个人字段直接省略；需要组织/站点名称时使用真实本站品牌和正式 URL，不伪造 Person、邮箱或社交认证关系 |
| GitHub 按钮、Fork me、Source code、Issues 与仓库 URL | 不在页脚、导航、关于、FAQ、分享、SEO 元信息或源码注释中新增本站/用户仓库宣传；原站旧 GitHub 入口也删除，来源说明使用原作站点与许可信息 |
| Twitter Card 通用协议字段 | 保留正确的 card/title/description/image；这些是分享格式，不是个人账号，不因名称含 Twitter 就全部删除 |
| `package.json` 的 name/author/homepage/repository/bugs 等项目字段 | 当前 name 为 globle，改为 globle-unlimited 并同步锁文件；当前未配置的个人字段保持缺省，不补充用户姓名/邮箱/仓库；若设置 homepage 仅使用正式站点 URL |
| README、CHANGELOG、LICENSE、Git 远端与 fork 关系 | 属于开发和来源记录，不复制为站点内容，不将整个仓库当作静态发布目录；保留必要归属，不通过删除历史制造原创声明 |

生产只发布构建输出目录，排除 `.git`、OpenSpec、内部研究、仓库文档与环境文件；生产不公开源码映射，避免把内部路径和完整项目源码作为附带产物发布。检查页面源代码、JSON-LD 和自有资源是否残留本站仓库链接、开发姓名/邮箱。第三方依赖必需的许可证/版权注释与来源声明保留，不对整个依赖包执行粗暴的名字或 GitHub 字符串替换。

此处“不暴露 GitHub”指网站和发布产物不主动提供项目仓库入口或开发身份；移除网站链接不会改变已创建公开 fork 的可发现性。本次不修改 GitHub 仓库可见性、删除 fork 或重写提交历史。

清理不覆盖国家边界、别名、语言基础能力、距离算法、地球纹理及必要通用图标。移除广告后不连带删除仍被正常功能使用的依赖；依赖仅在确认全项目无引用时调整。清理检查分别列出“必须消失的运营引用”和“允许保留的来源引用”，避免使用全仓库 GitHub/Twitter 字符串零命中这种会误删署名的标准。

### 8. 竞品报告归档与实施后自检

此处自检的最终审阅必须使用独立 subagent review，不由主执行者自行判定通过。主执行者负责实现、执行检查、整理证据和修复；未参与对应实现的 reviewer 独立核对24项及其证据，并补充第3.1节图标专项验收，记录版本、审阅身份、发现问题、未验证项和结论。先完成本地 review 再交用户审核，获准部署后对远程检查项再次独立 review；修复须由 reviewer 复核闭环。subagent 不可用时不得把主执行者自查当作替代，仍标记独立审阅未完成。此要求不改变部署须经用户审核许可的门槛。

用户提供的 AITDK 报告原文保存为 `docs/research/seo-audits/globleunlimited-com-aitdk-2026-11-29.md`，配套对照表为 `docs/research/seo-audits/globleunlimited-com-review.md`。前者原样保留，后者逐项映射 24 个检查项和本站验收证据，结果初始均为“待验收”，不能把规格存在等同于测试通过。

本地完成 HTML、DOM、链接、移动和文件语法检查后，交付版本和报告供用户审核；平台响应头、HTTPS、远程爬虫访问及 AITDK 线上复测留到获准部署后补充。复测记录日期、URL、版本、结果和证据；不适用项解释原因。以无未解释 FAIL、关键问题闭环作为检查标准，不要求达到某个插件总分。报告中的458字、38个链接及19字符标题是快照观察，不是 Google 数量要求，也不照搬竞品缺少 canonical 的做法。

报告称一个 H1，先前浏览器观察到两个 H1，可能受到扫描状态或页面变化影响；本站验收覆盖初始 HTML、React 挂载与帮助/统计交互状态，不只测单一快照。报告描述的“server-rendered content”对我们落实为构建时生成的初始 HTML，不新增运行时服务端。

## Risks / Trade-offs

- [每日模式未覆盖无限局需求] → 全站直说每日一题，记录 Search Console 查询和用户反馈后单独提练习模式迭代，不在本次暗中扩功能。
- [静态 shell 与 React 双份结构漂移] → 单一内容来源，构建和浏览器均检查 heading、正文和链接；帮助复用锚点。
- [旧依赖与 WebGL 移动端开销] → 先验生产构建和真机，再按失败最小修复；功能失败需有局部提示。
- [当地日期边界] → 沿用原版设备当地日期规则并在教程说明；沿用原版存储结构，按当地题目日期恢复同日进度，不新增复杂版本迁移。
- [前端可读答案、可修改本地记录] → 统计明确为个人浏览器记录，不呈现具有竞争公信力的排行榜。
- [相似玩法难保证搜索差异化] → 用原创准确内容、实际提示示例、原创视觉标识与可用体验形成价值；不承诺收录和排名。
- [Globle Unlimited 与已有同类网站同名] → 本期沿用已对齐名称，以独立运营说明、准确来源及原创文案和图标避免身份误导，不冒认官方关系。
- [域名或部署账户尚未就绪] → 先交付本地静态构建和 localhost 预览；用户审核并允许部署后再处理远程平台，账户权限不能替代审核。

## Migration Plan

1. 保留当前可运行源代码与 lockfile 基线，按任务实施并记录最小依赖修复。
2. 完成原站清理、本地生产构建、日期与统计回归、静态内容/heading 检查和双端交互，交付本地地址、版本和检查记录供用户审核。
3. 等待用户明确确认当前改造通过并允许部署；此前不执行远程预览、正式发布、自动发布集成、线上域名/DNS 修改或搜索提交。
4. 获准后在授权范围内连接 Pages 并发布远程预览，核验 noindex、请求和路由；获准正式发布且具备域名权限后配置正式域名、别名重定向和 HTTPS。
5. 正式验收抓取文件与响应头，记录发布 revision；部署许可覆盖搜索提交且有 Search Console 权限时验证站点、提交 sitemap 并检查 URL。
6. 回滚到上一可用部署版本；沿用原版存储结构，不因回滚自动清空历史。首个版本尚无旧部署时，暂停正式切换并修复预览。

## References

- 用户提供的 on-page 指南：[on-page SEO 指南](../../../docs/on-page-seo-guidelines.md)。其文章字数、图片和链接数量建议不直接套用游戏首页。
- 本仓库竞品观察：`docs/research/seo-reference-review.md`。
- 本次HTML、挂载及布局检查：[竞品布局补充研究](../../../docs/research/competitor-layout-review-2026-11-29.md)，记录可借鉴结构及不照搬项。
- 用户提供的竞品 AITDK 报告原文：[globleunlimited.com SEO 审计](../../../docs/research/seo-audits/globleunlimited-com-aitdk-2026-11-29.md)（2026-11-29 归档，报告实际扫描时间未提供）。
- 本次规格缺口与实施后自检：[24 项审计对照表及品牌参考](../../../docs/research/seo-audits/globleunlimited-com-review.md)。
- Google title links：https://developers.google.com/search/docs/appearance/title-link （描述清晰、避免关键词堆积、明确主标题；字符数并非硬性要求）。
- Google spam policies：https://developers.google.com/search/docs/essentials/spam-policies 。
- Google canonical：https://developers.google.com/search/docs/crawling-indexing/consolidate-duplicate-urls 。
- Google 可抓取链接：https://developers.google.com/search/docs/crawling-indexing/links-crawlable 。
- Google 摘要控制：https://developers.google.com/search/docs/appearance/snippet 。
- Google 有效 head 元信息：https://developers.google.com/search/docs/crawling-indexing/valid-page-metadata 。
- Google 站点名称：https://developers.google.com/search/docs/appearance/site-names 。
- USPTO 名称混淆与完整清查：https://www.uspto.gov/trademarks/search/likelihood-confusion ；https://www.uspto.gov/trademarks/search/comprehensive-clearance-search-similar-trademarks （仅参考原则，未完成本项目名称权利清查）。
- Cloudflare 页面路由、404 和预览响应头：https://developers.cloudflare.com/pages/configuration/serving-pages/ 。

用户确认的统计面板调整：移除分享结果文本框（包括失败时的手动复制框）；保留分享按钮、成功/失败/取消提示，失败只提示重试或浏览器不支持。其他统计字段与界面保持不变。

用户确认的主题配色规则：浅色与深色共用原浅色的橙红距离渐变，正确答案始终绿色；主题仅影响界面与地球底图，不改变猜测提示色。地球、列表、示例使用一致标准。色盲与彩虹为独立主动选择的配色模式，色盲优先；教程完整解释并与实际函数一致。
