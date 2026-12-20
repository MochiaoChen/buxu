# 步序 · Buxu

**[打开步序](https://mochiaochen.github.io/buxu/)** · [繁體中文](https://mochiaochen.github.io/buxu/?lang=zh-TW) · [English](https://mochiaochen.github.io/buxu/?lang=en) · [日本語](https://mochiaochen.github.io/buxu/?lang=ja)

两颗坏橘子同时碰到中间那颗，新鲜橘子的数量该减几？[点一颗橘子，猜猜下一分钟会发生什么。](https://mochiaochen.github.io/buxu/#p/509/studio)

[![多源广度优先搜索，第 3 分钟还剩一颗新鲜橘子](docs/oranges.png)](https://mochiaochen.github.io/buxu/#p/509/studio)

从第一行 Python 到独立解题。步序为 CMP245 整理了 20 节 Python 入门练习、38 个专题、166 道编程题和 76 道随手练。每道编程题有两组可播放的例子，可以停下来做预测、查看代码，再自己写一个解法。

Buxu is an interactive Python and algorithms course. Step through an example, predict the next move, then write and test your solution in the browser. No account is required. [Start with Python](https://mochiaochen.github.io/buxu/?lang=en#p/115/start) or [explore the problem bank](https://mochiaochen.github.io/buxu/?lang=en#bank).

## 从哪里开始

| 想做什么 | 入口 |
| --- | --- |
| 第一次接触 Python | [运行 Hello, World!](https://mochiaochen.github.io/buxu/#p/115/start) · [找到第二列](https://mochiaochen.github.io/buxu/#p/115/list) |
| 看懂一个算法 | [滑动窗口](https://mochiaochen.github.io/buxu/#p/121/studio) · [小行星碰撞](https://mochiaochen.github.io/buxu/#p/502/studio) · [全排列](https://mochiaochen.github.io/buxu/#p/418/studio) |
| 自己写一遍 | [从循环和筛选开始](https://mochiaochen.github.io/buxu/#p/115/path0) · [专题课程](https://mochiaochen.github.io/buxu/#courses) · [题库](https://mochiaochen.github.io/buxu/#bank) |
| 准备考试 | [复习](https://mochiaochen.github.io/buxu/#review) · [模拟考](https://mochiaochen.github.io/buxu/#exam) · [学习看板](https://mochiaochen.github.io/buxu/#progress) |

手机上左右滑动图形可逐步回看。全屏右上角的语言按钮切换译文并保留当前步骤。桌面端在讲解区用左右方向键逐步查看，按空格暂停，按 Esc 退出全屏。

题目、提示、参考实现和测试数据随静态站点一起分发，适合自学和模拟练习。Python 通过 Pyodide 在浏览器里的独立 Worker 中运行。首次运行需要加载 Python 和标准库。只运行自己理解和信任的代码。

进度按浏览器和站点保存在本机。换设备、换浏览器或从本地版迁到线上前，请在原站点导出 JSON，再到新站点的[学习数据](https://mochiaochen.github.io/buxu/#data)导入。导入前可以预览，确认后会替换当前进度。

## 本地运行 · Development

使用 Node.js 24 和 npm。从仓库根目录运行以下命令。

```sh
git clone https://github.com/MochiaoChen/buxu.git
cd buxu
npm ci
npm run dev
```

构建时会自动从锁定版本的 npm 包复制 Python 运行文件。将 `dist/` 目录放到静态服务器上即可使用。预览请通过 HTTP 打开，浏览器直接打开 HTML 文件会限制模块、Worker 和 WebAssembly 的加载。

```sh
npm run check
npm run build
npm run preview -- --port 4173
```

另开一个终端，在项目目录中运行以下测试。有 Chrome 或 Chromium 时可以通过 `CHROME_PATH` 指定其可执行文件。

```sh
npx playwright install chromium
npm run smoke
node tests/i18n.mjs
W=320 LANGUAGE=ja MODE=studio node tests/visuals.mjs
SITE=https://mochiaochen.github.io/buxu/ npm run smoke
```

向 main 推送后，[GitHub Actions](https://github.com/MochiaoChen/buxu/actions/workflows/pages.yml) 会检查教学内容、构建网站、在项目子路径运行浏览器测试，然后发布到 GitHub Pages。自行部署时，在仓库的 Settings → Pages 里选择 GitHub Actions。

## 内容与贡献

- [三题训练表](docs/COURSES.md)列出每个专题的例题、练习和迁移题。[分镜表](docs/STORYBOARD.md)记录逐题教学目标。
- 题目和测试数据在 `site/bank.json`，两道补充题在 `site/extraPractice.js`。逐步讲解在 `site/lessons/`，英日对照在 `site/locales/`，繁体使用 OpenCC 转换。
- 欢迎通过 [Issues](https://github.com/MochiaoChen/buxu/issues) 报告问题。请附上题号、语言、样例、步骤和你预期的结果。请勿提交自己的进度备份或个人信息。

## License

[MIT](LICENSE) © 2026 Mochiao Chen. Third-party components keep their respective licenses. See [software and fonts](site/public/THIRD_PARTY.txt), [Python runtime](site/public/licenses/upstream.txt) and [OpenCC](site/public/licenses/opencc-js/THIRD_PARTY_LICENSES.md).
