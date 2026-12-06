# 本地实施交付记录

日期：2026-11-29。基线Git：7fe4ae74321c94f049631eb8c9c35982aa809bc6；当前为未提交工作区。精确生产文件指纹见 `docs/verification/build-sha256.json`，本次不推送、不部署。

## 已完成改造

- 保留原版游戏引擎与国家/领地/别名/近似距离数据，采用设备当地日期开页固定题目，无限猜测；跨午夜保留原局，刷新切日期。
- 原 Footer/Help/Info 的运营入口、个人联系方式、GitHub/Twitter、广告组件/CMP/ads.txt、Plurality/Capitals与独立推广素材已清理；原作及许可留在 About/license。
- 共享本地存储容错、当日重复获胜防重计、连胜间隔处理、无答案分享、分享失败手动复制、弹窗焦点管理与恢复。
- 英文原创规则、FAQ与固定演示，通过构建生成可直接读取的HTML；一个H1、对应H2/H3、真实链接、独立About/Privacy、元信息/canonical/robots/sitemap/404。
- WebSite JSON-LD只表达网站名/URL；不另行输出VideoGame，避免两种实体混用及不必要重复，本期不以富结果为目标，无评分/reviews/sameAs冒认。
- 选择A「地球＋红点」：ICO16/32/48、PNG16/32/96、Apple180、manifest192/512，独立1200×630分享图。母图/候选/提示词保留内部；发布目录无研究文档/环境文件/源码映射。
- 原第三方背景与字体改系统字体/CSS；移除国旗网络请求。两张地球WebP分别缩至67,910/106,044字节；首包gzip由基线483.04KB降至350.87KB左右，地球引擎仍约272.55KB另加载。

## 可复现验证

- `npm ci --no-audit --no-fund`：基线干净安装成功；当前生产构建成功。
- `CI=true npm test -- --watchAll=false --runInBand`：4个业务测试通过，覆盖UTC/连胜/损坏存储/分享身份。
- `npm run seo:check`：三个可索引页面静态检查通过；证据 `docs/verification/seo-local.json`。
- `scripts/browser-check.cjs`：17项通过，包含Chrome游戏/获胜/刷新/午夜/320–1440布局/键盘设置/存储异常/WebGL失败/无JS正文/WebKit触摸视口。详见browser-results.json及桌面/移动截图。
- `scripts/extended-browser-check.cjs`：7项通过，分享/复制的成功、失败、取消不改变统计；Tab可到结果文本；间隔显示连胜0；chunk失败保留游戏输入及规则。
- 图标格式/尺寸、manifest资源、XML解析、本地HTTP 200/301/404与MIME：assets-http-results.json。小尺寸浅深背景：icons-small-backgrounds.png。
- 新版独立review身份 `/root/revised_ui_review`；当前报告见independent-review-revised.md。旧版independent-review.md仅保留历史，其连胜与textarea焦点问题已修复并通过回归。

## 验证边界

- WebKit引擎测试不是实际iPhone Safari；没有真实手机设备性能或真实浏览器200%UI缩放操作证据。缩小视口验证重排及viewport不禁缩放已完成。
- 移动性能见mobile-performance.json：本地Chrome390×844触摸视口、4倍CPU、1.6Mbps/150ms、软件WebGL、未压缩本地静态响应。仅实验室单次样本，加载时间受未压缩约1.1MB主脚本与约1MB地球引擎影响，需正式CDN压缩后再测。地球独立加载、输入不依赖地球就绪。
- 远程Cloudflare路由/域名/HTTPS、预览noindex、线上AITDK、抓取/索引/Search Console均未执行，需用户审核后明确授权部署。

移动实验室样本（2026-11-29T10:19:41.747Z）：LCP约928ms，输入可用约6.37s，提交响应约173ms，CLS约0.0319。补充React挂载前的响应式高度预留后，CLS从修订中间样本0.1506降至当前值。输入冷启动等待仍需在获准部署后用CDN压缩环境复测；本地未压缩样本不代表真实手机或现场CWV。

## 新版 UI 修订（2026-11-29）

根据用户审核意见撤回上一轮宣传式视觉：删除独立 hero、大标题宣传区、eyebrow、游戏白色卡片、桌面左右分栏及多余首屏留白；恢复紧凑顶栏、输入、地球、记录、正文的居中单列顺序。顶部 `Globle Unlimited` 为紧凑唯一 H1。输入区提示改为 `Need help? How to play`，真实锚点在无 JavaScript 时也存在；点击后 URL 为 `#how-to-play`，教程标题获得焦点，不影响题目、猜测或统计。

新版截图：`desktop-ready.png`、`mobile-ready.png`。新版回归：生产构建、`npm run seo:check`、4项单元测试、17项基础浏览器测试通过；新增锚点在 JS/无JS、焦点和移动视口检查通过。新版独立 review 已由 `/root/revised_ui_review` 完成，无本地交付阻塞缺陷；最终视觉由用户审阅。最新17项基础、7项扩展及13项UI专项浏览器检查全部通过。六组指定尺寸均无横溢出、输入和地球完整可见，证据见revised-first-screen.json及ui-revision/ui-results.json。真实手机键盘和浏览器UI 200%缩放仍未覆盖。

## 首屏UTC文案收敛

根据用户最新意见，地球上方移除日期和UTC，只保留Unlimited guesses。下方Daily puzzles教程解释UTC全称、统一换题时间与当地时间差，并使用真实英文维基百科链接。选题、存档、统计与跨日规则不变。生产构建及三页静态SEO检查通过；具体产物见更新后的build-sha256.json。此前性能/六尺寸截图为同一布局修订的上一文案版本，新版仅移除同行日期文字并增加正文解释。

## 恢复原版当地日期规则

根据用户决定，已撤回统一UTC换题，改为设备当地日期；页面加载固定本局，跨当地午夜或重新聚焦不换题，刷新后才读取新日期。统计与分享沿用本局当地日期，移除UTC标签/教程/Wiki链接。日期差仍使用日历日期序号计算，避免夏令时影响连胜；内部Date.UTC仅用于日期编号，不决定玩家时区。规格、README及英文正文同步。上海与洛杉矶时区各4项业务单测通过；最终浏览器针对性证据见local-day-check.json。本次按用户要求不启动独立review；此前review和性能报告保留为历史版本证据。

## 当地日期核心逻辑复测（2026-11-29）

用户要求确认恢复当地日期后的核心逻辑。本轮未调用独立review。当前实现与构建完成17项浏览器回归；Asia/Shanghai及America/Los_Angeles环境各4项业务测试通过。新增scripts/local-date-check.cjs在生产预览验证上海跨年、洛杉矶当地午夜、纽约春季23小时及秋季25小时日期间隔。每个场景验证同日刷新恢复猜测、跨日聚焦继续旧题、旧题答案仍可获胜、统计及分享记旧题日期且无UTC、次日刷新清空当日猜测保留历史、次日答案正确且连胜为2、获胜后刷新不重复计数。4个集成场景全部通过，证据local-date-regression.json；测试仅阻断地球chunk以隔离日期状态，实际地球及WebKit由17项基础回归覆盖。
