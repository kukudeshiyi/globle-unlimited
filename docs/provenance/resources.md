# 来源与资源处理

- 保留原版Globle的国家、领地、别名、距离算法与地球纹理；上游the-abe-train/globle，基线7fe4ae74321c94f049631eb8c9c35982aa809bc6。
- 原README原文保存为upstream-readme.md，LICENSE保持原文，网站关于页说明The Abe Train与原作站点，并提供许可文本。
- 当前游戏不再调用原帮助页的国家轮廓插图；其来源记录仍保留在上游README。
- 原背景的CodePen/S3图片由本地CSS色彩替代，字体改为系统字体。国旗装饰图片移除，保留完整国家名称及距离，不再请求flagcdn。
- day/night WebP保留原图内容并缩为1536×768；先用Pillow缩放为PNG，再经baoyu-compress-image脚本、cwebp、quality78压缩，输出分别67910与106044字节。原始文件可从Git基线取回。
- favicon母图与提示词见docs/assets/brand；由用户选定候选A，使用codex-image-2生成。网站不发布内部原图/提示词/候选/研究文件。
- 无广告、统计追踪、第三方字体或界面图像请求；辅助页外部链接只有用户点击后导航到目标。
