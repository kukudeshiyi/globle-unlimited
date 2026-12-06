# 首发图标记录

2026-11-29：用户在候选预览后选择 A「地球＋红点」。

- 母图：candidate-a.png，原始输出1254×1254 PNG；生成模型gpt-image-2，接口custom，quality high。
- 生成提示词：prompt-a.txt；生成元数据：metadata-a.json。
- 此目录保留首发使用的母图和生成记录。线上图标后来已更新，部署产物位于 `public/favicon/`。
- 转换：`python3 scripts/generate-icons.py docs/assets/brand/candidate-a.png`，需要Pillow。
- PNG、ICO、Apple touch与manifest均从同一母图生成；分享图使用独立1200×630排版。
- 不使用maskable、不增加service worker或离线缓存；正式图标可抓取性待获准部署后核对。
