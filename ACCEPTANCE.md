# 需求与验收矩阵

原始五项见 [brief](brief/README.md)，用 R1…R5 标识。环境和首次安装见 [README](README.md)。下文测试命令在 solution 中执行。完整动作参数和碰撞区见 [规则表](brief/rules.md)。Agent 的操作、通关路线、八项分数与否决条件见 [AGENT.md](AGENT.md)。

## 复跑约定

- `npm run starter` 对应 S01，需要先在 starter 构建。它通过 Canvas 的实际文字绘制读取坐标与场景。两端 `npm run dev` 的路径和脚本应各返回 200。
- `npm test` 顺序构建、运行 tests/rules.mjs 和 tests/browser.mjs，任一异常使进程非零。N 是独立战斗逻辑，B / C 使用 Playwright 的键盘接口。受控浏览器仅替换外部 performance.now 和 requestAnimationFrame，为每次回调推进 1000/60 毫秒，按生产入口渲染。读取 window.readDuel() 返回的状态副本，不写入血量、库存、种子、关卡或对手状态。
- `npm run live` 使用原生时钟，读取动作年龄与预警剩余帧，按键移动、暂停、恢复、后闪，R 重开后实时反击。须在 100 秒内进入 won，页面无脚本错误，暂停前后快照相同。真实时间和命中帧可变。自动键盘试玩不代表人工打分。
- F 表示已完成的关卡逻辑步数，输入写在指定 F 后，下一个逻辑步生效。age 是从 0 开始的动作年龄，顿帧时 F 前进、age 不动。除注明连续外，案例从 Enter 或 R 后的首关 F0 开始，白岚 100、鸦羽 80，库存为零。
- 证据均在 [evidence](evidence/) 下。[rules.json](evidence/rules.json) 给出操作与 expected / actual。[browser.json](evidence/browser.json) 按顺序交替记录动作、帧号、检查点及快照。[live.json](evidence/live.json) 记录相对毫秒、按键、事件前状态与终局。[verify.txt](evidence/verify.txt) 汇总干净副本安装、构建、服务及各测试结果。

## 逐条条件与实测

下表的状态值在附带复验中均已观察到。固定帧路径的截图文件名与 JSON 共用目录。

| 需求 | 检查 | 前置与具体操作 | 通过条件 / 已记录结果 |
| --- | --- | --- | --- |
| R1 | S01 | 两工程各 npm ci、build、dev。起始页 D 至 x≥460，Enter，R | 开始 346，移动 465，换到场景 2，复位 346 仍为场景 2。[starter.png](evidence/starter.png) |
| R2、R3 | B01…04 | 标题 Enter，按 Z 和 L，P 后按 J 并等 85 步，再 P | 未知键不出招，空库存显示需三铃。暂停固定 F2，恢复推进到 F3。[guide.png](evidence/guide.png) |
| R2、R4 | N08…10、B07…08 | F165 点 J，观察 F171、172、190 | age 5 对手仍 80，age 6 降到 71，F190 仍 71，无重复扣血。[jab.png](evidence/jab.png) |
| R2、R4 | N11、B05、C1-parry | 分别在 F195、196、205、206 后按住空格，首击 F206 | 玩家剩血依次 96、100、100、83。得铃 0、1、1、0。恰好区分 age 10 格挡、9 和 0 招架、按晚受击。[block.png](evidence/block.png) / [parry.png](evidence/parry.png) |
| R2、R4 | N12…16、B06 | 向左压墙，到 F269、270、283 分别后闪。另在开局 F0、25、51 点 Shift | 墙角 F284 血量依次 83、100、100，排除离开范围。F270 输入者在 F284 age 13 无敌，F285 因持续判定掉至 83。冷却中 F25 不触发，F51 可再闪。[dodge.png](evidence/dodge.png) |
| R4 | N01…02 | 在控制台执行 `(([s,n])=>s-3*n)([7,2])`，测试同时调用两次 spend | 都得 1。0、1、2、负数、小数、8、字符串、NaN 均拒绝，3 恰好归零，4 剩 1 |
| R2、R4 | N03…07、B12…15 | F199、314、420、531、644、755、867、992 分别按空格 7 步。F1010 与 1050 按 L，规则测试再于 F1090 按 L | 8 次招架库存封顶 7，随后 4、1。F1080 敌血 32、x=830.21。第三次不触发，R 回到完整初态。[full.png](evidence/full.png) / [remainder.png](evidence/remainder.png) |
| R2、R4 | N17…18、B09…10、B16…17 | 首关不操作，Enter。另在第一关获胜后进第二关不操作，失败后 Enter | 分别 F1176 和 F703 失败，玩家 0 血。重试各自关卡 F0，玩家 100，敌方 80 / 100，库存清零。[lost.png](evidence/lost.png) / [restart.png](evidence/restart.png) |
| R2、R3、R4 | C1…3、N19…20、B11 | 按下表固定路线。浏览器在第二关先插入 B16…17 验证重试。Node 连续打完三关两遍 | 每关敌血为 0，前两关 clear，最终 won。两轮快照列表深比较完全相同。登顶 Enter 或 R 均回到首关 F0 |
| R2、R3 | LIVE、N21、G1…8 | 正常时钟按键通关，对照持续前进每 16 步点 K 的测试。另按手册独立评分 | 实时三关 F653 / 709 / 760，最后剩 100 血。固定连踢策略落败。评分要求 ≥80 且无硬失败。[live-win.png](evidence/live-win.png) |
| R5 | A01 | 两端 npm ci 后 `npm run licenses`，比对 [来源表](SOURCES.md)、锁文件与许可证 | 3 个直接项全部匹配 Apache-2.0，额外安装的间接包为 0，工具内联声明独立列示。原创授权涵盖训练、评测与改写 |

## 固定三关输入

[tests/routes.mjs](solution/tests/routes.mjs) 中，每个数字为按下空格前的 F。保持 7 步后抬起，再等 7 步点一次 K。每关第 3、6 次改点 L。过关 Enter。无需移动或注入任何战斗数值。

| 关卡 | 按下空格的 F | 终局 F | 招架 / 震退 / 剩血 | 截图 |
| --- | --- | ---: | --- | --- |
| 霞照峰 | 199、290、388、522、620 | 650 | 5 / 1 / 100 | [反踢](evidence/kick.png) [震退](evidence/burst.png) [过关](evidence/clear-1.png) |
| 琉璃渡 | 170、269、367、492、590、688 | 706 | 6 / 2 / 100 | [预警](evidence/cue-2.png) [过关](evidence/clear-2.png) |
| 烬月台 | 152、246、326、447、540、621、729 | 759 | 7 / 2 / 100 | [预警](evidence/cue-3.png) [过关](evidence/clear-3.png) |

首关 F213 点 K 后 F229 对手 63 血。F402 点 L 后 F412 对手 22 血、库存 0。三个预警检查点均为重腿，仅后两关 armor 为真。若与预期不符，先核对版本和焦点，再检查第一个失败检查点之前的按键和 age。
