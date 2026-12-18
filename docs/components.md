# 组件类型

将下方示例写在 `groups` 的某个组下，例如 `groups.main`。如果需要完整的 YAML 文件，可以从[配置示例](examples.md)下载。

## 组件通用字段

| 字段 | 说明 |
|---|---|
| `type` | `image`、`button`、`text`、`input`、`color`、`entity`，默认 `image` |
| `origin` | 在父窗口或 HUD 屏幕中的定位点，默认继承顶层 `origin` |
| `self-origin` | 组件自身对齐点，默认跟随组件生效的 `origin` |
| `x` / `y` | 相对原点的偏移量，默认 `0` |
| `width` / `height` | 宽高，计算后取整为 1 ～ 16384。只有 `text` 可以省略或填 `auto` |
| `color` / `opacity` | 填充颜色和透明度系数。`opacity` 范围 0 ～ 1，乘在 `color` 原有透明度上 |
| `event` | 内联事件或事件引用 |
| `animation` | 打开时的动画，`input` 除外 |

组名、组件名可用文字、数字、`_` 和 `-`。每个界面最多 128 个组件，包括窗口贴图。先写的先画，交互区域重叠时优先命中上层。颜色使用 `'#RRGGBB'` 或 `'#AARRGGBB'`，记得加引号，避免被 YAML 当成注释。

## 图片组件 image

```yaml
icon:
  type: image
  x: 8
  y: 8
  width: 80
  height: 20
  assets: '[local]snow.png'
```

`assets` 为必填项。支持服务端的 PNG、GIF 和客户端已有的 PNG。详见[图片资源](assets.md)。

## 按钮组件 button

```yaml
sign:
  type: button
  width: 86
  height: 22
  text: '&e每日签到'
  color: '#35475F'
  hover-color: '#497399'
  tooltip:
    - '&f左键打开签到'
    - '&7右键关闭此界面'
  event:
    onClick:
      - '-console aersign open %player%'
    onRightClick:
      - '-close'
```

| 字段 | 说明 |
|---|---|
| `text` | 按钮文字，默认水平和垂直居中。未填写内容时读取 `name` |
| `assets` / `assets2` | 正常贴图和悬停贴图。`assets2: 'file:smenu/1041077798.gif'` 会在移入时从第一帧开始循环，移开恢复 `assets`。不填可用纯色按钮 |
| `hover-scale` | 普通 GUI。悬停时以中心放大贴图，默认 `1`，范围 `1` ～ `2`。不改变点击区域和布局 |
| `hover-name` | 普通 GUI。悬停时临时替换按钮文字，移开恢复。适合配合无字的 `assets2` 高亮底图 |
| `hover-target` / `hover-text` | 普通 GUI。移入时更新指定常驻 `text` 组件的文字。两项一起填写，目标用 `组名.组件名`，内容用字符串或多行列表。移开后保留最近一次说明 |
| `color` / `hover-color` | 正常和悬浮底色，绘制在图片下方 |
| `tooltip` | 鼠标悬浮提示，可写字符串或多行列表 |
| `event` | 支持左键、右键、界面打开和关闭事件 |

## 文本组件 text

```yaml
welcome:
  type: text
  x: 10
  y: 10
  width: 160
  height: auto
  text:
    - '&f欢迎, &b%player_name%'
    - '[VIP+] [#A101] &7今天也要记得签到'
  scale: 1.0
  shadow: true
  text-color: '#FFFFFF'
  text-align: left
  vertical-align: top
  wrap: true
```

| 字段 | 默认值 | 说明 |
|---|---|---|
| `text` | 空 | 字符串或列表，列表每项一行。支持颜色码、VIP 图标和 `[#A101]` ～ `[#A124]` 表情 |
| `scale` | `1` | 文字缩放，取值 0.25 ～ 4 |
| `shadow` | `true` | 文字阴影 |
| `text-color` | `'#FFFFFF'` | 默认文字颜色 |
| `text-align` | 跟随 `self-origin` 的水平分量 | `left`、`center`、`right` |
| `vertical-align` | 跟随 `self-origin` 的垂直分量 | `top`、`center`、`bottom` |
| `wrap` | `false` | 按组件宽度换行，建议同时指定 `width` |

`auto` 按默认字宽估算尺寸，客户端资源包可能改变实际字宽。占位符替换后，组件文字最长 512 个字符，悬浮提示最长 256 个字符。

## 实体模型 entity

用客户端的 3D 渲染器在普通 GUI 或 HUD 里展示玩家和原版生物。不在世界中生成实体，不需要额外贴图。将 [model.yml](examples/model.yml) 或 [model-hud.yml](examples/model-hud.yml) 复制到 `plugins/RainX/ui/`。重载配置后用 `/prainx open Steve model` 或 `/prainx open Steve model-hud` 预览，单服改用 `/rainx`。将 `Steve` 换成实际玩家名。

```yaml
portrait:
  type: entity
  entity: player
  x: 10
  y: 10
  width: 70
  height: 96
  follow-mouse: true
mob:
  type: entity
  entity: zombie
  x: 90
  y: 10
  width: 70
  height: 96
  yaw: -25
  scale: 1
```

| 字段 | 默认值 | 说明 |
|---|---|---|
| `entity` | `player` | 模型种类，可用下表的英文名。每个界面最多 16 个模型，含隐藏分组 |
| `player` | 空 | 仅玩家模型使用。留空显示自己当前的皮肤和装备，也可填 `Steve`、`%player_name%` 等。指定的玩家必须已加载到当前客户端世界，未加载时留空，不会下载离线玩家皮肤 |
| `yaw` | `0` | 水平朝向，单位度，范围 -360 ～ 360 |
| `follow-mouse` | `false` | 跟随鼠标转头。HUD 没有可用指针时保持固定朝向 |
| `scale` | `1` | 在自动适配宽高后再缩放，范围 0.25 ～ 4。模型脚部靠下居中，超出矩形的部分会裁掉 |

| 类别 | `entity` 可用值 |
|---|---|
| 玩家、展示 | `player` (别名 `self`)、`armor_stand` |
| 友好与中立 | `bat`、`pig`、`sheep`、`cow`、`chicken`、`squid`、`wolf`、`mooshroom`、`snow_golem`、`ocelot`、`iron_golem`、`horse`、`rabbit`、`villager` |
| 其他生物 | `creeper`、`skeleton`、`spider`、`zombie`、`slime`、`ghast`、`zombie_pigman`、`enderman`、`cave_spider`、`silverfish`、`blaze`、`magma_cube`、`witch`、`endermite`、`guardian` |

种类名不区分大小写，可带 `minecraft:` 前缀。仅支持 1.8.9 和 1.12.2 共有的原版模型，不解析任意实体类、NBT 或外部模型文件。组件本身只展示，需要点击时在其上方覆盖透明按钮。

## 输入框组件 input

```yaml
search:
  type: input
  x: 10
  y: 40
  width: 120
  height: 18
  text: ''
  maxString: 50
```

`text` 为初始内容。`maxString` 默认 50，范围 1 ～ 512。仅普通 GUI 显示输入框，HUD 会忽略它。编辑时不发送内容。在另一个按钮上绑定 `-event` 后，点击时才提交指定输入框。输入不会自动填进命令。

例如把下面的按钮和上面的 `search` 一起放在 `groups.main` 下。左键提交 `main.search`，右键只发出重置通知。子服插件监听 `RainXEvent` 并通过 `event.getInput("main.search")` 取值。完整的配置、监听器和回调示例见 [插件 API](api.md)。

```yaml
submit:
  type: button
  x: 10
  y: 64
  width: 120
  height: 20
  text: '搜索'
  event:
    onClick:
      - '-event shop.search main.search'
    onRightClick:
      - '-event shop.reset'
```

## 色块组件 color

```yaml
panel:
  type: color
  width: 100%
  height: 100%
  color: '#152031'
  opacity: 0.95
```

`color` 为必填项。用于背景时放在按钮、文字等组件之前。
