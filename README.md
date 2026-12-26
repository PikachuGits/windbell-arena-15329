# 风铃擂台 · 云上三关

原生 Canvas 2D 横版格斗，中等难度，单人键盘。扮演白岚，在霞照峰、琉璃渡、烬月台依次击败三名守擂者。看预警条抢招架，积三铃震退对手。

## 五项验收速查

下表命令均从仓库根目录开始。使用 Node **22.22.3** 和 npm **10.9.8**。先执行下方「首次安装」，再逐项重跑。日志来自无 node_modules、dist 或旧报告的干净副本。

| 原始验收 | 文件与复跑 | 可观察条件和边界 | 干净副本实测 |
| --- | --- | --- | --- |
| 1 完整题目 | [题面](brief/README.md)、[规则](brief/rules.md)、[起始工程](starter/README.md)、[成品](solution/src/duel.ts)，两端 .nvmrc 和 package-lock.json。执行 `cd starter && npm run build && cd ../solution && npm run starter` | 两工程独立。起始靶位可动、能换景，R 只复位位置 | [S01](evidence/starter.json) 横坐标 346 → 465 → 346，切到场景 2 |
| 2 可运行可玩 | [入口](solution/src/main.ts)、[界面](solution/src/view.ts)。执行 `cd solution && npm run build && npm run live` | 标题进入、移动、暂停再继续、招架、震退、三关胜利。失败可本关重试，R 回首关 | [真实时钟](evidence/live.json) 63 次键盘操作，37.324 秒，零重试通关。[逐帧测试](evidence/browser.json) 第一关 1176 帧、第二关 703 帧不操作均失败并可重试 |
| 3 双验收 | [自动测试](solution/tests/browser.mjs) 与 [Agent 试玩评分](AGENT.md)。执行 `cd solution && npm test`，另用 `npm run dev` 试玩 | 断言失败非零退出。手册设 8 项共 100 分，建议至少 80 分且无硬失败 | [复验输出](evidence/verify.txt) 37 条规则检查和 26 个浏览器检查点通过。保留人工评分空表 |
| 4 逐项阈值 | [验收矩阵](ACCEPTANCE.md)、[预设输入](solution/tests/routes.mjs)。执行 `cd solution && npm test` | 快拳第 6 帧前不扣血，普通挡重腿扣 4，招架 10 帧，后闪 14 帧无敌，7 铃释放两次剩 1。相同种子复跑一致 | [规则输出](evidence/rules.json) 全部符合。受控三关分别在 650、706、759 帧胜出。[满铃](evidence/full.png) → [余一铃](evidence/remainder.png) |
| 5 来源授权 | [来源与依赖](SOURCES.md)、[原创许可](LICENSE)、[第三方许可](licenses/Apache-2.0.txt)。执行 `cd solution && npm run licenses` | 核对两个锁文件、直接与间接依赖、内联声明，确认原创材料允许训练、评测和改写 | [A01](evidence/dependencies.json) 共 3 个直接安装项、2 种开发包、无额外安装的传递包。工具内联清单 81 + 2 项，含重复。游戏运行时零第三方包 |

## 首次安装

请使用支持中文的桌面 Chromium。命令使用 POSIX shell。首次安装需能访问 npm 和 Playwright 浏览器下载源，已缓存匹配浏览器可跳过最后一条安装命令。Linux 环境需具备浏览器系统库及中文字体。

```sh
node -v
npm -v
(cd starter && npm ci && npm run build)
(cd solution && npm ci && npm run build)
(cd solution && npm run browser)
```

实测 macOS arm64、TypeScript 5.8.3、playwright-core 1.66.0、Chromium 160.0.8195.19（revision 1259）。Node 的断言 API 需要较新的 22.x，推荐按 .nvmrc 精确复现。两个项目均可单独安装。仅玩成品可只在 solution 运行 `npm ci` 和 `npm run dev`，用已有 Chromium 打开网址。

## 启动

分别在两个终端从根目录运行。默认仅监听本机，开发命令先构建再启动，编辑后须重建并刷新。可通过 PORT 环境变量修改端口，如 `PORT=0 npm run dev` 自动选端口。测试会自行启停本地服务。

```sh
cd starter && npm run dev
# http://127.0.0.1:35330/
```

```sh
cd solution && npm run dev
# http://127.0.0.1:35329/
```

Enter 登台。A / D 或左右键移动，J 快拳，K 重腿，Shift 后闪。按住空格格挡，**预警条刚剩绿色时按下空格**可招架。松开后按 K 反击，三铃时按 L 震退。P 或 Esc 暂停查招，M 静音，R 从首关重开。失焦会暂停。胜后 Enter 进阶，败后 Enter 重试本关，登顶后 Enter 再闯三关。

![风铃擂台标题](evidence/title.png)

## 完整复验

首次安装后，依次执行以下命令。重新生成的 JSON 和截图默认在 solution/reports，设置 OUTPUT 可改路径。无须覆盖随包 evidence。实时复跑会受系统调度影响，逐帧路径使用固定时间。更多细节见 [验收矩阵](ACCEPTANCE.md) 和 [改版记录](DESIGN.md)。

```sh
cd solution
npm run licenses
npm run starter
npm test
npm run live
```
