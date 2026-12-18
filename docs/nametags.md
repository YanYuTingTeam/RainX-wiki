# 玩家与 NPC 名牌

内置样式写在 `config.yml` 的 `styles` 下。也可以在 `styles/` 下存放 `.yml` 或 `.yaml` 样式包，文件内直接以样式 ID 开头，不再套一层 `styles`。所有样式 ID 必须唯一。

## 新增动态名牌

把 `event.gif` 放进 `textures/`，下面的内容保存为 `styles/festival.yml`。如果只想试用配置，可将 `url` 改为内置的 `'file:gold.png'`。

```yaml
festival:
  displayName: '{player}'
  prefix: '&f[&a&lVIP+&f] '
  font: default
  fontScale: 1.0
  offsetNameY: 0.2
  url: 'file:event.gif'
  above:
    - '&e活动冠军'
    - '&b[#A101]'
  below: '&7等级 %player_level%'
```

```text
prainx reload
prainx set Steve festival
prainx clear Steve
```

| 字段 | 说明 |
|---|---|
| `displayName` | 主名牌文字，默认使用真实玩家名，按 F5 可以预览自己佩戴的名牌 |
| `prefix` | 名字前缀。客户端还保留队伍前缀，注意避免重复添加 VIP |
| `above` | 从下往上排列的文字，最多 8 行。只设置此项时保留原版名字和计分板 |
| `below` | 名字下方的独立一行。使用主名牌或 `below` 时客户端接管原版名字和下方分数 |
| `font` | `default`、`bold` 或渲染端已注册的 TTF 字体名（不含扩展名）。TTF 缺字或包含内置图标时回退到 Minecraft 字体 |
| `fontScale` | 字体缩放 0.25 ～ 4 |
| `offsetNameY` | 垂直偏移 -8 ～ 8 格 |
| `url` | 主名牌背景图，推荐 480×120，显示区域为 112×27 |

主名牌、上下行和前缀均可使用颜色码、表情和[占位符](variables.md)。外部样式包和对应的图片需放到下发端，同一套样式只留一份。

## NPC 名牌

假人 NPC (客户端里是玩家实体) 可以像玩家一样佩戴样式，但按子服和 NPC 的实体 UUID 单独绑定：

```text
prainx npc set lobby 1e052954-ef06-3c1f-bd21-a8a35d83245f gold
prainx npc set lobby 1e052954-ef06-3c1f-bd21-a8a35d83245f snow Guide
prainx npc clear lobby 1e052954-ef06-3c1f-bd21-a8a35d83245f
prainx npc list [子服]
```

- 子服名与 `allowedBackends` / Bungee 注册的服名一致。NPC 按实体 UUID 匹配 (36 位标准写法或 32 位十六进制均可)；客户端查名牌时先按实体名，再按实体 UUID 字符串
- 最后的显示名字可省略：此时样式里的 `{player}`、`%player%`、`%player_name%` 保持原样，由客户端用实体自己的名字替换；填写后由服务端替换成该名字
- 只下发给当前在该子服的玩家；换到别的子服会移除，切回或重新进入世界后重新下发
- 绑定保存在 `npcs.json`，重启与 `/prainx reload` 后保留；删除对应样式后该 NPC 名牌不再显示
- NPC 没有真实玩家，不解析 PlaceholderAPI 变量
- 子服插件可调用 `RainXPlugin.setNpcNameTag(UUID npc, String name, String style)` (或 `setNpcNameTag(UUID, String style)`) / `clearNpcNameTag(UUID)` (见 [API](api.md#其他接口))；子服控制台命令为 `/rainx npc set <UUID> <样式> [名字]`、`/rainx npc clear <UUID>`

- 业务插件可以用 `RainXPlugin.getNameTagStyles()` 获取全部已加载的样式 ID。
