# 配置示例

将所需的 `.yml` 文件放进下发端的 `plugins/RainX/ui/`，重载后用文件名打开。`config.yml` 和 `keys.yml` 属于插件根目录，**不要放进 `ui/`**。下表命令以单服为例，群组服在代理端将 `/rainx` 换成 `/prainx`。

| 示例 | 打开命令 | 需要准备 |
|---|---|---|
| [欢迎菜单](examples/lobby.yml) | `/rainx open Steve lobby` | 无 |
| [多窗口招募](layers.md#队伍招募) | `/rainx open Steve layers` | 一起放入五份 `layers` 配置 |
| [实体图鉴](examples/model.yml) / [模型 HUD](examples/model-hud.yml) | `/rainx open Steve model` 或 `/rainx open Steve model-hud` | 支持实体模型的渲染端 |
| [通知动画](examples/notice.yml) | `/rainx open Steve notice` | 无 |
| [表单](examples/example.yml) | `/rainx open Steve example` | [表单回调插件](api.md#可运行示例) |
| [签到按钮](examples/sign.yml) | `/rainx open Steve sign` | AerSign |
| [选服菜单](examples/smenu.yml) | `/rainx open Steve smenu` | 自备贴图，核对命令 |

## 实体图鉴

[model.yml](examples/model.yml) 展示玩家和生物模型。把鼠标移到名称按钮上，介绍文字会逐字显示。[model-hud.yml](examples/model-hud.yml) 用相同的组件展示常驻模型。可用生物与朝向设置见[实体模型](components.md#实体模型-entity)。

## 名牌工坊 GUI

内置的 [demo.yml](examples/demo.yml) 包含背景、贴图预览、佩戴按钮和恢复默认按钮。使用 `/prainx open Steve demo` 打开。点击鎏金或初雪会实际佩戴 `gold` 或 `snow`，测试前确认配置中有这两个样式。[info.yml](examples/info.yml) 是可与 GUI 同时显示的欢迎 HUD。

## HUD 通知动画

保存为 `ui/notice.yml`。文字从画布左侧进入，在屏幕中间停留 60 tick，然后向右滑出并自动消失。

```yaml
no-pointer: true
render-time: animtime
origin: center-center
groups:
  main:
    notice:
      type: text
      text: '[#A101] &b欢迎 &f%player_name%'
      animation:
        onOpen:
          - type: slide
            from-x: left
            duration: 20
            easing: ease-out
          - type: wait
            duration: 60
          - type: slide
            to-x: right
            duration: 20
            easing: ease-in
```

多个组件同步进出可参考 [hud_notice.yml](examples/hud_notice.yml)，在 RainX 中使用 `/prainx open Steve hud_notice`。

## 签到 HUD

保存为 `ui/sign.yml`。正常游戏时 HUD 不抢鼠标，打开聊天栏后可点击屏幕右上角的按钮。左键打开 AerSign，右键关闭这个 HUD。

```yaml
no-pointer: true
origin: right-top

groups:
  main:
    sign:
      type: button
      x: 8
      y: 8
      width: 80
      height: 22
      text: '&e每日签到'
      color: '#D9152031'
      hover-color: '#ED277795'
      tooltip:
        - '&a左键签到'
        - '&7右键隐藏'
      event:
        onClick:
          - '-console aersign open %player%'
        onRightClick:
          - '-close'
```

群组服在代理端执行以下命令。单服将 `prainx` 换为 `rainx`。

```text
prainx reload
prainx open Steve sign
```

## 选服菜单

> **使用前先检查命令。** 该示例有一项 `-cmd op` 操作，会临时赋予玩家 OP。请先阅读[执行权限说明](actions.md)，不需要时删除或改为 `-cmd default`。

完整配置见 [smenu.yml](examples/smenu.yml)。把配置放入 `plugins/RainX/ui/`，并按 `file:smenu/` 路径将自己的图片放到 `plugins/RainX/textures/smenu/`。示例引用的图片不内置在插件中。用 `/prainx open Steve smenu` 测试，单服改用 `/rainx`。示例保留了 `-cmd default join ...`、天坑之战的 `-cmd op deluxehub open thepit` 和部分 `-msg` 演示动作，使用前请按本服实际命令和菜单名核对。

`window.hover-sound: random.click` 为当前普通 GUI 的所有可见按钮启用悬停音效，包括分类和子按钮。从空白移入、换到另一按钮、移出再进入各响一次，停留、播放 GIF、刷新同一按钮的变量不会连响。原有点击音保留。不填时没有悬停音，不影响其他菜单或 HUD。1.8.9 使用 `random.click`，1.12.2 使用同一音频对应的 `ui.button.click`。

下面是只用一张静态图和一张 GIF 的最小写法。左键起床按钮展开练习场，右键收起。鼠标经过两个按钮时都会更新右侧说明，不需要给服务端发送鼠标移动事件。

```yaml
window: {width: 290, height: 128, x: -1, y: -1, hover-sound: random.click}
tab-groups: [bw]
groups:
  default:
    bw:
      type: button
      x: 8
      y: 12
      width: 70
      height: 59
      assets: 'file:smenu/1201067924.png'
      assets2: 'file:smenu/1041077798.gif'
      hover-scale: 1.1
      hover-target: desc.text
      hover-text: ['&e起床战争', '&f点击选择玩法']
      event:
        onClick: ['-tab bw']
        onRightClick: ['-tab']
  bw:
    practice:
      type: button
      x: 88
      y: 16
      width: 65
      height: 22
      text: '练习场'
      hover-name: '&e练习场'
      hover-target: desc.text
      hover-text: '&f练习搭路与跳跃'
      animation:
        onOpen: [{type: slide, from-x: 78, to-x: target, duration: 5, easing: ease-out}]
      event:
        onClick: ['-msg &a你选择了练习场']
  desc:
    text: {type: text, x: 164, y: 16, width: 116, height: 90, wrap: true, text: '请选择游戏'}
```

`hover-text` 和 `hover-name` 支持颜色、玩家名和 PlaceholderAPI，替换后各最多 512 个字符。说明区使用原组件的位置、尺寸和文字样式，不随预览内容重新布局，建议显式设置宽高、对齐和 `wrap`。只想悬停换图时，直接填 `assets2` 即可，不需要配置切换组。
