# 事件动作

每行写一条动作，保留字符串开头的 `-`。服务端按列表顺序处理，点击后不会自动关窗。客户端上报窗口号、组件 ID 和鼠标按键。表单按钮还会带上配置指定的字段值，具体动作由下发界面的一端决定。

## -event 通知子服插件

```yaml
event:
  onClick:
    - '-event shop.search main.search'
```

- `-event 动作名 [组名.输入框名 ...]` 在玩家所在的 Bukkit 服派发 `RainXEvent`。普通 GUI 按钮左右键分别指定最多 16 个输入框，HUD、快捷键和打开、关闭事件仅支持不带字段的通知
- 群组服需完成[子服桥接](start.md#配置子服桥接)。提交输入需要客户端支持表单消息，不支持时仍可点击无输入的按钮
- `-event` 后的动作会继续执行。如需插件校验通过才关窗，将 `-close` 放入 `events.accepted.onCall`，再由插件执行 `rainX.callGuiEvent(event, "accepted")`。详见 [插件 API](api.md#回调)

## -open 和 -close 打开、关闭界面

```yaml
event:
  onClick:
    - '-close'
    - '-open info'
  onRightClick:
    - '-close info'
```

- `-open 界面名` 打开指定界面，`-open` 重新打开当前界面。在 `onOpen` 中重开自身的动作会被忽略
- `-close 界面名` 只关闭指定界面，`-close` 只关闭当前动作所属的窗口实例，即使动作链里刚刚重开过同名窗口也不会关掉新窗口
- 指定的界面必须已加载。例如使用 `-open info` 前需保留 `ui/info.yml`

## -tab 切换同一窗口内的分组

`tab-groups: [bw, sw]` 把 `groups.bw` 和 `groups.sw` 设为互斥组。`-tab bw` 只显示 `bw`，再执行 `-tab sw` 就改为只显示 `sw`。不带参数的 `-tab` 收起所有切换组。未列入 `tab-groups` 的组始终显示。[完整示例](examples.md#选服菜单)。

- 用在普通 GUI 的 `onClick`、`onRightClick` 或 `events.*.onCall`，支持原有的权限条件和事件引用。不支持 HUD、快捷键、`onOpen`、`onClose`。切换组内支持图片、按钮、色块和文字，输入框放在常驻组
- 新显示的组从头播放自己的 `animation.onOpen`，重复选中同一组不重播。不会关闭窗口、重传图片或再次触发 `event.onOpen`。各组件声明的打开和关闭事件仍是整个窗口的事件
- 选择按玩家和窗口隔离。调整 GUI 缩放、刷新变量保留选择，关闭重开或重载配置后重置。隐藏的按钮不绘制、不响应鼠标，服务端也拒绝其点击和提交。组件和图片会预先发给客户端，请勿把隐藏当作保密或权限检查

## -console 控制台执行命令

```yaml
event:
  onClick:
    - '-console aersign open %player%'
```

Steve 左键点击后，他所在的 Bukkit 服务器会以控制台身份执行 `aersign open Steve`。如果在普通 GUI 里需要先关闭原窗口，在命令前加一行 `- '-close'`。

- 命令开头不写 `/`，一行一条，替换前后均不超过 256 个字符
- 命令名固定写在配置中，参数可以用 `%player%`、`%player_name%` 和 `{player}`。也可以写 `%标识符_参数%`。每个扩展结果仅允许字母、数字和 `_.:+-`，不允许空格、空值或未解析的变量。禁止 `%player_displayname%` 和客户端输入
- 群组服需要先完成[控制台桥接配置](start.md#配置子服桥接)。动作通过代理发给当前子服，后续消息不代表目标插件已成功执行
- 按钮可重复点击。涉及领奖、购买等操作时，由对应命令检查资格、次数和冷却时间

## -cmd 玩家执行命令

```yaml
event:
  onClick:
    - '-close'
    - '-cmd default spawn'
```

命令不带 `/`。根据需要选择执行权限：

- `-cmd default spawn`：使用玩家自己的权限。单服由 Bukkit 玩家执行，群组服沿用玩家原本的命令路径。
- `-cmd op deluxehub open thepit`：仍由点击菜单的玩家执行，不是控制台。在 Bukkit 主线程上临时授予 OP，命令返回或抛异常时立即撤销，不延续到下一条动作或延迟任务。原来就是 OP 的玩家不会被取消 OP。不支持 `-cmd admin`。

```yaml
event:
  onClick: ['-cmd op deluxehub open thepit']
```

群组服需在代理和目标子服安装同一个 RainX JAR，并完成[子服桥接](start.md#配置子服桥接)。`-cmd op` 在当前子服执行，不能用于仅注册在代理上的命令。单服 `standalone` 无需密钥。

**只给可信的固定动作使用 `-cmd op`。** 它临时改变真实玩家的 OP 状态，不是只授予一个权限节点。和 `-console` 一样，命令名必须固定，参数可用 `%player%`、`%player_name%`、`{player}` 或经子服校验的 PlaceholderAPI 单值，不使用显示名、输入框或客户端提供的命令文本。支持普通权限的动作优先用 `default`。

## -msg 发送消息

```yaml
event:
  onClick:
    - '-msg &a你好, %player_name%'
```

只向触发事件的玩家发送消息，支持 `&` 颜色码。

## -tag 佩戴或清除名牌

```yaml
event:
  onClick:
    - '-tag gold'
  onRightClick:
    - '-tag -'
```

左键佩戴 `gold`，右键清除。这会修改玩家保存的名牌选择，仅临时预览请使用 `tryNameTag`。

## -input-error 提示输入错误

在原窗口的 `events.名称.onCall` 回调中写 `-input-error main.name 名称已被使用`，提示会出现在对应的输入框上方。不要同时关闭窗口。详见[表单回调](api.md#回调)。
