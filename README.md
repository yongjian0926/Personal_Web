# Personal_Web

王涌鉴的个人网站源码仓库，一个纯静态 HTML 站点，无需构建，用浏览器打开 `index.html` 即可预览。

## 分支说明

| 分支 | 说明 |
| --- | --- |
| `main` | 默认分支，仅保留仓库说明 |
| `Web_Arcade` | 街机风格版本：以小游戏大厅为入口 |
| `Web_Default` | 默认版本：个人主页为入口 |

两个版本共用同一套页面与素材，主要区别在首页（`index.html`）的呈现方式。

## 页面一览

- `index.html` — 首页
- `nav.html` — 导航页
- `gallery.html` — 相册
- `letter.html` — 信件页
- `arcade.html` — 游戏大厅
- `chess.html` — 国际象棋（可与电脑对弈）
- `xiangqi.html` — 中国象棋（可与电脑对弈）
- `gomoku.html` — 五子棋
- `snake.html` — 贪吃蛇
- `jump.html` — 跳一跳小游戏
- `calculator.html` — 计算器
- `utility.html` — 实用工具页

共享样式与脚本为 `arcade.css`、`arcade.js`，图片素材与页面放在同一目录下。

## 本地预览

在仓库目录下启动任意静态服务器，例如：

```bash
python3 -m http.server 3015
```

然后访问 http://localhost:3015 即可。
