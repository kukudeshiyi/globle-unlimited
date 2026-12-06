# Spec Delta

## Purpose

定义面向美国英语搜索用户的首页内容、标题层级、元信息与抓取行为。让用户立即获得可玩的游戏和准确帮助，同时通过原创内容、统一 URL 和可读初始 HTML 表达本站主题及价值。

## ADDED Requirements

### Requirement: 首页立即满足游戏意图
首页 SHALL 以紧凑顶栏展示英文品牌，在顶栏下直接提供国家输入、提交及地球，不插入独立宣传hero或大标题介绍区；原创简介与教程 SHALL 位于游戏之后，并在同一页面承载游戏；介绍 SHALL 自然出现 Globle Unlimited，明确每日一个国家且无限猜测，不承诺无限局或引用无依据的排名。

#### Scenario: 新用户访问首页
- **WHEN** 用户首次打开首页且游戏资源加载完成
- **THEN** 无需先跳转帮助页即可提交猜测，且能看到每日题目与无限猜测说明

### Requirement: 初始响应包含核心可读内容
正式首页的初始 HTML SHALL 包含主 H1、简介、玩法、提示解释、每日规则和 FAQ；这些内容 SHALL 对所有用户可见，加载脚本后不重复渲染或被删除，不能仅存在于 noscript、canvas、图片或隐藏关键词块中。

#### Scenario: 不执行 JavaScript 抓取
- **WHEN** 直接请求正式首页或禁用脚本
- **THEN** 获得完整核心英文内容与 heading 层级，游戏区域说明需要 JavaScript

#### Scenario: 游戏加载完成
- **WHEN** 浏览器完成客户端渲染
- **THEN** 核心内容仍存在且只出现一份，不增加第二个主 H1

### Requirement: 语义化 heading 层级
首页 SHALL 将顶部紧凑站名作为唯一可见 H1“Globle Unlimited”，不另建占据首屏的大标题区；游戏区域 SHALL 使用具名语义容器，不为SEO增加展示性标题；用 H2 表示主要内容节，H3 表示隶属细节；heading SHALL 描述真实内容且不跳级，不用 heading 作为按钮或装饰文字，不在每个标题重复主关键词。游戏与导航控件 SHALL 使用独立语义和可访问名称。

#### Scenario: 检查完整页面标题树
- **WHEN** 检查初始 HTML 及交互后页面的 heading 树
- **THEN** 全页均只有一个 H1，主要节为 H2，其问题或示例为 H3；帮助和统计交互不引入额外 H1

### Requirement: 原创且可核对的规则内容
首页 SHALL 提供独立撰写的步骤、与每日选题无关联的固定演示场景、近似距离说明、当地日期规则、开页跨日继续原局及次日刷新换题说明、本地保存说明，并解释没有全球排行榜。演示 SHALL 明确标注为示例，不读取、提示或声称代表当日答案；演示国家、距离与颜色 SHALL 按实际算法核对。内容 SHALL 与实际程序一致，不复制竞品段落、图片及轻微改写文本，也不为凑篇幅添加无关游戏介绍。

#### Scenario: 规则一致性审阅
- **WHEN** 对照页面文案、帮助、meta description 和实际游戏
- **THEN** 对猜测上限、日期、保存、距离和配色的解释一致；固定示例标注为演示、与每日选题无关联，不读取或提示当日答案，也不承诺演示国家永远不会与某日答案巧合相同

### Requirement: 页面独立元信息
每个可索引页面 SHALL 在初始 HTML 中提供准确且唯一的 title、description、lang=en、自引用绝对 canonical；首页标题与描述 SHALL 自然包含主关键词，并与 H1 及每日模式一致。分享元信息 SHALL 使用本站域名、标题和图片，不残留原作者社交账号或竞品配置。

#### Scenario: 检查首页源码
- **WHEN** 请求生产首页并读取 head
- **THEN** 每类关键元信息只出现一次，canonical 为 https://globleunlimited.app/，分享资源可访问且不宣称六次或无限局

### Requirement: 原创且一致的站点图标
站点 SHALL 使用经用户选定的原创图标，从同一母图生成 ICO、96px PNG、180px Apple touch 与 manifest 的192/512px图标；所有静态页面 SHALL 引用同一套资源，名称和路径正确，不残留原站图标。图标 SHALL 在小尺寸及浅/深背景下可辨识，使用稳定且允许抓取的 URL，不将未适配图标标记为 maskable。母图和生成说明 SHALL 保留在仓库开发资源中；不为提供图标新增 PWA 功能，不承诺搜索结果展示。

#### Scenario: 图标设计与本地接入验收
- **WHEN** 用户选定候选并生成图标后，检查全部静态页面及 manifest
- **THEN** 各页面使用同一原创图标，文件格式及实际尺寸正确、引用可访问，16/32/48像素和浅/深背景显示清晰，相关证据纳入独立 subagent review

#### Scenario: 获准部署后的图标复核
- **WHEN** 用户审核并允许部署，正式站可访问
- **THEN** 核对图标和页面的抓取可用性、状态码及 MIME，不以搜索结果尚未更新图标判定代码失败

### Requirement: URL 与抓取信号一致
站点 SHALL 以 HTTPS 裸域首页为唯一主游戏 URL，旧 /game 入口和无效练习参数 SHALL 归一；站点图 SHALL 只列出可索引的正式 canonical 页面，robots SHALL 不阻止必要的脚本、样式和首页。未知路径 SHALL 返回真实 404，不批量回退为首页的 200 响应。

#### Scenario: 搜索引擎发现页面
- **WHEN** 检查 sitemap、robots、站内链接与 HTTP 状态
- **THEN** 它们引用同一正式域名，重复游戏入口不作为独立索引页，未知路径返回 404

### Requirement: 精简站内内容与可信说明
首版 SHALL 以单行居中文字显示本站版权，关于及隐私文案留在源码中。首页 SHALL 使用品牌，不展示本站运营姓名、邮箱或联系占位。

#### Scenario: 检查首版发布内容
- **WHEN** 查看页脚、站点地图及其构建产物
- **THEN** 页脚显示版权文字，站点地图只列首页，构建产物中没有关于及隐私页面

### Requirement: 结构化数据真实且克制
如提供结构化数据，站点 SHALL 仅描述页面实际可见的游戏和站点信息，不捏造评分、评论、奖项或价格优惠；FAQ 内容 SHALL 首先供用户阅读，不以 FAQ 富结果作为上线要求。

#### Scenario: 检查机器可读声明
- **WHEN** 检查 JSON-LD 及页面可见信息
- **THEN** 两者一致且语法有效；未实现或不符合适用条件的类型不输出

### Requirement: 有效元信息与摘要可用性
可索引页面 SHALL 将 title、description、canonical 和适用的 meta 放在有效 head 内；正式响应 SHALL 不误带 noindex、全站 nofollow、nosnippet、max-snippet:0 或阻止核心内容摘要的配置。旧 URL 归一 SHALL 使用 HTTP 永久重定向而非 meta refresh。

#### Scenario: 检查 HTML 与实际响应头
- **WHEN** 核查本地构建 HTML，以及获准部署后的正式响应
- **THEN** 元信息均处于有效 head，正式页面无意外索引/摘要限制或 meta refresh，预览 noindex 与正式配置分开

### Requirement: 可抓取导航与有效链接文本
首页及规则导航 SHALL 输出具有真实非空 href 的 a 元素，提供描述性可访问文本；不以只有 onClick 的按钮、空 href 或 javascript: URL 代替页面链接。猜测、统计等游戏操作 SHALL 继续使用合适的交互控件。

#### Scenario: 禁用脚本检查导航
- **WHEN** 不运行 JavaScript 检查页面导航和内部链接
- **THEN** 仍能找到并访问主要页面及规则段落，无失效锚点，不为增加链接数量生成无关目录

### Requirement: 抓取文件语法与移动配置可核查
robots SHALL 使用有效指令且不阻止 Googlebot/Bingbot 访问正式页面与必要资源；sitemap SHALL 为可解析 XML，并在 robots 中以绝对地址声明。HTML SHALL 提供 width=device-width, initial-scale=1 的 viewport，允许缩放；首版仅有英文索引页，不输出不存在的 hreflang 变体。

#### Scenario: 静态文件与移动配置检查
- **WHEN** 解析 robots、sitemap、HTML head 并执行移动端验收
- **THEN** 指令和 XML 有效，引用正式 canonical 地址，无禁止缩放配置及虚构语言页面

### Requirement: 新手教程有轻量可达入口
首页 SHALL 在输入附近展示普通文字提示 `Need help? How to play`，其中教程入口使用真实a[href="#how-to-play"]指向同页可见教程。该入口 SHALL 在JS加载前可用；页面 SHALL 不以弹窗、遮罩、自动滚动或强制先读帮助阻挡首次游玩。

#### Scenario: 新手打开教程后继续当前局
- **WHEN** 用户首次访问后提交一个国家，再通过鼠标、触摸或键盘打开新手教程
- **THEN** 定位到清楚可见的教程标题，键盘可到达目标，减少动态效果偏好被尊重；当前题目、猜测和统计不改变

#### Scenario: 无脚本时发现教程
- **WHEN** JS尚未加载或被禁用
- **THEN** 轻量教程入口和下方正文均存在，锚点能到达教程，不依赖React点击处理器
