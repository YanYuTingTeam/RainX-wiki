# 安装与快速开始

首次安装可以先打开内置的 `info`。它只在右上角显示欢迎文字，不会改动玩家数据。以下命令中的 `Steve` 都要换成在线玩家的名字。

## 准备环境

| 位置 | 要求 |
|---|---|
| 单服或子服 | Spigot 1.8.8 或 1.12.2，Java 8 及以上。 |
| 群组服代理 | BungeeCord；单服不需要代理。 |
| 玩家客户端 | 需要能解析 RainX 协议的渲染端，现有适配面向 Forge 1.8.9 和 1.12.2。原版客户端不会渲染这些自定义界面。 |

RainX 不依赖其他 UI 插件。按需安装 PlaceholderAPI 和变量扩展；仅签到示例需要 AerSign。接入其他渲染端时，请先核对[协议与功能对应关系](protocol.md)。

## 获取插件

在项目根目录使用 JDK 17 和 Maven 执行 `mvn clean package`。生成的 `target/RainX-1.0.0.jar` 面向 Java 8，代理和子服使用同一个 JAR。

已有 JAR 时，直接按[单服](start.md#单服)或[群组服](start.md#群组服)的步骤安装。

## 单服

1. 把 JAR 放进 Spigot 的 `plugins/`，启动一次生成配置，然后停服
2. 在 `plugins/RainX/config.yml` 中把 `spigotMode` 改为 `standalone`，重启服务器
3. 玩家上线后执行 `/rainx open Steve info`，将 `Steve` 换成实际玩家名

配置和玩家数据保存在本服。`-console` 直接使用本服控制台，无需密钥。

## 群组服

1. 把 JAR 放进 BungeeCord 的 `plugins/`，启动代理。在代理的 `plugins/RainX/` 维护 UI、样式和图片
2. 只给需要调用 Bukkit API、转发子服指令、解析 PlaceholderAPI 或执行 `-console`、`-cmd op` 的子服安装同一个 JAR。子服保持 `spigotMode: proxy`，与代理使用相同的玩家 UUID
3. 可在代理 `config.yml` 填写允许桥接的子服名。默认 `allowedBackends: []` 允许全部后端
4. 执行 `/prainx open Steve info` 测试。即使 Steve 所在的子服没有安装 RainX，代理也能下发界面和名牌

```yaml
spigotMode: proxy
allowedBackends: [lobby, shop]
```

代理按 UUID 保存全群组的名牌选择，只向玩家展示同一子服的名牌。多个独立代理各自保存数据。NPC 名牌按「子服 + NPC 实体 UUID」 单独保存在 `npcs.json`，也只对该子服的玩家显示。

## 验证安装

| 操作 | 单服 | 群组服代理 |
|---|---|---|
| 列出已加载的界面 | `/rainx menus` | `/prainx menus` |
| 显示欢迎 HUD | `/rainx open Steve info` | `/prainx open Steve info` |
| 打开名牌工坊 | `/rainx open Steve demo` | `/prainx open Steve demo` |
| 关闭全部界面 | `/rainx close Steve` | `/prainx close Steve` |

`info` 和 `demo` 可以同时显示。点选名牌会实际保存选择，仅预览界面时按 Esc 退出即可。如果菜单列表为空，先检查控制台中的配置错误，再看[常见问题](faq.md)。

如果只需要基础界面，现在就可以[编写第一个菜单](ui.md)。

## 配置子服桥接

代理通过同一条签名通道查询 PlaceholderAPI 变量、转发 `-console`、`-cmd op` 和 `-event` 动作、接收子服回调。例如在 `lobby` 点击签到按钮，需要由 `lobby` 的 Bukkit 控制台执行 `aersign open Steve`。

1. 在代理和 `lobby` 安装同一个 RainX JAR，按需在 `lobby` 安装 PlaceholderAPI、扩展和 AerSign
2. 代理首次启动会生成 `plugins/RainX/console.key`。将这份文件原样复制到 `lobby` 的 `plugins/RainX/console.key`
3. 如果配置了 `allowedBackends`，确认其中包含 `lobby`。修改代理配置后执行 `/prainx reload`
4. 复制密钥后在 `lobby` 执行 `/rainx reload` 或重启子服，让在线玩家重新握手

只把密钥交给可以信任的子服。不要放进客户端、资源包或公开仓库。只使用基础 UI 和静态名牌的子服无需复制密钥。子服未授权、没有插件或握手失败时，`-console` 和 `-cmd op` 不执行，不会退回普通玩家命令或代理控制台。

## 配置目录

首次启动时，RainX 会在 `plugins/RainX/` 下生成默认配置和示例。重载不会补回已删除的界面文件；需要时可从[配置示例](examples.md#名牌工坊-gui)下载 `demo.yml` 和 `info.yml`。

| 文件或目录 | 用途 |
|---|---|
| [`config.yml`](examples/config.yml) | 工作模式、允许桥接的子服和内置名牌样式 |
| [`keys.yml`](examples/keys.yml) | 全局快捷键、长按时间和动作 |
| [`ui/`](examples.md) | 每个 `.yml` 或 `.yaml` 文件定义一个界面 |
| `assets/` | UI 引用的 `[local]` 图片 |
| `textures/` | `file:` 图片和 `[local]` 的备用查找目录 |
| `styles/` | 可选的额外名牌样式包，需要时自行创建 |
| `players.json` | 玩家 UUID 与名牌样式的绑定，插件自动保存 |
| `npcs.json` | 子服与 NPC UUID 的名牌绑定，使用 NPC 名牌命令时自动保存 |
| `console.key` | 代理生成的控制台、变量和插件事件桥接密钥，仅群组服使用 |

下文的“下发端”指单服本身或群组服的代理。除非特别注明，所有相对路径都以该端的 `plugins/RainX/` 为起点。
