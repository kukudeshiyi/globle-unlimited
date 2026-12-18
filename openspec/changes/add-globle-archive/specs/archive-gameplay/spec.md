# Archive Gameplay

## ADDED Requirements

### Requirement: 默认浏览最近 7 个历史日，支持精确查找旧题

`/globle-archive/` SHALL 默认展示从设备本地昨天起往前 7 个日历日的归档题，日期由新到旧且不含今天；与有效范围取交集，少于 7 天就展示实际可用条目。默认不选中或打开任何一局，不预先揭晓答案。V1 可查范围固定从 `1970-01-01` 到设备本地昨天，含两端，不设滚动过期。日期运算以完整年月日为单位，不用过去 24 小时数或 UTC 的“今天”推算。

日期选择器 SHALL 允许选择或键入一个完整日期，采用同一最小/最大日期规则。范围显示实际起止日；`Find puzzle` 提交后只返回该日一条结果，显示日期和 `Play` / `Show answer`，不自动进入游戏或揭晓答案，也不改变下方近期列表的窗口。V1 不增加月份翻页、批量查询或逐日索引页。归档视图进入、返回或重新获得焦点时按设备当前本地日期更新范围；已打开的游戏不换题。

#### Scenario: 默认浏览过去一周

- **WHEN** 设备当地日期为 `2026-12-17`，玩家打开未指定日期的 Archive
- **THEN** 近期列表从 `2026-12-16` 倒序列到 `2026-12-10`，不包含 `2026-12-17`，也不选中或揭晓任何一局

#### Scenario: 查找超过 7 天的有效历史日期

- **WHEN** 玩家输入 `1970-01-01` 并选择 `Find puzzle`，该日期在范围内
- **THEN** 显示该日单条结果，近期列表保留；随后选择 `Play` 才在当前 Archive 页面打开该日期游戏

#### Scenario: 日期无效或超出有效范围

- **WHEN** 提交空值、无效日历日、早于下限、今天或未来日期
- **THEN** 显示对应错误，不保留可误操作的旧查询结果，不加载其他日期代替；近期列表仍可用

#### Scenario: 归档范围不足一周或为空

- **WHEN** 从起点到昨天少于 7 个可用日期
- **THEN** 仅显示已有日期；没有可用日期时显示空状态，禁用日期查询，不展示反向的日期范围或任何无效的 `Play` 按钮

#### Scenario: 仅查看答案

- **WHEN** 玩家对某个日期操作 `Show answer`
- **THEN** 对应日期的答案按需显示，不进入游戏，不提交猜测、不改写游戏进度及统计；可用 `Hide answer` 再次隐藏

### Requirement: 归档答案沿用 Country 日期计算且隔离每日规则

Archive SHALL 以选定的归档日期调用现有 Country 日期答案逻辑和同一题库。增加 Archive SHALL NOT 改变 Country 首页按设备本地日期选当日题目的行为、题目结果或午夜刷新规则。所选归档日不得以用户当前访问日替代。

#### Scenario: 对比同一题目日期

- **WHEN** 同一支持日期分别从 Country 对应每日题和 Archive 选择
- **THEN** 两处使用相同国家答案；Country 当前每日选题实现及首页状态不因 Archive 日期而改变

#### Scenario: 访问时跨越午夜

- **WHEN** Archive 游戏已打开后设备跨过本地午夜
- **THEN** 当前归档局仍维持所选日期和答案；不会自动切换题目或写入新日期的记录

### Requirement: 归档游戏沿用 Country 交互和设置

Archive 游戏 SHALL 复用 Country 游戏的游戏 UI、地图、输入校验与联想、颜色/距离线索、提示、答案揭晓、猜测列表、响应式适配和无障碍交互。Archive 顶栏 SHALL 显示 `Globle Archive`，不显示 `Globle Unlimited`。归档视图 SHALL 标明归档日期并提供返回归档的操作。

Archive 的设置面板 SHALL 提供与 Country 一致的 `Dark theme`、`Colour Blind Mode`、`Rainbow colors` 和 `Country suggestions` 设置。上述通用偏好跨 Country 与 Archive 共用，效果和优先级沿用 Country。Archive SHALL NOT 展示或修改仅属于 Country 每日游戏的 `Your statistics` 面板，也 SHALL NOT 新增 Archive 累计战绩；Archive 游戏页内的猜测数与完成结果仅对应当前所选日期。

#### Scenario: 归档与首页具有一致的游戏体验

- **WHEN** 玩家在 Archive 提交猜测、使用地图及检查线索
- **THEN** 地图、尺寸比例、输入和反馈行为与 Country 相同，只额外体现所选归档日期及 Archive 页面上下文。桌面和移动端 SHALL 共用 Country 的游戏容器、断点、地球尺寸及缩放组件，不为 Archive 另做游戏布局。

#### Scenario: Archive 不混用每日统计

- **WHEN** 玩家在 Archive 游戏中打开顶栏操作或完成归档题
- **THEN** 页面不显示 Country 每日统计面板或写入每日统计；所选归档日期的猜测数与完成状态仍可在归档游戏中查看

#### Scenario: 在 Archive 修改通用设置

- **WHEN** 玩家在 Archive 切换主题、色盲模式、彩虹颜色或国家联想
- **THEN** 设置面板与效果遵循 Country 现有行为，偏好共享；切换页面不丢失偏好，也不改变任何题目进度

### Requirement: 按归档日期持久保存进度

Archive SHALL 将有效猜测按归档日期分别存储于浏览器，完成状态可由该日期的有效猜测和谜底推导。本地存储可用时，进入一个日期 SHALL 恢复该日期之前保存的游戏状态；没有有效存档时开始一局干净的新游戏。任何 Archive 猜测与结果 SHALL 与 Country 每日统计/存档、Practice 进度/统计隔离。

#### Scenario: 重访已有进度的归档日期

- **WHEN** 玩家退出或刷新后再次对该日期选择 `Play`
- **THEN** 同一日期存档自动恢复，无需 `Continue` 操作；列表操作仍显示 `Play`

#### Scenario: 两个日期分别保存

- **WHEN** 玩家在日期 A 猜测，切换到日期 B 进行游戏，再返回日期 A
- **THEN** A、B 分别恢复各自猜测和完成状态，互不覆盖

#### Scenario: 完成归档谜题

- **WHEN** 玩家猜中归档答案
- **THEN** 仅将该日期的 Archive 局标记为完成；Country 每日胜场、连续天数、平均猜测数及 Practice 战绩保持不变

#### Scenario: 浏览器存储不可用

- **WHEN** 浏览器拒绝或无法使用本地存储
- **THEN** 显示与 Country 相同的存储不可用提示，并允许当前归档会话继续游玩；不承诺刷新后恢复

### Requirement: 完成后允许重玩同一日期

已完成的 Archive 谜题 SHALL 提供 `Play again`。玩家选择重玩后，只清除并重置当前归档日期局，再以相同谜题答案开始；其余日期存档和 Country/Practice 进度及统计均保留。未完成局不提供会无意清空状态的重开操作。

#### Scenario: 重玩已完成归档题

- **WHEN** 玩家在完成状态选择 `Play again`
- **THEN** 当前日期的猜测列表、地图标记、线索提示及完成状态重置，玩家可再次猜同一答案

#### Scenario: 检查其他数据不受重玩影响

- **WHEN** 玩家重玩日期 A
- **THEN** 日期 B 的 Archive 存档、Country 每日记录/统计、Practice 当前局/战绩及共享设置均不被删除或重算

### Requirement: 归档页导航和带日期访问可用

日期选择、`Find puzzle`、`Play`、`Show answer`、`Back to archive` 与 `Play again` SHALL 能通过键盘及触控访问。选择 `Play` 将同页游戏状态记为 `?date=YYYY-MM-DD`；该日期刷新或直接访问时走同一范围校验与存档恢复入口。无效日期参数回到列表并显示与查找一致的反馈，不自动代入其他日期。返回列表后焦点回到触发操作的日期项或日期选择控件；浏览器后退也能恢复先前的同页视图。正式内部链接 SHALL 使用描述性静态 `<a href>`。

#### Scenario: 返回日期列表

- **WHEN** 玩家从日期游戏选择 `Back to archive`
- **THEN** 页面回到归档日期列表，焦点位置可预测，所选日期保留或明确可再次选择

#### Scenario: 刷新已打开的归档局

- **WHEN** 玩家刷新有效的 `?date=YYYY-MM-DD` URL 或直接访问该地址
- **THEN** 打开同一日期游戏并恢复该日期的有效存档；如果没有存档则开始该日期的新局
