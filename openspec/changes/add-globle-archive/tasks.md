## 1. 归档日期与游戏状态

- [x] 1.1 将 `1970-01-01` 作为单一配置下限，本地昨天为上限；沿用当前 `answerForDay` 的日期映射，不修改 Country 首页选题。
- [x] 1.2 加入默认倒序的 7 个历史日、精确日期查找表单和单条结果。不默认选中、开始游戏或展示答案。支持起止提示、错误/空状态、Show answer / Hide answer 及本地日期更新。
- [x] 1.3 复用 Country 游戏渲染与输入逻辑，显式传入 Archive 日期对应答案并保持存储入口独立，复用地图、输入联想、校验、距离、颜色、提示、答案揭晓和猜测列表。
- [x] 1.4 对 Archive 猜测按日期单独持久化；验证空存档、已有进度恢复、跨日期切换、同日刷新/重访及 storage 不可用行为。
- [x] 1.5 完成态提供同日 `Play again`；仅重置当前 Archive 日期，确保其他 Archive 日期及 Country/Practice 状态与统计不变。
- [x] 1.6 沿用 Country `Game settings` 全部选项及共享设置存储，验证主题、Colour Blind Mode、Rainbow colors 与 Country suggestions 跨页面生效且优先级一致；Archive 不展示或改写 Country 每日统计，也不新增 Archive 累计统计。
- [x] 1.7 实现同页 Archive 列表/游戏切换、返回焦点、浏览器后退和携带 `?date=YYYY-MM-DD` 刷新和直接访问、无效参数回退；列表和查询结果按钮始终显示 `Play`。

## 2. 页面内容与 SEO

- [x] 2.1 新建 Archive 初始静态 HTML，使用唯一 `Globle Archive` 品牌 H1；按 `archive-search-landing` 的英文定稿实现唯一 TDH、开场简介、日期区及状态文案；验证正文和卡片在初始 HTML 可读。Archive Title 使用 `Globle Archive: Past Puzzles and Answers`，视觉顶栏仍显示 `Globle Archive`。
- [x] 2.2 添加 Archive 玩法说明和 FAQ 的逐字文案（将范围下限填入对应日期模板），使静态正文达到 audit 要求的 300 词以上；人工检查内容自然、未机械重复、与日期查找、答案查看、恢复及重玩一致。
- [x] 2.3 复核桌面/移动端布局、heading 树、游戏与首页 UI 对齐；删除任何 `Globle Unlimited` 顶栏品牌字样。
- [x] 2.4 按规格位置、顺序、标题、描述和路径，在 Archive 加三张 Explore More 卡片，现有三页各追加 Archive 卡；共享卡片配置，不改现有卡片或顶栏入口。
- [x] 2.5 添加规范 URL、Archive 专用分享图与 OG/Twitter 文案、sitemap 条目；核对现有 Country 分支预览防索引实际响应；新 Archive 分支部署验证留到允许发布时，所有日期参数的 canonical/TDH 与主页面一致。
- [x] 2.6 更新 SEO 自动检查，按 `docs/on-page-seo-guidelines.md` 校验搜索意图、Archive TDH、H1/heading、自然且静态可读的正文/FAQ、关键词落点、卡片图片 alt、CollectionPage JSON-LD、锚点、内链、规范 URL、robots/noindex 和 sitemap。

## 3. 回归与验收

- [x] 3.1 回归 Country 首页选题、当地日期跨日、刷新恢复、猜测、配色设置及每日统计，确认行为未变。
- [x] 3.2 回归 Practice 与 Capitals 的题目、进度、战绩及 Explore More/通用主题设置，不引入交叉污染。
- [x] 3.3 验证默认 7 天、旧日期查询、下限/昨天/今天/未来、少于 7 天/空范围、无效日期、跨年、闰日、夏令时与跨午夜；验证多日期存档、完成后重玩、不剧透、共享设置及每日数据隔离。
- [x] 3.4 在桌面和窄屏执行真实浏览器验收；验证无存档、已有存档、完成态、存储不可用、键盘与触控流程。
- [x] 3.5 运行构建、现有单元测试和 SEO 检查；确认本地生产构建的 Archive canonical 可索引，并核对现有 Country 的 Cloudflare 预览防索引策略；不部署 Archive。
- [x] 3.6 按规格调用独立 subagent 审查、修复后回归。保留本地服务和改动供人工测试，不提交、推送或部署。

## 4. 待人工与上线验收（本次不部署）

- [ ] 4.1 用户在本地生产预览验证桌面/手机布局、按日查找、存档恢复、同日重玩及设置体验。
- [ ] 4.2 获准发布时才在实际 Cloudflare Pages 预览环境检查 Archive 响应的 `X-Robots-Tag: noindex`，并在正式发布后核对规范 URL、索引信号和 sitemap。
