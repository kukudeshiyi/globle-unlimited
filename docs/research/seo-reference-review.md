# Globle Unlimited 竞品与 SEO 参考

观察日期：2026-11-29。本文是研究记录，不是开发规格。

## 已核查的事实

参考站：https://globleunlimited.com/

- 浏览器可见原版 Globle 的帮助、统计和设置入口，页脚写有 Globle Fork by MhdTarek。
- 初始 HTML 包含游戏介绍、玩法、胜利统计说明及大量相关地理游戏链接；正文不完全依赖游戏 JavaScript 渲染。
- 首页有游戏内与正文两个 H1；这不是我们需要照搬的结构。
- description 与 Open Graph description 写有 6 attempts；正文明确说 infinite attempts，存在规则矛盾。
- 帮助说明刷新会产生新国家，同时保留每天一个国家的说明；页面内容存在不一致。
- HTML 抽查未发现 rel=canonical。
- 这些是页面观察，不能据此证明它的排名、流量或某项做法的因果效果；未获取 Search Console、外链或性能实测。

## 借鉴方向与首版建议

- 保留首页直接玩游戏的入口，同时提供初始 HTML 可读的原创规则、示例与常见问题。
- 保持单域名、单站点、一个主要关键词；不照搬竞品的大量游戏目录。
- 依据实际程序撰写英文文案：猜测次数、每日更新时间、距离和颜色含义、统计保存方式需要准确。
- 可以保留原版玩法代码，页面品牌、说明、示例与视觉表达需独立设计。不能仅替换竞品文案的同义词。
- 第一阶段通过准确说明、清晰提示、良好的移动端与桌面体验提供价值，不强行为差异化增加大量功能。
- 准确配置标题、描述、站内 URL 的 canonical、robots 和 sitemap；这些不能保证索引或排名，也不能把复制内容变成原创内容。
- 后续需重新确认 unlimited 搜索意图：该竞品的帮助明确宣传刷新即可换国家。我们目前选择每日一题、每局无限猜，仍有意图覆盖差距；练习模式是否提前应在规格阶段明确讨论。

## Google 官方依据

1. Spam policies — Scraping / Scaled content abuse
   https://developers.google.com/search/docs/essentials/spam-policies
   官方举例包括复制后轻微改写、以及大量无额外价值的内容。应提供原创内容或对用户有用的独特价值，而不是围绕规避识别进行设计。
2. Canonicalization
   https://developers.google.com/search/docs/crawling-indexing/consolidate-duplicate-urls
   对重复或非常相似的页面，Google 会选择代表 URL。canonical 是信号，不保证 Google 一定采用，也不是处理内容原创性问题的工具。

## 本地预览

目录：仓库根目录

```sh
npm ci --no-audit --no-fund
BROWSER=none HOST=127.0.0.1 PORT=3000 npm start
```

本次已安装依赖，开发服务器编译成功，无编译问题；首页及开发 bundle 均返回 HTTP 200。浏览器打开预览时控制连接超时，因此尚未确认实际游戏交互和 WebGL 渲染。
