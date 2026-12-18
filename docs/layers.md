# 多窗口与 HUD

**在要新打开的界面里设置 `stack: true`**，底下的旧界面无需改动。例如在 `ui/confirm.yml` 写：

```yaml
origin: center-center
window:
  stack: true
  z-index: 20
  modal: true
  width: 180
  height: 88
  backdrop: '#76000000'
groups:
  main:
    panel: {type: color, width: 100%, height: 100%, color: '#203650'}
    title: {type: text, y: -16, text: '已打开独立弹窗'}
    back:
      type: button
      y: 13
      width: 90
      height: 20
      name: '返回'
      event: {onClick: ['-close']}
```

在主菜单按钮写 `event: {onClick: ['-open confirm']}` 即可。**不要先 `-close` 主菜单**。

## 层级、输入与关闭

- 默认 `stack: false` 仍会替换所有同类窗口。叠加时同名重开是新的窗口实例，不会无限复制。每位玩家最多 16 个 GUI 和 16 个 HUD，含等待加载的窗口。GUI 一直在 HUD 上方，两类各自按 `z-index` 和打开顺序排序，图片或变量晚到不会改变层级。
- `modal: false` 时，窗口矩形内的空白处不穿透，窗外仍能操作其他窗口。`modal: true` 适合确认框，客户端还会屏蔽下层悬停音效和提示，服务端拒绝已打开模态框下方的点击和表单提交。`backdrop` 只控制视觉效果，非模态侧栏建议设为 `'#00000000'`。
- Esc 或背包键只尝试关闭最上层 GUI，`closable: false` 不会跳过它关下层。输入时背包键用于打字。Shift + Esc 可强制退出最上层。关闭弹窗无需重新打开下层，已输入的文字、选中分组和动画进度都会保留。关闭最后一个 GUI 才收起鼠标。
- HUD 在顶层写 `no-pointer: true`、`stack: true` 和 `z-index`，不使用 `modal`。每个 HUD 单独计算 `render-time`，过期不影响其他层。聊天栏中鼠标优先命中上层可交互组件。`-close 名称` 也能单独关闭中间层或 HUD；`/prainx close Steve` 关闭全部。

## 队伍招募

将 [layers.yml](examples/layers.yml)、[layers-help.yml](examples/layers-help.yml)、[layers-confirm.yml](examples/layers-confirm.yml)、[layers-status.yml](examples/layers-status.yml)、[layers-tip.yml](examples/layers-tip.yml) 一起放到 `plugins/RainX/ui/`，无需额外贴图。重载后执行 `/prainx open Steve layers` (单服用 `/rainx`，替换玩家名)。输入留言、选择四人模式、打开指南，再点预览招募。关闭确认框后仍可继续编辑。右上通知 8 秒后消失，左上状态栏可在聊天栏点掉。示例不发布招募、不保存数据。
