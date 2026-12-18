# 坐标与表达式

## 坐标原点

| 左侧 | 中间 | 右侧 |
|---|---|---|
| `left-top` | `center-top` | `right-top` |
| `left-center` | `center-center` | `right-center` |
| `left-bottom` | `center-bottom` | `right-bottom` |

左、上原点的正偏移向右、向下，右、下原点的正偏移向左、向上。居中轴从中心对齐的位置开始，正偏移向右或向下。

定位分两步：先用 `origin` 和偏移量找到目标位置，再把组件的 `self-origin` 对到这个位置。两个字段都用上表九个值，支持所有组件，包括输入框和实体模型。

- 顶层 `origin` 是当前 UI 的默认原点，省略为 `left-top`。`window.origin` 单独决定窗口如何贴屏幕，不改变内部排版。
- 组件的 `origin` 决定从窗口哪个位置量 `x`、`y` (HUD 从屏幕量)，默认继承顶层 `origin`。`self-origin` 决定用组件自身的哪个点对齐，默认跟随该组件生效的 `origin`。两者都不写就跟随当前 UI，只写 `origin` 也与旧布局一致。
- 自身对齐点不改变偏移方向或百分比的基准。滑动动画的数值起止位置使用相同的两个原点；`target` 仍是最终位置，`left/right/top/bottom` 仍从窗口外进出。

例如把两个按钮放在窗口中心左右，分别用自身的右边和左边对齐，中间始终留 6 像素，按钮宽度不必相同：

```yaml
origin: center-center
groups:
  main:
    left: {type: button, self-origin: right-center, x: -3, width: 70, height: 20, name: '返回', event: {onClick: ['-close']}}
    right: {type: button, self-origin: left-center, x: 3, width: 90, height: 20, name: '确认', event: {onClick: ['-msg 已确认']}}
```

例如窗口贴屏幕右上角，窗口内的组件仍然从左上角排版，只需在 `window` 中单独指定原点。

```yaml
origin: left-top
window:
  origin: right-top
  x: 0
  y: 0
  width: 300
  height: 150
  closable: false
  backdrop: '#9209101C'
```

## 单位

| 写法 | 说明 |
|---|---|
| `12` 或 `12px` | 12 个 Minecraft GUI 像素，受 GUI 缩放影响 |
| `50%` | 父级对应轴的一半。窗口相对屏幕，普通组件相对窗口，HUD 组件相对屏幕 |
| `50vw` / `50vh` | 屏幕 GUI 宽度 / 高度的一半 |
| `mw` / `mh` | 当前组件的原始宽度 / 高度 |
| `50mw` / `50mh` | 原始宽度 / 高度的一半 |

`100%` 在组件上表示父窗口对应轴的 100% (窗口本身相对屏幕)，会随窗口和 GUI 尺寸缩放；它不会按图片原始像素计算。需要按图片原始尺寸或保持比例时用 `mw` / `mh`，例如 `height: default.bg.width * mh / mw`。

## 按原图尺寸布局

下面的 `logo` 放在 `groups.main` 下，图片宽度固定为 120，高度按原图比例计算。

```yaml
logo:
  type: image
  assets: '[local]gold.png'
  width: 120
  height: main.logo.width * mh / mw
```

服务端可以读取本地 PNG / GIF 的尺寸。引用客户端资源时，需要按原图布局可以手动填写 `original-width` 和 `original-height`。

## 布局表达式

`x`、`y`、`width` 和 `height` 支持括号、四则运算、单位和组件引用。加载时可以引用后面声明的组件，不能循环引用或除以零。

### 引用语法

| 写法 | 说明 |
|---|---|
| `组名.组件名.x` / `.y` | 组件进行原点换算前的偏移量 |
| `组名.组件名.width` / `.height` | 组件实际计算的宽高，可简写为 `.w` / `.h` |
| `组名.组件名.mw` / `.mh` | 组件的原始宽高 |

### 示例

将第二个按钮排在第一个按钮右边，中间留 8px。两个按钮使用相同原点。

```yaml
groups:
  main:
    first:
      type: button
      x: 8px
      y: 10px
      width: (100% - 24px) / 2
      height: 20
      text: '左侧'
    second:
      type: button
      x: main.first.x + main.first.width + 8px
      y: main.first.y
      width: main.first.width
      height: main.first.height
      text: '右侧'
```
