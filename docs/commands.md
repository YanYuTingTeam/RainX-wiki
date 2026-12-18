# 命令与权限

管理权限为 `rainx.admin`。代理端使用 `/prainx` 或 `/prx`，Spigot 端使用 `/rainx` 或 `/rx`。下表以代理端为例，单服将前缀换成 `/rainx`，NPC 命令还需省略子服名。

| 命令 | 说明 | 示例 |
|---|---|---|
| `/prainx open <玩家> <界面>` | 为在线玩家打开界面 | `/prainx open Steve demo` |
| `/prainx close <玩家> [界面]` | 关闭指定界面，省略界面名则关闭 GUI 和 HUD | `/prainx close Steve info` |
| `/prainx menus` | 列出已加载的界面 | `/prainx menus` |
| `/prainx set <玩家> <样式>` | 佩戴名牌 | `/prainx set Steve gold` |
| `/prainx clear <玩家>` | 清除名牌 | `/prainx clear Steve` |
| `/prainx npc set <子服> <UUID> <样式> [名字]` | 给指定子服的假人 NPC 佩戴名牌 | `/prainx npc set lobby 1e052954-ef06-3c1f-bd21-a8a35d83245f gold` |
| `/prainx npc clear <子服> <UUID>` | 清除指定子服上该 NPC 的名牌 | `/prainx npc clear lobby 1e052954-ef06-3c1f-bd21-a8a35d83245f` |
| `/prainx npc list [子服]` | 列出 NPC 名牌绑定 | `/prainx npc list lobby` |
| `/prainx list` | 列出名牌样式 | `/prainx list` |
| `/prainx reload` | 重载配置、图片和界面 | `/prainx reload` |

- `proxy` 模式的子服可为本服在线玩家转发 `open`、`close`、`set`、`clear`。发送成功仅表示已发出请求，列表和实际配置以代理为准
- 子服的 NPC 名牌用 `/prainx npc ...` 指定子服，也可以由子服插件调用 `setNpcNameTag` (见 [NPC 名牌](nametags.md#npc-名牌)) 或在子服控制台执行 `/rainx npc set <UUID> <样式> [名字]`、`/rainx npc clear <UUID>`
- GUI 和 HUD 分开管理。默认替换同类界面，配置 `stack: true` 后可[叠加多个窗口和 HUD](layers.md)。切换世界或子服时清理界面。客户端还没订阅时，打开请求最多等待 15 秒
- 重载会刷新已打开的界面，删除或改变 GUI / HUD 类型的界面会关闭。配置加载失败会保留原配置。更改 `spigotMode` 需要重启

## 单服 NPC 命令

```text
/rainx npc set 1e052954-ef06-3c1f-bd21-a8a35d83245f gold Guide
/rainx npc list
/rainx npc clear 1e052954-ef06-3c1f-bd21-a8a35d83245f
```

上面的 UUID 仅用于演示。请换成当前服务器上假人实体的 UUID。菜单里的 `-open`、`-cmd` 等写法见[事件动作](actions.md)。
