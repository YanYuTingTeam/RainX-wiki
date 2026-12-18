# 界面动画

`image`、`button`、`color`、`text`、`entity` 支持 `animation.onOpen`。各组件同时开始，同一组件的步骤依次播放，最多 32 步。

## 动画配置

```yaml
animation:
  onOpen:
    - type: slide
      from-x: left
      to-x: target
      duration: 12
      easing: ease-out
    - type: wait
      duration: 60
    - type: slide
      to-x: right
      duration: 12
      easing: ease-in
```

## 打字机动画 typewriter

```yaml
intro:
  type: text
  x: 10
  y: 15
  width: 180
  height: 45
  wrap: true
  text: ['&b你好，%player%！', '&f欢迎来到大厅！[#A101]']
  animation:
    onOpen:
      - {type: typewriter, delay: 4, interval: 2}
      - {type: wait, duration: 60}
```

- 只给 `text` 使用，每个文本最多一个 `typewriter` 步骤。上例等待 4 tick 后每 2 tick 显示一个字。`interval` 取 1 ～ 100，默认 1。也可用 `{type: typewriter, duration: 40}` 约两秒内打完全文，`duration` 取 1 ～ 65535，不与 `interval` 同填。
- 按完整内容排版后逐字显示，颜色码和换行不消耗字数，内置表情和会员图标各作为一字。切换到该分组时重新计时。用作 `hover-target` 时，悬停说明内容变化才重新打字；同一窗口重排、重复移入同一段文字不会从头开始。
- 与 `slide`、`wait` 按顺序串联，在打字步骤开始之前文字不可见。HUD 的 `render-time: animtime` 包含这段时间，想打完后保留一会儿可像上例一样再加 `wait`。

## 动画步骤字段

| 字段 | 默认值 | 说明 |
|---|---|---|
| `type` | `slide` | `slide` 移动，`wait` 保持上一步结束时的位置，`typewriter` 逐字显示文本 |
| `delay` | `0` | 此步骤开始前的延迟，单位 tick |
| `duration` | `20` | `slide` / `wait` 的持续时间，单位 tick。与 `delay` 的范围均为 0 ～ 65535。打字步骤见上文 |
| `from-x` / `from-y` | 上一步终点 | 起点，第一步默认从布局位置开始 |
| `to-x` / `to-y` | `target` | 终点，`target` 表示组件的布局位置 |
| `easing` | `linear` | `linear`、`ease-in`、`ease-out`、`ease-in-out`、`cubic-bezier` |
| `easing-args` | 无 | `cubic-bezier` 的四个控制点参数，例如 `[0.25, 0.1, 0.25, 1]` |

横轴可以用 `left`、`right` 指定画布外侧，纵轴可以用 `top`、`bottom`。坐标还可以填写数值、单位和表达式。HUD 设置 `render-time: animtime` 后，会使用所有组件中最长的总动画时长，包括等待和延迟。

完整示例：[HUD 通知](examples.md#hud-通知动画) · [实体图鉴与逐字介绍](examples.md#实体图鉴)
