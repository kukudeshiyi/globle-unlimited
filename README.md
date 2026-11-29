# Globle Unlimited

基于原版 Globle 的每日国家猜谜游戏。按设备当地日期每日一题，单局不限猜测次数；页面打开跨午夜继续原局，刷新或重新打开才载入新日期。本站名称与目标域名为 Globle Unlimited / globleunlimited.app。

## 本地开发

使用 Node 20.19.5（见 `.nvmrc`）与 npm 10。

```sh
npm ci --no-audit --no-fund
npm start
```

`prestart` 从统一内容源生成静态页面；游戏由 React 挂载。改动 `site/content.mjs` 后重启开发命令，或运行 `node scripts/generate-site.mjs` 后刷新。

## 生产构建与本地预览

```sh
npm run build
npm run preview
```

访问 http://127.0.0.1:4173 。`scripts/build.mjs` 先清理输出，CRA 构建后生成 404 与搜索文件。关于与隐私文案留在源码中，首版暂不发布。`build/` 是唯一发布目录，无需运行服务器端应用。生成器只在开发启动/构建时执行。

Cloudflare Pages 连接 GitHub 仓库，以 `master` 为生产分支。构建命令为 `npm run build`，输出目录为 `build`，项目根目录由仓库根目录提供，Node 版本由 `.nvmrc` 指定。正式域名为 `globleunlimited.app`。

## 内容与资源维护

- 英文文案、规则、FAQ、标题和元信息：`site/content.mjs`，页面生成：`scripts/generate-site.mjs`。生成文件不作为独立文案来源。
- 响应式样式：`public/site.css`。地图与距离仍使用原版国家数据/算法；固定演示使用同一算法构建生成，证据见 `docs/research/worked-example.json`。
- 图标：用户选择 A「地球＋红点」。母图、提示词、选定记录见 `docs/assets/brand/`。使用安装 Pillow 的 Python 运行 `python3 scripts/generate-icons.py docs/assets/brand/candidate-a.png`；发布全部尺寸图标和独立1200×630分享图，内部母图不发布。
- 纹理与来源/清理记录：`docs/provenance/resources.md`；上游 README 保存在 `docs/provenance/upstream-readme.md`，许可证保持在 `LICENSE` 和发布目录的 `license.txt`。
- 不要随意改变国家数据排序/选题参数，否则同一天更新版本可能改变答案。没有防用户修改系统时间或读取客户端答案的机制。

## 本地验收

```sh
CI=true npm test -- --watchAll=false --runInBand
npm run build
npm run seo:check
```

浏览器检查使用 Playwright 和已安装的 Chrome、WebKit；可在独立工具目录安装 Playwright，然后通过 `PLAYWRIGHT_MODULE` 指定其绝对模块路径，避免为应用新增运行时依赖：

```sh
PLAYWRIGHT_MODULE=/absolute/path/to/playwright node scripts/browser-check.cjs
PLAYWRIGHT_MODULE=/absolute/path/to/playwright node scripts/extended-browser-check.cjs
```

运行前保持 `npm run preview` 启动。浏览器脚本检查的是本地生产构建，输出在 `docs/research/local-validation/`；SEO静态证据在 `docs/verification/`。WebKit引擎与触摸视口测试不等于真实iPhone，实验室性能不等于线上Core Web Vitals。24项SEO矩阵见 `docs/research/seo-audits/globleunlimited-com-review.md`，竞品报告是参考而非本站实测。

本期无账号/服务端/排行榜/练习局/广告/分析器。统计与设置在浏览器localStorage保存，不同步跨设备。上线后姓名、邮箱及广告另行迭代。
