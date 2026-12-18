# 第一个界面

配置文件放在 `plugins/RainX/ui/` 下，文件名去掉扩展名就是界面名。例如 `lobby.yml` 对应 `/prainx open Steve lobby`。界面名支持文字、数字、`.`、`_`、`-`，最多 32 个字符且不超过 96 个 UTF-8 字节。

## 基本结构

保存为 `ui/lobby.yml`，重载后打开即可看到一个居中的窗口。点击按钮会收到欢迎消息并关闭窗口。

```yaml
no-pointer: false
origin: left-top
window:
  x: -1
  y: -1
  width: 200
  height: 100
  closable: true
  backdrop: '#9209101C'

groups:
  main:
    panel:
      type: color
      width: 100%
      height: 100%
      color: '#152031'
    welcome:
      type: button
      origin: center-center
      width: 120
      height: 24
      text: '你好, %player%'
      event: events.welcome

events:
  welcome:
    onClick:
      - '-msg &a欢迎你, %player%'
      - '-close'
```

把 [lobby.yml](examples/lobby.yml) 放在下发端的 `plugins/RainX/ui/`，在单服执行：

```text
/rainx reload
/rainx open Steve lobby
```

群组服在代理执行，把 `/rainx` 换为 `/prainx`。点击按钮后，聊天栏会出现带玩家名的消息，窗口随即关闭。

## 读懂这份配置

- `window` 定义可交互的窗口，`x: -1` 和 `y: -1` 使它居中。
- `groups.main` 先画背景，再画按钮。`main.welcome` 是按钮的完整路径。
- 按钮通过 `event: events.welcome` 引用事件。`onClick` 按顺序发消息、关闭窗口。
- 如果想让界面常驻屏幕但不抢占鼠标，将顶层 `no-pointer` 设为 `true`。HUD 不使用 `window`，组件直接相对屏幕布局。

## window 字段

| 字段 | 默认值 | 说明 |
|---|---|---|
| `title` | 空 | 窗口背景贴图路径，如 `'[local]panel.png'` |
| `origin` | 继承顶层 | 窗口相对屏幕的坐标原点 |
| `x` / `y` | `0` | 窗口偏移，某一轴单独填 `-1` 时该轴强制居中 |
| `width` / `height` | `200` / `150` | 窗口宽高 |
| `closable` | `true` | 允许按 Esc 或背包键关闭。设为 `false` 仍可用 Shift + Esc 退出 |
| `backdrop` | `'#88000000'` | 全屏遮罩颜色，`'#00000000'` 完全透明。只给窗口上色可用 `color` 组件 |
| `hover-sound` | 无 | 填 `random.click`，鼠标移入按钮时播放一次音效 |
| `stack` | `false` | `true` 保留其他 GUI，只替换同名窗口 |
| `z-index` | `0` | 同类窗口层级，-32768 ～ 32767 的整数。越大越靠前，同值后打开的在前 |
| `modal` | `false` | `true` 时阻止鼠标和键盘操作下方窗口，不影响更高层 |

## 顶层字段

| 字段 | 默认值 | 说明 |
|---|---|---|
| `no-pointer` | `false` | `false` 打开普通 GUI。`true` 显示 HUD，不主动呼出鼠标，打开聊天栏后可悬浮和点击按钮 |
| `render-time` | `0` | HUD 显示时长，单位 tick。`0` 常驻，`animtime` 取最长组件动画的总时长 |
| `origin` | `left-top` | 窗口和组件各自继承的默认原点 |
| `stack` / `z-index` | `false` / `0` | HUD 在此设置叠加和层级。普通 GUI 可写在顶层，以 `window` 内的值为准 |
| `window` | 可选 | 普通 GUI 的窗口配置。HUD 忽略整个 `window`，直接在屏幕上布局 |
| `groups` | 必填 | 按组定义组件，至少需要一个有效组件 |
| `tab-groups` | `[]` | 普通 GUI 中互斥的分组名列表。刚打开时这些组全部隐藏，用 `-tab 组名` 显示其中一组 |
| `events` | 可选 | 可复用的事件定义 |

下一步：[坐标与表达式](layout.md) · [组件类型](components.md) · [多窗口与 HUD](layers.md)
