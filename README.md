# fuyunsk：小白也能直接上手的中文全栈工程技能

**你只管用大白话说想要什么结果，查源码、改代码、调界面、跑测试都交给 AI。**

`production-engineering` 是一个支持 **Google Antigravity、Codex、Cursor** 的中文全局工程技能。装好之后，不要求你懂技术名词、不要求你报文件名、也不要求你每次手写技能名——日常小改轻快直通不啰嗦，遇到大活自动建清单护航，写出来的界面干净耐看没有“AI 塑料感”。

---

## 核心特性

- **口语直达，不甩技术锅**：直接说“登录按钮没反应”“这里报错了”“这个后台太丑了”“手机上乱了”“别写死”，AI 自己查源码与调用链，不会问你“用什么状态库、拆几个组件”这种技术题。
- **三档轻重自动分流**：问问题直接答；改 1–5 个关联文件或修报错走轻量直通闭环，不乱塞流程文件、不自动弹窗打扰；跨模块大改、多天续作或动数据库时自动开启完整清单护航。
- **高质感前端工艺（去 AI 塑料感）**：内置微差底色分层、同心圆角公式、90% 中性色配单一主操作焦点、`tabular-nums` 等宽数字防抖、快入稳停微交互缓动与移动端防崩版栅格；禁用原生丑日期/弹窗控件，页面文案沿用产品正式用词（禁把聊天口头话写上界面），表格操作列自动收纳防换行撑爆；无前端默认用 `fuyun-ui` 起步，新设计默认 `shadcn/ui + Tailwind CSS`。
- **实战防坑护栏（来自真实业务踩坑提炼）**：耗时批处理强制脱离请求上下文走服务端独立后台任务（刷新网页不断连，实时展示进度、成功率/失败率等核心比率与号码明细，防 `2/0` 分母错乱，暂停后再继续实事求是不重置累计统计）；批量导入单条瑕疵不连坐卡死整批并配套同格式纯净导出；主列表删除必弹二次确认且一并清掉关联残影；跨模块统计必核写入端真实枚举防静默查空；主账号与客服/子账号数据隔离又联动；千号常驻并发防单连接写锁与全表解密；上线公测前主动做全路由鉴权与防越权安全扫盲。
- **三层“后悔药”与交付纪律**：所有程序强制维护统一版本号（缺少版本号从 `1.0.0` 起步补齐，已有版本号严格顺延原版本递增）；严禁清库或删库重建；严禁误提交根目录无后缀编译二进制；发布压缩包默认平铺打包解压即用、不套多余外层目录；本地启动先读启动脚本挂载原有数据并主动告知测试登录口令；多文件改动前按项目状态留还原点（干净 Git 记 `HEAD`、有未提交代码只记本轮改动文件、无 Git 自动备份目标文件），说一句“改坏了回退”即可恢复。
- **真测交付，五句大白话交账**：不只报“构建通过”，而是亲自跑页面或接口验证原问题和关联老功能，最后固定汇报 **做了啥、没做完啥、怎么测的、没测啥、缺啥**。

---

## 让 AI 自动安装（复制这段）

把下面这段直接发给**你电脑上的 AI**（Antigravity、Codex 或 Cursor 均可），它会自动识别客户端、备份旧配置并完成安装与自动调用接入：

```text
请在当前这台电脑安装或原位更新：
https://github.com/fuyunnat/fuyunsk

先读取仓库 main 的 README.md 和 docs/ai-installation.md，按同一提交完成安装。
本次授权你备份并更新本技能，以及个人全局指令中与本技能有关的自动调用部分。
必须同时完成：完整技能安装、当前客户端的短规则接入、旧规则冲突检查和验证。
由你把 global-AGENTS.example.md 的标记块按教程接入当前客户端，不要让我自己复制粘贴。
短规则只写技能名，不写 SKILL.md 绝对路径。
如果是 Antigravity：按教程的「Google Antigravity 安装」一节执行，
默认装到 ~/.gemini/config/skills/production-engineering，并合并到 ~/.gemini/GEMINI.md。
如果是 Codex：检查个性化 / Codex 说明、CODEX_HOME、实际技能发现结果和 AGENTS.override.md，
短模板只绑定 `$production-engineering` 技能名。
如果是 Cursor：技能装到 ~/.cursor/skills/production-engineering，
短模板写成 ~/.cursor/rules/production-engineering.mdc（alwaysApply: true）。
保留我的其他指令和本机定制；当前客户端只留一份有效的同名技能，重复副本移到扫描目录外备份。
不要把完整工程规范塞回个性化，也不要要求我每次输入 $production-engineering。
安装或升级阶段不要在客户端配置目录、Skill 目录或任意业务项目中创建 `工作流程.md`。
不要更改 API Key、模型、MCP、插件、记忆、沙箱、审批或其他无关配置。
文件安装和自动调用要分别验证，不能只说“已启用”。每完成一个阶段给我简短进度。
遇到必须由我批准的权限或无法确认的冲突，只问那一个阻塞点；其他步骤由你完成。
最后用中文报告来源提交、安装路径、个人规则文件、备份位置、验证结果和剩余待办。
```

装好后**新开一个聊天窗口**即可生效。详细分客户端说明见 [安装与升级教程](docs/ai-installation.md)（含 [Google Antigravity 安装](docs/ai-installation.md#google-antigravity-安装)）。

> 注意：只有网页端 GitHub 权限、碰不到你本机文件的远端 AI 没法替你安装本机技能；它说“装好了”也不算数。

---

## 日常怎么用

像平时说话一样直接讲你想要的结果：

```text
登录页按钮点了没反应，帮我修一下。
这个管理后台太丑了，你看着改好看点，原有功能别动。
先给我做一套新后台模板看看样子，接口后面再接。
把刚才讨论的需求整理成一份可直接复制的目标提示词。
帮我检查一下这个项目有没有安全隐患，先别改代码。
```

### 按任务轻重自动走不同通道

| 你说的事 | AI 怎么做 |
| --- | --- |
| **只问不改**（“这段代码啥意思”“先排查别改”） | 直接用大白话回答，不读长规则、不改任何文件 |
| **快速小改 & 修报错**（改 1–5 个关联文件的文案/样式/小功能，或贴报错） | 看一页核心要点或走报错直通车（复现→定根因→最小修复→复测），先留还原点，不建长清单、不弹面板 |
| **复杂大活 & 高风险**（跨模块大改、多天续作、动数据库/权限/支付/上线） | 切换到完整严谨流程，在目标项目根目录维护 `工作流程.md`，做完一项验一项才打勾 |

- **遇到歧义怎么问你**：凡是源码能查到的技术事实 AI 自己查；只有真正改变最终效果的歧义，才会用人话给你 **A / B / C 三个结果选项 + 推荐理由**，让你做选择题。
- **目标提示词模式**：单独发“目标提示词”或明确要生成提示词时，AI 只输出可复制、带验收与停止条件的独立提示词（缺资料标【待补】），输出后立即停止，绝不擅自改文件。
- **交付怎么交账**：每次改完先说“现在能不能用”，再报五项大白话：**做了啥、没做完啥、怎么测的、没测啥、缺啥**。本机测过和正式网站已生效严格分清；专业术语随口解释，AI 自己能干的事绝不推给你。

---

## 前端：选型清晰 + 拒绝 AI 塑料感

- **从零写前端（项目还没有前端，或明确要求从零另做一套全新模板）**：**强制直接用 [fuyun-ui（Fuyun UI）](https://github.com/fuyunnat/fuyun-ui) 脚手架模板起步**，直接复用模板里已经做好的工作台外壳、登录页、增强 `DataTable` 数据表格、详情抽屉、`knowns` 交互组件、图表看板、6 套外观色板与内置双图标引擎来拼装真实业务，**严禁 AI 起空白工程自作聪明手搓粗糙 UI**。
- **项目已经有前端**：严格沿用原项目的框架、配色、字体和图标，不强行换栈，并主动精简页面上重复空洞的套话文字。
- **指定其他框架或已有非 fuyun-ui 项目扩展新页面**：默认使用 **shadcn/ui + Tailwind CSS**（Vue 项目对应 `shadcn-vue + Tailwind CSS`），无成套图标时统一接入 [Morphicons](https://www.morphicons.com/)；如果是新模板开发，默认**先完成外观与本地可点预览，确认顺眼后再接真实接口**。
- **内置高质感量化标尺**：新页面与界面精修默认采用三层微差底色代替厚灰框重阴影、遵守 `外圆角 = 内圆角 + 内边距` 同心圆角公式、85%–90% 中性色配单屏唯一实心主按钮、金额与表格数值开启 `tabular-nums` 等宽防抖、按钮按压与浮层进出采用快入稳停缓动曲线，并在桌面与手机双视口实测检查。详见 [fuyun-ui 脚手架](skills/production-engineering/references/fuyun-ui-scaffold.md)、[前端选型](skills/production-engineering/references/frontend-stack.md)、[界面质量](skills/production-engineering/references/frontend-interface-quality.md) 与 [设计智能](skills/production-engineering/references/frontend-design-intelligence.md)。

---

## 本地进度面板（按需打开，平时不打扰）

日常写代码默认**不自动弹窗、不后台常驻打扰**。当你在推进复杂多阶段项目、想在网页里直观查看任务进度表、QA 证据和 Git 改动对比时，直接跟 AI 说一句“**打开进度面板**”，AI 就会在本机启动只读进度页并用浏览器打开一次；**后打开的其他项目会自动并进同一个面板，在左侧栏一键切换查看**（登记名写「项目」时自动显示真实文件夹名）；说“停止面板”即可关闭。

---

<details>
<summary><strong>展开查看底层机制与维护者说明（普通使用可跳过）</strong></summary>

## 项目根目录工作流程

开始实施前，AI 会先形成一张任务卡：快速小改只在对话里保留短卡，不建清单，也不启动进度面板；复杂、跨阶段或需要续作的任务会把任务卡和清单放进**目标项目根目录**的 `工作流程.md`，做完一项验一项才打勾。

- 清单位置固定为当前对话正在开发的目标项目根目录，不是 `CODEX_HOME`、`~/.codex/`、`~/.cursor/` 或技能安装目录；参考源码和目标工程分开时，只写在目标工程里。
- 换会话、上下文被压缩或你问进度时，AI 先读这份清单再继续，不靠聊天记忆猜进度。
- 跨模块大改、多阶段续作、真实测试条件缺失需交接或交给别的编辑器继续时，必须创建或更新这份清单；一轮可测的常规局部小改（1–5 个关联文件）只留在对话里。
- 直接给目标就行，AI 会自己拆分和补全清单，不必先逐项审批；你明确要求先确认时除外。
- 本仓库根目录的 `工作流程.md` 只记录 fuyunsk 自身维护，不会被复制到你的业务项目里。详见 [任务卡](skills/production-engineering/references/task-card.md)、[工作清单规则](skills/production-engineering/references/workflow-checklist.md) 与 [空白模板](skills/production-engineering/templates/workflow.example.md)。

## 已提供源码：先读、按要求改

你给了源码或演示站时，AI 会先读相关页面、样式和交互再动手，不会让你重新描述一遍。“保持原样，只换框架”就严格只换实现方式，不擅自重画界面。

## 自动调用是怎么接上的

```text
客户端全局规则里的一小段短调度块
    → 识别工程类口语请求，排除普通闲聊
    → 自动加载本机 production-engineering 技能入口 SKILL.md
    → 按任务轻重按需读取对应专项规则
```

短调度块只绑定稳定技能名，不写死机器路径：Antigravity 默认用 `~/.gemini/GEMINI.md`，Codex 默认用 `~/.codex/AGENTS.md`（若存在非空 `AGENTS.override.md` 也会同步），Cursor 默认用 `~/.cursor/rules/production-engineering.mdc`。详见 [个性化模板](docs/personal-custom-instructions.md) 与 [旧版个性化迁移](docs/legacy-personalization-migration.md)。

## 团队 Git 交付

提交、推送和回滚遵守 [团队 Git 交付规则](skills/production-engineering/references/git-team-delivery.md)：按可独立撤回的逻辑单元提交，推送前核对远端主线状态，绝不强推覆盖他人工作。“已推送”不等于“已进入 main”，只有你明确授权时才合入主线，并交代提交号与回退方式。

## 复杂任务执行编排

大型多阶段任务按需加载 [代理执行规则](skills/production-engineering/references/agentic-execution.md)（普通小改不加载）：

- 独立任务才并行，共享文件或有先后依赖的保持串行；
- 子代理只拿最小必要上下文；
- 关键改动做“需求符合度 + 代码质量”双阶段复核；
- 宣布完成前做 fresh verification（在最后一次修改之后重新验证），不拿旧结果充数。

对应方法取舍见 [方法吸收映射](docs/superpowers-method-absorption.md)。

## 其他按需专项能力

平时不占用上下文，命中对应场景才加载：

- **整项目换语言 / 架构迁移**：先盘点旧功能台账并逐项对照验收，见 [迁移规则](skills/production-engineering/references/project-migration.md)。
- **二开上游同步 / 模板并行二开**：只吸收目标补丁，保护你的二次开发，见 [上游同步](skills/production-engineering/references/upstream-sync.md) 与 [模板并行二开](skills/production-engineering/references/parallel-template-development.md)。
- **SEO / 收录与后台配置化**：公开页面按需检查收录要素，可变业务参数不写死在代码里，见 [SEO 专项](skills/production-engineering/references/seo-engineering.md) 与 [配置化专项](skills/production-engineering/references/configuration-localization.md)。
- **数据库升级与跨项目误写保护**：只做向下兼容增量变更，写前核对项目根边界，见 [数据库升级安全](skills/production-engineering/references/database-upgrade-safety.md) 与 [写入边界](skills/production-engineering/references/project-write-boundary.md)。

## 原始规范怎么保留

作者上传的两份原始规范（原文）逐字节锁定保存在 `references/source-original.md` 与 `references/source-speed.md` 中，按章节无损切片。后续所有演进与用户授权调整均记录在 [差异与授权说明](skills/production-engineering/references/source-policy.md)，章节映射见 [覆盖表](skills/production-engineering/references/rules-index.md)。技能说明统一使用中文，代码、命令与路径保持原样。

## 给维护者：读取与验证（仅维护本技能）

完整流程下，AI 用读取脚本按阶段和领域取规则（默认输出防截断精简摘要，加 `--full` 输出逐字全文）：

```bash
node "<技能目录>/scripts/read-rules.js" --stage 实现 --topic 前端,接口
node "<技能目录>/scripts/read-rules.js" --stage 只读 --topic 审计 --full
```

维护本仓库后必须运行完整自检，并可用本机同步脚本或只读诊断核对三端安装状态：

```bash
node scripts/validate-skill.js
git diff --check
node scripts/sync-local.js --apply
node scripts/doctor.js
```

日常用本技能开发其他业务项目时，只跑业务项目自己的测试，不跑本仓库自检。静态自检通过证明规则文件、读取链路和原稿完整性有效，不等于已代替真实浏览器验收，也不能保证模型实际逐次服从。补充说明见 [运行延迟说明](docs/runtime-latency.md) 与 [第三方来源说明](skills/production-engineering/references/upstream-notes.md)。

</details>

---

## 如何更新到最新版

GitHub 仓库更新后，本机已安装的副本不会自动变化。想升级时，重新把上面的「[让 AI 自动安装](#让-ai-自动安装复制这段)」发给本机 AI 一次，或在本地克隆目录运行 `node scripts/sync-local.js --apply` 即可一键原位更新。
