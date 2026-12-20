# 最后的竞技场 · Battle Royale Arena

一个无需构建工具的浏览器第一人称射击小游戏，使用原生 HTML、CSS、JavaScript 与 Three.js CDN。

## 开始游戏

用现代浏览器打开 `index.html` 即可。游戏需要网络连接以加载 Three.js 和 Google Fonts。建议使用 Chrome、Edge 或 Firefox，并允许 WebGL。

## 操作

- 桌面：`W A S D` 移动，鼠标转向，鼠标左键射击，`R` 装弹。点击游戏画面可重新锁定鼠标，按 `Esc` 释放。
- 手机/平板：左下虚拟摇杆移动，拖动画面右半边转向，按右下 `FIRE` 射击。

## 游戏内容

- 3D 第一人称视角、程序生成的竞技场建筑、树木和掩体。
- 14 名会接近并攻击玩家的敌人；瞄准、射击、命中标记和击倒计数。
- 12 发弹匣、手动装弹、玩家生命值与敌人伤害反馈。
- 安全区随时间收缩；在圈外会持续损失生命值。
- 幸存者数量、区域状态、生命、弹药 HUD，以及胜利/淘汰结算和重开。

## 文件

- `index.html`：页面结构与 Three.js CDN 引用。
- `style.css`：全屏游戏、HUD、开始/结算界面和触屏控件样式。
- `game.js`：场景、输入、玩家、敌人、战斗、弹药与缩圈逻辑。

## GitHub Pages 发布

这是纯静态项目，不需要构建工具。将 `index.html`、`style.css`、`game.js` 和 `.nojekyll` 上传到仓库根目录，进入 **Settings → Pages**，选择 `main` 分支和 `/ (root)` 目录即可。

如果放在账号 `fsj757` 的个人站点仓库的 `battle-royale-arena/` 目录，访问地址为：

```text
https://fsj757.github.io/battle-royale-arena/
```

注意：Three.js 通过 jsDelivr CDN 加载，首次打开页面需要网络连接。
