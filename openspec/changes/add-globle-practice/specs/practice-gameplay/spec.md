# Practice Gameplay

## ADDED Requirements

### Requirement: 练习答案的抽题范围

Practice SHALL 在开新局时按照设备当前本地日期，调用 Country 现有选题逻辑计算当日每日答案。Country 首页 SHALL 继续使用原有每日选题规则。Practice SHALL 从现有国家答案池排除该每日答案，再等概率抽题。点击 `New round` 时 SHALL 同时排除点击前当前练习局的答案。更早的练习答案可再次被抽中。所有因抽题条件被排除的国家仍可提交为猜测。

#### Scenario: 首次进入且没有可恢复的练习局

- **WHEN** 玩家打开 Practice 且没有可恢复的练习局
- **THEN** 游戏只排除当天的 Country 答案，从其余候选随机抽题
- **AND** 当天的 Country 答案可正常提交为猜测

### Requirement: 随机练习可随时换题

Practice SHALL 使用现有国家答案池和 Country 的猜测校验、颜色和边界距离反馈。猜中判断、颜色、边界距离、提示和答案揭晓 SHALL 使用当前练习局的答案。每局可提交任意数量的不同有效猜测，只有有效的首次提交增加猜测数，猜中后结束该局。游戏区 SHALL 沿用 Country 的布局，在地球下方、猜测列表前提供 `Show hint`、`Reveal answer` 和始终可用的 `New round`。

#### Scenario: 在任何阶段主动换题

- **WHEN** 玩家在未猜、猜测中、揭晓后或猜中后选择 `New round`
- **THEN** 游戏立即从当天的 Country 答案和点击前当前练习局答案以外的候选中抽题，开启新练习局，猜测数为 0，猜测列表、地图猜测标记、状态提示和答案揭晓回到初始状态，并准备接收新猜测
- **AND** 在新局可以猜测时，键盘焦点回到猜测输入框
- **AND** 浏览器存储可用时，即使还没有猜测，新局也立即成为下次刷新可恢复的当前局

#### Scenario: 查看提示或答案

- **WHEN** 玩家选择 `Show hint` 或 `Reveal answer`
- **THEN** 游戏分别显示当前练习局答案的英文首字母或完整名称，猜测数和胜场保持原值，未完成的局仍可提交猜测

### Requirement: Practice 和 Country 共用适用设置

Practice SHALL 沿用 Country 的主题、配色与国家联想设置面板和偏好。`Dark theme` SHALL 在三个游戏页共用。`Colour Blind Mode`、`Rainbow colors` 和 `Country suggestions` SHALL 在 Country 和 Practice 共用，两个配色开关同时开启时沿用 Country 的色盲模式优先规则。Capitals SHALL 保留自己的距离配色和独立的 `Capital suggestions`。

#### Scenario: 在游戏页间切换设置

- **WHEN** 玩家在 Country 或 Practice 更换主题、配色或国家联想设置后，打开另一个国家游戏页
- **THEN** 两页使用相同的主题、配色和国家联想偏好
- **AND** 打开 Capitals 时沿用同一深浅主题，仍使用 Capitals 自己的距离配色和首都联想偏好

### Requirement: 练习局在当前浏览器恢复

Practice SHALL 使用独立于 Country 和 Capitals 的浏览器存档，只保存当前局的局 ID、答案 ID、有效猜测序列、提示和答案揭晓状态、完成与结算状态。开局时立即保存，随后按状态变化更新。存档无按日期划分的有效期。重新打开时 SHALL 恢复当前局，并重建地图和距离。存储不可用时 SHALL 允许玩家在当前会话继续。

#### Scenario: 页面保持打开并跨过午夜

- **GIVEN** 玩家已有一局练习，页面保持打开
- **WHEN** 设备的本地日期变化
- **THEN** 当前局的答案、猜测、地图标记、提示、揭晓和完成状态维持原样
- **AND** 玩家此时选择 `New round`，按点击时的本地日期排除新一天的 Country 答案及当前练习答案

#### Scenario: 刷新或跨天返回页面

- **GIVEN** 浏览器已保存练习局，包括尚未猜测的局和已完成的局
- **WHEN** 玩家刷新或跨天重新打开 Practice
- **THEN** 游戏恢复相同的答案、猜测记录和其他已保存状态，首页和 Capitals 的存档各自保留

#### Scenario: 已保存的练习答案与新一天的每日答案相同

- **GIVEN** 已保存的练习局答案与新一天的 Country 答案相同
- **WHEN** 玩家跨天打开 Practice
- **THEN** 游戏仍恢复该练习局
- **AND** 下一次开新局按开局时的本地日期排除当天的 Country 答案，并排除被替换的练习局答案

### Requirement: 练习战绩按猜中的局累计

Practice SHALL 独立累计猜中的局数和这些局的有效猜测总数。战绩面板 SHALL 显示 `Rounds won` 和 `Average guesses`，平均值为已猜中局的有效猜测总数除以胜场数，有胜场时按 Country 的格式显示两位小数，零胜场时显示 `—`。战绩按累计值展示，无按日期划分的记录。玩家提交正确答案时该局结算一次，之前是否揭晓答案不影响结算。战绩面板 SHALL 提供经确认的 `Reset statistics`，清空练习累计且保留当前局及当前局的结算状态。

#### Scenario: 提交正确答案时结算

- **WHEN** 玩家成功提交当前练习局的正确答案，包括揭晓答案后的有效提交
- **THEN** 游戏结束当前局，累计胜场加一，有效猜测总数加上该局有效猜测次数，并更新平均值
- **AND** 仅查看提示、揭晓答案、提交无效或重复猜测均不触发结算

#### Scenario: 换局后保留累计战绩

- **WHEN** 玩家选择 `New round`
- **THEN** 练习累计胜场和平均猜测次数保持换局前的数值
- **AND** 上一局猜中时已计入的一胜和该局的有效猜测数继续用于累计，尚未猜中的局不参与累计

#### Scenario: 刷新和重置后避免重复计算

- **GIVEN** 当前练习局已猜中且已计入战绩
- **WHEN** 玩家刷新或跨天恢复该局
- **THEN** 练习战绩保持原值，已结算局不重复计分
- **AND** 玩家确认清空练习战绩后，当前局和结算状态仍可恢复，累计胜场和猜测总数保持为零，直至猜中新的练习局

#### Scenario: 清空战绩后完成当前局

- **GIVEN** 当前练习局还未猜中
- **WHEN** 玩家清空练习战绩后猜中该局
- **THEN** 该局成为重置后的第一胜，该局全部有效猜测用于计算平均值，每日题战绩不受影响
