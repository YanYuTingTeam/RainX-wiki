# 占位符

| 占位符 | 含义 | 适用范围 |
|---|---|---|
| `%player%`、`%player_name%`、`{player}` | 当前玩家的真实名字 | 单服、代理，也可用于 `-console` 参数 |
| `%player_displayname%` | 显示名 | 单服、代理的 UI 文本、提示、`-msg`、`-cmd default` |
| `%player_level%`、`%player_health%` | 等级、整数生命值 | 单服或已配置桥接的子服 |
| `%player_world%` | 世界名 | 单服或已配置桥接的子服 |
| `%player_x%`、`%player_y%`、`%player_z%` | 整数坐标 | 单服或已配置桥接的子服 |

## 使用 PlaceholderAPI

1. 在玩家所在的 Bukkit 服安装 PlaceholderAPI 和所需扩展。群组服还需要在该子服安装 RainX 并[配置子服桥接](start.md#配置子服桥接)。代理上不用装 PlaceholderAPI
2. 先在子服执行 `/papi parse me %vault_eco_balance%` 检查返回值。余额示例需要 Vault 扩展和经济插件，可以换成自己插件注册的变量
3. 将下面内容保存为 `ui/balance.yml`，在下发端重载后执行 `/prainx open Steve balance` 或 `/rainx open Steve balance`

```yaml
no-pointer: true
origin: right-top
groups:
  main:
    balance:
      type: button
      x: 8
      y: 8
      width: 164
      height: 24
      text: '&f%player% &7余额 &e%vault_eco_balance%'
      tooltip: '等级 %player_level%'
      event:
        onClick:
          - '-msg &a当前世界 %player_world%'
```

- 可在组件文字、按钮名称、提示、输入框初始文字、`-msg`、`-cmd default` 和名牌的 `displayName`、`prefix`、`above`、`below` 中使用。名牌变量取佩戴者，UI 变量取打开界面的玩家
- `%player%`、`%player_name%` 和 `{player}` 使用真实名字。其他变量可由子服扩展提供，未安装扩展时保留内置属性。群组服的 `%player_displayname%` 取代理显示名。未识别的变量在普通文本里保留原文
- 群组服在桥接握手、打开界面、切换名牌或重载时查询当前所需的变量，回包后更新界面和名牌。已握手的子服在首次打开带变量的界面时最多等待 1 秒，超时先显示可用内容。`-msg` 和 `-cmd default` 使用已取得的值。单个玩家同时最多查询 96 个不同变量，每个返回值最多 512 字符。不会每 tick 轮询，需要获取新值可以重新打开界面
- `-console` 的参数在执行时由 Bukkit 子服单独解析。只用可信的扩展值。图片路径、布局表达式和条件不执行 PlaceholderAPI 替换
