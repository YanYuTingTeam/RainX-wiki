# 事件系统

## 事件类型

| 事件 | 触发时机 |
|---|---|
| `onClick` | 鼠标左键点击 `button` |
| `onRightClick` | 鼠标右键点击 `button` |
| `onOpen` | 客户端确认界面打开时，每个窗口只执行一次 |
| `onClose` | 已确认打开的界面收到关闭通知或被显式关闭时 |
| `onCall` | 仅在顶层 `events.名称` 定义，由子服插件通过 `callGuiEvent` 回调原窗口 |

`event` 写在组件下面。打开和关闭事件汇总到所属界面，修改 GUI 缩放不会重复触发 `onOpen`。同类窗口被替换、切服或断线时不要依赖 `onClose` 做结算。

## 事件定义方式

**直接写在组件里**

```yaml
event:
  onClick:
    - '-msg &a左键'
  onRightClick:
    - '-close'
```

**引用顶层 events**

```yaml
groups:
  main:
    sign:
      type: button
      width: 80
      height: 20
      text: '签到'
      event: events.sign

events:
  sign:
    onClick:
      - '-console aersign open %player%'
    onRightClick:
      - '-close'
```

**只引用某个动作列表**

```yaml
event:
  onClick:
    - 'main.sign.onClick'
  onRightClick:
    - 'events.sign.onRightClick'
```

示例中的 `main.sign` 是同一界面内的另一个按钮。不要引用自身。每个事件展开后最多 64 条指令，引用层数最多 16 层。

## 条件判断

`--if`、`--else` 和 `--exitif` 可按玩家权限选择动作。

```yaml
event:
  onClick:
    - '--if java:player.hasPermission("menu.sign")'
    - '-console aersign open %player%'
    - '--else'
    - '-msg &c你还没有签到权限'
    - '--exitif'
```

条件支持 `player.hasPermission("权限节点")`，可加 `java:` 前缀，可以嵌套。`--else` 可省略，每个 `--if` 必须配对一个 `--exitif`。群组服检查代理权限，单服检查 Bukkit 权限。这里不执行任意 Java 或 JavaScript。

所有可用动作见[事件动作](actions.md)，按键触发规则见[快捷键](keys.md)。
