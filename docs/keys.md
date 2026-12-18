# 自定义快捷键

使用 [keys.yml](examples/keys.yml) 为在线玩家绑定快捷键。无需先打开 GUI 或 HUD。客户端需支持按键订阅，不支持时不影响普通界面。

1. 群组服编辑代理端 `plugins/RainX/keys.yml`，单服编辑本服的同名文件。首次生成的配置为 `keys: {}`，示例默认关闭
2. 用下面的内容替换文件，或按需选取示例。各快捷键 ID 不能重复
3. 执行 `/prainx reload` 或单服的 `/rainx reload`。重载成功后客户端自动接收新绑定。配置错误会保留原配置

```yaml
keys:
  sign:
    key: F
    event:
      onKeyDown:
        - '-console aersign open %player%'
  information:
    key: G
    event:
      onKeyDown:
        - '-open info'
      onKeyUp:
        - '-close info'
  returnLobby:
    key: H
    hold-time: 40
    repeat-interval: 0
    event:
      onKeyHold:
        - '-cmd default spawn'
  menu:
    key: LCONTROL+R
    event:
      onKeyDown:
        - '-open demo'
```

按 F 签到需要当前子服提供 AerSign，群组服需完成[子服桥接](start.md#配置子服桥接)。G 按住显示内置 `info` HUD，松开隐藏。H 按满 40 tick 后以玩家身份执行一次 `spawn`，需要本服提供该命令。按住左 Ctrl 再按 R 打开 `demo`。

## 按键字段

| 字段 | 默认值 | 说明 |
|---|---|---|
| `enabled` | `true` | 设为 `false` 可停用单个绑定 |
| `key` | 必填 | 单键或用 `+` 连接的组合键。最多 4 个键，最后一项为触发键 |
| `hold-time` | `20` | 按住多久触发首次长按，单位 tick，1 ～ 72000 |
| `repeat-interval` | `0` | 长按后的重复间隔，单位 tick，0 ～ 72000。`0` 只触发一次 |
| `event.onKeyDown` | 可选 | 按下触发键时执行一次 |
| `event.onKeyUp` | 可选 | 已激活的组合中任意一个键松开时执行一次 |
| `event.onKeyHold` | 可选 | 达到 `hold-time` 时执行，提前松开会取消 |

每个配置至少填写一种事件。三种事件相互独立。例如把 `hold-time` 设为 `20`、`repeat-interval` 设为 `10`，持续按住时第 20、30、40 tick 都会执行 `onKeyHold`，随后松开仍会执行 `onKeyUp`。单服按 Bukkit tick 计时，代理按每 50 毫秒一次计时。

## 键名和组合键

- 支持 LWJGL 2 键名，如 `F`、`F6`、`LCONTROL`、`RSHIFT`、`SPACE`、`NUMPAD1`，可带 `KEY_` 前缀，不区分大小写。`CTRL`、`SHIFT`、`ALT` 分别指左侧对应键。鼠标使用 `MLEFT`、`MRIGHT`、`MMIDDLE`
- 同一触发键命中多项时选择键数最多的一项，数量相同则按声明顺序选择第一项。例如同时配置 `R` 和 `LCONTROL+R` 时，先按左 Ctrl 再按 R 只执行组合键
- 快捷键不会屏蔽原版操作或其他模组按键。例如 1.12.2 的 F 默认也会交换主副手，建议按服务器实际设置选键
- 聊天栏、背包、菜单或失焦时不响应新快捷键。已经按下的快捷键会停止长按计时，实际松键再触发 `onKeyUp`。切服、换世界、重载或断线时直接清除按住状态

## 快捷键动作

与[事件系统](events.md)共用动作、权限条件和[占位符](variables.md)。`-open` 需指定界面名，单独写 `-close` 会关闭当前 GUI 和 HUD。群组服的 `-console` 和子服变量需要可信子服桥接。代理会在注册快捷键和重载时查询动作中的消息与玩家命令所需的变量。

```yaml
keys:
  reminder:
    key: R
    hold-time: 20
    repeat-interval: 10
    event:
      onKeyDown:
        - '-msg &a开始按住 R'
      onKeyHold:
        - '-msg &e正在长按 R'
      onKeyUp:
        - '-msg &c已松开 R'
```

单份配置最多 64 组，每个事件展开前最多 64 行。服务端每位玩家每秒最多接收 24 次新的按下。计时由服务端完成，正常按住时客户端每 10 tick 确认一次，连续 60 tick 没有确认则停止。领奖、购买等操作需要由目标插件检查资格和冷却。
