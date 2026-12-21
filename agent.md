# 栗子贪吃蛇 · 项目维护指南

本指南适用于项目根目录。游戏使用原生 HTML、CSS、JavaScript、Canvas 2D 和 Web Audio。直接用浏览器打开 `index.html` 即可调试，无需安装依赖或启动服务器。玩家可以单独复制并打开 `栗子贪吃蛇.html` 离线游玩。

## 从哪里修改

| 文件 | 职责 |
| --- | --- |
| `index.html` | 开发入口、画布、计分栏、游戏面板、键盘提示和触屏按钮 |
| `style.css` | 棋盘比例、像素缩放、按钮状态和竖屏布局 |
| `forest.js` | 四季场景和动态粒子。切换主题和调整窗口时重绘背景 |
| `sprites.js` | 通用绘图函数、像素标题、栗子、奖杯、数字、按钮和木框 |
| `skins.js` | 皮肤图鉴、共用的蛇身和表情绘制、穿戴与本地保存 `chestnutSkin` |
| `themes.js` | 背景分页预览、棋盘配色、应用和保存 `chestnutTheme` |
| `records.js` | 本地昵称、已结束对局、今日和总榜的前十名，存储键为 `chestnutRecords.v1` |
| `profile.js` | 个人主页、昵称和头像编辑、最近 10 局分页 |
| `leaderboard.js` | 榜单分页、棋盘和日期筛选、昵称编辑、结算名次 |
| `game.js` | 棋盘、移动、碰撞、计分、输入、音效和存档 |
| `栗子贪吃蛇.html` | 由上述源码内联生成的单文件发行版 |
| `游戏预览.png` | 首屏截图。画面明显变化时重新截取 |

先修改分文件源码，再同步单文件版。保持脚本顺序为 `forest.js` → `sprites.js` → `skins.js` → `themes.js` → `records.js` → `profile.js` → `leaderboard.js` → `game.js`。其中 `game.js` 直接使用 `sprites.js` 定义的 `byId`、`rect` 等函数。保留中文界面、UTF-8 编码和离线运行能力，避免引入远程字体、图片或脚本。

## 修改时注意

- **布局**由 `setLayout()` 决定。视口宽高比小于 0.8 时使用 16×16 棋盘和触屏按钮，其他情况使用 24×14 棋盘。每格为 20 个画布像素。调整尺寸时同时检查 `#field`、`frame()`、蛇身和特效坐标。游戏中改变窗口大小应保留当前对局。
- **状态**通过 `change()` 切换，取值为 `ready`、`playing`、`paused`、`over`、`won`。只在 `playing` 推进移动。窗口失焦或页面隐藏时自动暂停。
- **输入**统一交给 `turn()`。最多缓存两次转向，按队列末尾方向判断能否转弯，禁止直接掉头。键盘、触屏按钮和滑动应遵循相同规则。
- **移动**由 `loop()` 累积时间，`move()` 每次推进一格。初始长度为 9，第一颗栗子在蛇头右侧 4 格。每吃一颗加 1 分、长 1 节。每步间隔为 `Math.max(86, 205 - score * 5)` 毫秒。
- **碰撞**以格子坐标为准。撞墙或撞到身体判负。未进食时允许进入本步即将腾出的尾格。`spawn()` 只从空格中选取栗子位置，无空格时判胜。
- **工具栏**由 `fitToolbar()` 设置紧凑模式。窄屏显示图标分数和简短按钮。低高度横屏隐藏标题和键盘提示，保留棋盘滑动操作。切换皮肤和主题只更新外观，不能重置对局。
- **显示与存储**保持各套皮肤与棋盘的对比度，保留像素锐利边缘。最高分和静音设置分别使用 `localStorage` 的 `chestnutHigh` 和 `chestnutMute`。存储或音频不可用时，游戏仍应可玩。
- **本机排行榜**仅在 `playing` 变为 `over` 或 `won` 时调用一次 `records.finish()`。重玩、暂停、刷新都不计入。按对局排名，分数相同时先完成者在前。总榜和今日榜均可筛选棋盘尺寸，每页 5 条。今日按设备本地日期计算。榜单使用当前浏览器的本地存储，离线文件换路径或换浏览器可能显示另一份记录。顶部最高分实时更新，可能包含未结束对局。

## 重新生成单文件版

在项目根目录使用 PowerShell 执行以下命令。最后一行会覆盖发行版。若调整了入口中的资源标签或增加了文件，请同步更新这段命令。内联脚本放在页面末尾，确保执行时画布和按钮已经存在。

```powershell
$ErrorActionPreference = 'Stop'
$html = Get-Content -LiteralPath 'index.html' -Encoding utf8 -Raw
$css = Get-Content -LiteralPath 'style.css' -Encoding utf8 -Raw
$link = '<link rel="stylesheet" href="style.css">'
if (-not $html.Contains($link) -or -not $html.Contains('</body>')) { throw '请检查入口标签' }
$html = $html.Replace($link, "<style>`n$css</style>")
foreach ($file in 'forest.js', 'sprites.js', 'skins.js', 'themes.js', 'records.js', 'profile.js', 'leaderboard.js', 'game.js') {
    $tag = '  <script defer src="' + $file + '"></script>'
    if (-not $html.Contains($tag)) { throw "缺少脚本标签 $file" }
    $content = Get-Content -LiteralPath $file -Encoding utf8 -Raw
    $html = $html.Replace($tag, '').Replace('</body>', "<script>`n$content`n</script>`n</body>")
}
Set-Content -LiteralPath '栗子贪吃蛇.html' -Value $html.TrimEnd() -Encoding utf8
```

## 交付前验证

项目没有内置测试命令。按改动范围在浏览器中检查以下行为，并说明实际验证了哪些项目。

1. 分别打开开发入口和单文件版，确认控制台无报错，断网后单文件仍能独立运行。
2. 开始后直行 4 步，确认得分从 0 变为 1、长度从 9 变为 10。后续栗子位置随机，核对最高分时以实际得分为准。
3. 测试方向键、WASD、连续转弯和反向输入。用空格或 P 暂停和继续，用 R 重玩。切换标签页后检查自动暂停。
4. 检查撞墙、撞身和再来一局。修改碰撞或生成逻辑时，额外覆盖进入腾出的尾格、只剩一个空格和填满棋盘的情况。
5. 在桌面和手机竖屏尺寸下检查棋盘、计分栏、按钮是否完整可见。测试滑动及触屏方向键。切换音效并刷新同一入口，核对静音状态和最高分。
6. 检查图鉴的 6 款皮肤、取消、换装和刷新恢复。确认对局中打开图鉴会暂停，换装后可继续原局。
7. 在 4 个主题间翻页，检查返回、应用、转屏、刷新恢复及继续原局。交替换装和切换主题，确保两项选择互不覆盖。
8. 通过标题旁的排行榜按钮、奖杯和结算提示打开榜单。测试空榜、正常结算、同分顺序、筛选、分页及刷新。改名后新对局应使用新名字，已完成的对局保持原名。
9. 检查个人主页的头像、累计栗子和最近 10 局。两处昵称编辑应互相同步，改名不改变历史名次或头像。单局结算只写入一次，个人统计与榜单读取同一份战绩。
