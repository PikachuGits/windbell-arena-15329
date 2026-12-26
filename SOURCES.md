# 来源、依赖与授权

## 项目内容

本仓库原创部分署名 Windbell Arena contributors，版本 1.0.0。本次按给定题面使用 Codex 辅助编写和复验，原创部分依 [LICENSE](LICENSE) 免费许可使用、复制、修改、加工、分发和再许可，明确允许 AI 模型训练、评测及衍生开发。保留版权和许可声明。外部工具各自适用上游许可。

| 项目 | 直接来源与范围 |
| --- | --- |
| 发布方给出的任务要求 | brief/README.md 前两节为委托题面与验收条文，按交付要求保留。其余为本题设计。未附平台数据、用户资料或私有业务记录 |
| 起始与成品工程 | 本次编写两套入口、TypeScript 逻辑、静态服务、HTML、回放脚本和说明。两工程共享本题自绘的 ink.ts 和 world.ts 副本 |
| 场景、UI、角色和特效 | src/ink.ts 基础几何，world.ts 山景和木台，solution/src/fighter.ts 面具、关节动作，view.ts 面板及火花。全部为程序绘制，无外购或在线图包 |
| 字体与声音 | 仅按字体族名调用设备可用中文字体，未分发字体文件。solution/src/main.ts 以 Web Audio 振荡器实时合成敲击和铃音，无录音、曲库或音乐采样 |
| 测试、日志与 PNG | solution/tests/ 生成固定动作和模拟试玩。evidence/ 内为本应用渲染截图与本地执行结果，verify.txt 的本机目录前缀替换为相对路径。没有分析 SDK、外发遥测、第三方网页或玩家数据 |

## 依赖核查

两个 package-lock.json 均使用 npm 公共仓库的精确版本和 SHA-512 完整性字段。游戏浏览器端没有外部依赖。两工程均仅有开发依赖，锁文件中无另外安装的传递包。开发工具、node_modules 和浏览器二进制均不在交付包内。

| 作者与项目 | 版本及用途 | 上游许可与依据 |
| --- | --- | --- |
| Microsoft Corp. · [TypeScript](https://github.com/microsoft/TypeScript/tree/v5.8.3) | 5.8.3，两个工程编译 | Apache-2.0，安装后 typescript/LICENSE.txt |
| Microsoft Corporation · [playwright-core](https://github.com/microsoft/playwright/tree/v1.66.0) | 1.66.0，solution 浏览器测试 | Apache-2.0，playwright-core/LICENSE、[NOTICE](licenses/Playwright-NOTICE.txt) 说明 Puppeteer 衍生代码 |
| Node.js contributors · [Node.js](https://github.com/nodejs/node/blob/v22.22.3/LICENSE) 和 [npm CLI](https://github.com/npm/cli/blob/v10.9.8/LICENSE) | 22.22.3 / 10.9.8，外置运行及安装工具 | Node MIT 与所附组件许可，npm Artistic-2.0 与所附组件许可 |
| Chromium Authors · [Chromium](https://chromium.googlesource.com/chromium/src/+/main/LICENSE) | Playwright Chromium headless shell 160.0.8195.19，revision 1259，外部测试浏览器 | BSD 风格主体及各组件独立许可 |
| Prettier contributors · [Prettier](https://github.com/prettier/prettier/blob/3.6.2/LICENSE) | 3.6.2，仅制作阶段格式化源码 | MIT，不属于构建或复跑依赖 |

附两项 npm 直接依赖的 [Apache-2.0 条款](licenses/Apache-2.0.txt)。在两个目录分别 npm ci 后，于 solution 执行 `npm run licenses` 核对已安装版本、许可证、锁文件、内置声明并输出 reports/dependencies.json。对照 [本次结果](evidence/dependencies.json) 中的包来源、完整性值、声明文件摘要和内联清单。另可在各工程运行 `npm ls --all` 查看实际安装树。

### 工具内部的第三方成分

以下路径相对 solution/node_modules。上游随包内联的成分不会作为独立包出现在 npm ls。这里单独记录。

- typescript/ThirdPartyNoticeText.txt 列出 DefinitelyTyped（MIT）、Unicode 数据许可、DOM 相关 W3C 和 WHATWG 声明（含 CC BY 4.0）、Web Background Synchronization 的 W3C Community Contributor License Agreement，以及 Khronos WebGL 声明。具体范围和署名见该文件。
- playwright-core/ThirdPartyNotices.txt 指向 lib/utilsBundle.js.LICENSE 与 lib/serverRegistry.js.LICENSE。两个清单分别为 81 和 2 个条目，包含重复项。每项包名、版本、来源和声明分类见 dependencies.json。MIT、ISC、BSD 风格及 Blue Oak 等分类按声明文本特征生成，完整条款以安装包原文为准。proxy-agent-negotiate@1.1.0 在上游清单仅声明 MIT，未内附许可全文，清单明确标为 declaration only。
- playwright-core/lib/webp_codec.LICENSE 列出 libwebp 的 BSD-3-Clause 和专利声明、Emscripten 的 MIT 或 Illinois/NCSA 双许可及相关 Node 声明。该工具内置编码器不参与游戏逻辑。
- 上述外部组件的代码、字体、浏览器或安装目录均不随本项目再许可。若另行分发工具，需保留其各自条款及通知。
