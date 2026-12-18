# Bukkit API

业务插件可以打开界面、管理名牌，或监听玩家提交的表单。玩家在输入框中填写文字并点击提交按钮后，配置里的 `-event` 会向玩家当前所在的 Bukkit 服派发 `RainXEvent`。监听插件用 `event.getInput("main.name")` 读取本次提交，再用 `rainX.callGuiEvent(event, "accepted")` 执行原窗口的 YAML 动作。

## 打开界面与设置名牌

在调用方的 `plugin.yml` 中声明 `depend: [RainX]`。入口类为 `cn.yanyuting.rainx.RainXPlugin`，代理入口为 `cn.yanyuting.rainx.RainXProxy`。以下 Bukkit API 在主线程调用，`setNameTag` 需要处理 `IOException`。

```java
RainXPlugin rainX = (RainXPlugin) Bukkit.getPluginManager().getPlugin("RainX");
rainX.openGui(player, "demo");
rainX.openGui(player, "info");
rainX.closeGui(player, "info");
rainX.closeGui(player);

rainX.setNameTag(player, "gold");
String style = rainX.getNameTag(player);
rainX.tryNameTag(player, "snow", 10);
rainX.setNameTag(player, "");
```

- `getNameTag` 返回已确认的样式 ID。空字符串表示未佩戴，`null` 表示子服还没收到代理的状态
- `tryNameTag` 只给本人试戴，时间为 1 ～ 3600 秒，不写 `players.json`。到期恢复实际选择。换服、重载、实际更换名牌都会取消试戴
- 代理模式下的写入和开关请求由代理执行，子服 API 返回不代表代理已经确认

## 安装

使用表单功能前，请确认客户端支持输入提交并启用了自定义 UI。替换 JAR 后重启对应进程。

| 环境 | `ui/*.yml` 放置位置 | 业务插件安装位置 |
|---|---|---|
| 单服 | Bukkit 的 `plugins/RainX/ui/` | 本服，与 `spigotMode: standalone` 的 RainX 一起安装。不需要密钥 |
| 群组服 | BungeeCord 的 `plugins/RainX/ui/` | 需要接收事件的子服，与 `spigotMode: proxy` 的 RainX 一起安装。代理和子服使用同一个 RainX JAR |

群组服按 [子服桥接步骤](start.md#配置子服桥接) 将代理的 `console.key` 复制到可信子服。在代理设置了 `allowedBackends` 时加入该子服名，并确保两端玩家 UUID 相同。代理仅把事件转发到玩家当前连接的子服，其他子服无需安装。没有完成桥接的子服仍可使用基础 UI，不能接收 `-event` 或发送回调。基本表单不依赖 PlaceholderAPI。

## 可运行示例

这个例子校验一个名称。左键提交后，输入合法就提示并关闭窗口，否则保留输入供修改。右键取消时只发送取消事件。示例不会保存或更改玩家名称。

### 1. 编译依赖

业务插件沿用自己的 Bukkit / Spigot API 依赖。使用 Gradle 时将本次生成的 `RainX-1.0.0.jar` 放进业务项目的 `libs/`。

```groovy
dependencies {
    compileOnly files('libs/RainX-1.0.0.jar')
}
```

使用 Maven 时，在 RainX 项目根目录执行 `mvn clean install` 安装到本地仓库，再把下列依赖放进业务插件的 `pom.xml` 的 `dependencies` 中。

```xml
<dependency>
  <groupId>cn.yanyuting</groupId>
  <artifactId>RainX</artifactId>
  <version>1.0.0</version>
  <scope>provided</scope>
</dependency>
```

业务插件不要打包或重定位 RainX 的类。运行时应由同一个 RainX 插件提供事件类和 `HandlerList`。

### 2. 界面文件 `ui/example.yml`

可直接下载 [example.yml](examples/example.yml)。

```yaml
window:
  x: -1
  y: -1
  width: 220
  height: 96

groups:
  main:
    title:
      type: text
      x: 10
      y: 10
      text: '&f输入名称 (2 到 16 个字)'
    name:
      type: input
      x: 10
      y: 28
      width: 200
      height: 20
      maxString: 32
    submit:
      type: button
      x: 10
      y: 60
      width: 200
      height: 22
      text: '左键提交 / 右键取消'
      event:
        onClick:
          - '-event example.submit main.name'
        onRightClick:
          - '-event example.cancel'

events:
  accepted:
    onCall:
      - '-msg &a名称格式正确'
      - '-close'
  rejected:
    onCall:
      - '-msg &c请输入 2 到 16 个汉字、英文字母、数字或下划线'
  cancelled:
    onCall:
      - '-close'
```

### 3. 业务插件 `src/main/resources/plugin.yml`

```yaml
name: FormExample
version: 1.0.0
main: example.FormExample
depend: [RainX]
```

已有插件只需在 `depend` 中加入 `RainX`，保留原有的插件名、入口和依赖。

### 4. 业务插件 `src/main/java/example/FormExample.java`

```java
package example;

import cn.yanyuting.rainx.RainXPlugin;
import cn.yanyuting.rainx.api.RainXEvent;
import org.bukkit.event.EventHandler;
import org.bukkit.event.Listener;
import org.bukkit.plugin.java.JavaPlugin;

public final class FormExample extends JavaPlugin implements Listener {
    private RainXPlugin rainX;

    @Override
    public void onEnable() {
        rainX = (RainXPlugin) getServer().getPluginManager().getPlugin("RainX");
        getServer().getPluginManager().registerEvents(this, this);
    }

    @EventHandler
    public void onForm(RainXEvent event) {
        if (!"example".equals(event.getUiId()) || !"main.submit".equals(event.getComponentId())) return;
        if ("example.cancel".equals(event.getAction())) {
            rainX.callGuiEvent(event, "cancelled");
            return;
        }
        if (!"example.submit".equals(event.getAction())) return;
        String name = event.getInput("main.name");
        boolean valid = name != null && name.trim().matches("[一-龥A-Za-z0-9_]{2,16}");
        rainX.callGuiEvent(event, valid ? "accepted" : "rejected");
    }
}
```

### 5. 验证

1. 将编译好的业务插件装到目标 Bukkit 服。确认 RainX 和 FormExample 都已启用
2. 在下发端重载配置。单服用 `/rainx reload`，群组服用 `/prainx reload`
3. 使用 `/rainx open Steve example` 或 `/prainx open Steve example` 打开界面。将 `Steve` 替换为在线玩家名。业务代码也可以直接调用 `rainX.openGui(player, "example")`
4. 留空后左键提交，窗口应保留。输入 `小明_01` 再提交，窗口应关闭。重新打开后右键取消，`example.cancel` 的 `getInputs()` 应为空

## 提交规则

```yaml
event:
  onClick:
    - '-event shop.search main.keyword filter.category'
  onRightClick:
    - '-event shop.reset'
```

- 格式为 `-event 动作名 [组名.输入框名 ...]`。动作名区分大小写，支持文字、数字、点、下划线和短横线，最多 32 个字符且不超过 96 个 UTF-8 字节。建议加插件前缀，避免多个监听器处理同名动作
- 仅普通 GUI 按钮的 `onClick` 和 `onRightClick` 能提交字段。引用本窗口中 `type: input` 的完整路径，例如 `main.keyword`。同一窗口不同组下的同名输入框各自独立。每个路径最多 192 个 UTF-8 字节
- 左右键分别绑定。同一按钮同一按键最多提交 16 个不同字段。若多条 `-event` 或条件分支声明了不同字段，客户端会提交这些字段的并集。服务端按条件执行动作，每个事件只包含该条声明的字段。需要严格分开提交时请使用不同按钮或不同鼠标键
- `maxString` 默认 50，范围 1 到 512，按 Java `String.length()` 计数。单行输入不接受控制字符、行分隔符、段分隔符或 `§`。不自动去空格，不替换颜色、玩家名、PAPI 或命令。输入不会作为参数自动拼接到 `-console`、`-cmd` 等动作
- 编辑、失焦和关闭都不会自动提交输入。没有全局输入缓存或逐字监听。没有字段的 `-event` 也可用于 GUI / HUD 的 `onOpen`、`onClose`、按钮或 `keys.yml` 的 `onKeyDown`、`onKeyUp`、`onKeyHold`

例如在 `keys.yml` 配置快捷键，监听器用 `event.getKeyId()` 判断绑定，用 `event.getPlayer()` 获取玩家，再调用 `openGui` 打开表单。

```yaml
keys:
  openForm:
    key: G
    event:
      onKeyDown:
        - '-event example.open'
```

## 事件字段

`cn.yanyuting.rainx.api.RainXEvent` 继承 Bukkit `PlayerEvent`，在 Bukkit 主线程同步派发。它是不可取消的通知。只有 YAML 里明确执行的 `-event` 会派发，原有动作不会自动广播。

| 方法 | 返回值 | 说明 |
|---|---|---|
| `getPlayer()` | `Player` | 触发动作的在线玩家 |
| `getAction()` | `String` | 动作名，例如 `example.submit` |
| `getUiId()` | `String` | 文件名去掉扩展名，例如 `example`。快捷键为 `""` |
| `getComponentId()` | `String` | 按钮完整路径，例如 `main.submit`。生命周期和快捷键为 `""` |
| `getKeyId()` | `String` | 快捷键 ID，例如 `openForm`。界面事件为 `""` |
| `getTrigger()` | `String` | `onClick`、`onRightClick`、`onOpen`、`onClose`、`onKeyDown`、`onKeyUp` 或 `onKeyHold` |
| `getWindowId()` | `long` | 本次打开的窗口编号，同名窗口再次打开会变化。快捷键为 `0` |
| `getInputs()` | `Map<String, String>` | 本条动作的只读快照，没有字段时为空映射 |
| `getInput(String path)` | `String` | 本次提交的原文。已提交但未填写返回 `""`，未提交或路径不存在返回 `null` |

所有注册的 Bukkit 监听器都能收到事件。不要用此表单收集密码等敏感信息。玩家输入和重复点击均需业务插件校验，涉及购买、领奖时还应核验身份、权限、余额和重复处理。不直接拼接到命令、SQL 或日志中。

## 回调

`boolean RainXPlugin.callGuiEvent(RainXEvent event, String name)` 在 Bukkit 主线程调用。将收到的原事件和固定回调名传入，例如 `rainX.callGuiEvent(event, "accepted")`。只在原窗口中查找顶层 `events.accepted.onCall`，回调名遵循动作名规则，非法名称抛出 `IllegalArgumentException`。`onCall` 可使用消息、开关窗口等动作和权限条件，不能再次发出 `-event`。

- 单服返回 `true` 表示找到匹配窗口并派发了动作。群组服返回 `true` 表示请求已交给桥接，代理仍会检查玩家连接、窗口编号和回调名。它不保证业务执行成功
- 窗口必须已确认打开。叠加弹窗不使下层回调失效；回调里的 `-close` 只针对原窗口实例，`-input-error` 和 `-tab` 也按窗口编号路由。关闭、重新打开、切服、重载替换窗口后，旧回调不会作用于新窗口。快捷键和 `onClose` 事件不能回调窗口。需要打开新窗口时直接调用 `openGui`
- `-event` 不等待业务结果，后续动作会继续。需要校验通过后才关窗或执行命令时，把相应动作放在成功回调中，不要直接写在 `-event` 之后
- 需要查库时先在主线程取出 UUID 和输入快照，异步处理耗时工作，再通过 `getServer().getScheduler().runTask(this, () -> rainX.callGuiEvent(event, "accepted"))` 回到主线程。不在异步线程操作 Bukkit 玩家。一个窗口可能收到多次提交，并发请求的先后顺序需由业务插件管理

### 输入框上方的错误提示

在原窗口的回调中使用 `-input-error 组名.输入框名 提示文字`，例如 `-input-error default.input 存在敏感词`。提示为配置中的固定文本 (1~96 字符)，默认红色，不会清空输入，再次编辑时消失。仅普通 GUI 的输入框支持，客户端需支持 83 号输入错误消息。接收失败时不要同时 `-close`，成功后单独回调关闭。

## 其他接口

以下方法都在 `cn.yanyuting.rainx.RainXPlugin` 实例上调用。使用 Bukkit 主线程和当前在线的 `Player`。代理模式的写入请求由代理处理，方法返回不代表代理已确认。NPC 名牌按子服绑定，子服调用时以该子服为范围；代理模式需要至少一名在线玩家作为桥接载体，没有在线玩家时抛出 `IOException`。

| 方法 | 用途 |
|---|---|
| `void openGui(Player player, String name)` | 按文件名打开 GUI 或 HUD (不含扩展名)。默认替换同类全部窗口；`stack: true` 只替换同名窗口，见[多窗口与多 HUD](layers.md) |
| `void closeGui(Player player, String name)` | 只关闭同名窗口 |
| `void closeGui(Player player)` | 关闭所有 GUI 与 HUD |
| `void setNameTag(Player player, String style) throws IOException` | 保存并应用名牌，`""` 表示清除 |
| `String getNameTag(Player player)` | 已确认的名牌 ID，`""` 表示未佩戴，`null` 表示尚未收到代理状态 |
| `void tryNameTag(Player player, String style, int seconds)` | 仅本人试戴 1 到 3600 秒，不保存 |
| `void setNpcNameTag(UUID npc, String name, String style) throws IOException` | 保存并应用本子服假人 NPC 的名牌，`""` 表示清除。`npc` 为实体 UUID；`name` 可传 `null`(由客户端用实体名替换 `{player}`) |
| `void setNpcNameTag(UUID npc, String style) throws IOException` | 同上，不填显示名字 |
| `void clearNpcNameTag(UUID npc) throws IOException` | 清除本子服 NPC 的名牌，等同 `setNpcNameTag(npc, null, "")` |
| `List<String> getNameTagStyles()` | 当前可用的名牌样式 ID 列表。单服为本服配置；代理模式为代理通过桥接下发的完整列表 |

## 排查

- 如果客户端只发出了普通点击，请确认它支持表单提交并已开启自定义 UI。无输入字段的按钮不需要表单支持。
- `getInput` 返回 `null` 时，检查左右键、当前动作、组名和输入框路径。仅声明 `type: input` 不会提交字段
- 收不到事件时，检查 YAML 重载结果、`depend`、监听器注册和动作过滤。群组服检查玩家当前子服、授权列表、UUID 和握手密钥。日志中不要记录输入原文
- 回调未执行时，检查 `onCall` 是否在原界面顶层 `events` 下，以及原窗口是否已被关闭或替换
