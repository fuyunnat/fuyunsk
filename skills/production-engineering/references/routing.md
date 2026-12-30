# 原文执行路由

只选范围，阶段/领域已知同批读：

```bash
node <技能目录>/scripts/read-rules.js --stage 实现 --topic 前端,接口
node <技能目录>/scripts/read-rules.js --id 04-04
```

默认输出精简摘要,全文加 `--full`;无Node读文件,不装依赖。旧主题/编号不变;第九章带 `frontend-stack.md`。已读未变复用,边界变才补读;独立只读同批做,共享写入顺序做,核源码/Git/运行事实。例外见 `source-policy.md`;读取器不扫项目、不写、不恢复。

## 领域路由

| 主题 | 原文范围；专项 |
| --- | --- |
| 实施写入（仅补记录除外） | 工作流程门禁；`preflight-decision.md`、`workflow-checklist.md`、`bounded-completion.md`、`project-write-boundary.md` |
| 仅补进度/交接/测试回执 | `--stage 记录收尾`；实现未变才用，见 `workflow-checklist.md` |
| 通用/明确局部小改 | 零/一/二/三及六/七/二十适用部分 |
| Bug、报错、功能异常且用户要求修复 | 六/七/二十；先 `bugfix-fast-loop.md`；只有升级条件才读 `diagnosis-feedback-loop.md` |
| 二开/派生项目同步上游、官方修复或新功能 | 六/七/二十；`upstream-sync.md` |
| SEO、收录 | 前端/性能/配置/内容及二十；`seo-engineering.md` |
| 前端模板并行二开 | 六/七/九/二十；`parallel-template-development.md` |
| 进度面板 | `workflow-progress-panel.md`，按需启动，要看才开 |
| 快速小改 | 只读 `quick-core.md` |
| QA/测试与收尾 | `verification-report.md`；复杂或高风险读 `qa-acceptance.md` |
| 先列清单、字段盘点/目标提示词 | 二/六/二十；`planning-persistence.md` |
| 后台可调业务参数/配置化 | 十五及实现/验证；`configuration-localization.md` |
| 打包/发布产物 | `release-packaging.md` |
| 对接/长任务反馈 | `delivery-feedback.md` |
| 前端与后台 | 六/七/九/二十；页面加载 `frontend-delivery-loop.md`；`frontend-stack.md`、无前端/参考用 `fuyun-ui-scaffold.md`、`frontend-interface-quality.md`、`ui-design-workflow.md`、配置 |
| 前端交付 | 前端/接口/验证/Git；`frontend-delivery-loop.md` |
| 视觉设计 | 前端/验证；`frontend-design-intelligence.md` |
| UI视觉验证 | 前端/验证；`ui-visual-verification.md` |
| 包裹式工作台 | 前端；`wrapped-workspace-ui.md` |
| 后端/接口/并发 | 七/八/十/十四/十七/十八/二十；`design-testing.md`、配置化专项 |
| 性能 | 写代码默认带十一与 `performance-baseline.md`；专项再加诊断闭环 |
| 数据库/迁移/部署启动 | 十/十二/十三/十五/十六/二十；`database-upgrade-safety.md`、配置化专项 |
| 安全/漏洞/后门/驻留/审计/依赖 | 五/十六至十九/二十三；`code-risk-review.md`，默认只读 |
| 日志/线上报错/CDN | 十八；`observability-debugging.md`，缺就补 |
| 删除/恢复 | 一/五及实际影响；`source-policy.md` 授权例外 |
| 内容/文档 | 二/六/二十一/二十三；`content-writing-quality.md` |
| 任务续航/整项目迁移 | 二章六节；`context-memory-continuity.md`；整项目重写另读迁移专项 |
| 大型多阶段/独立复核 | 六/七/二十/二十二/二十三；`agentic-execution.md`、`spec-review.md` |
| 项目理解/完成报告 | 零/一/二与适用领域、二十至二十四；`project-understanding.md` |
| 高阶专项（协议仿真/密码学/原生桌面/虚拟沙箱） | `--topic 高阶专项`；按需选 `specialized-domains.md` |

交叉领域取并集，不漏权限、幂等与接口。写代码默认应用专业代码工艺 `code-craft.md`；纯文档/只读不加载，维护注释与错误处理见该专项。

## 专项选择

视觉设计：重新设计、精修、太丑、质感、不会美工、你看着弄。AI 定方向；纯提问/仅发图不写文件。尺寸/密度、跑版、溢出或参考图追加 UI视觉验证；普通按钮修复和严格原样迁移不加载重设计。

公开可索引前台新建/大改按需做轻量 SEO Guard；明确 SEO 才完整加载，后台不审计全站。配置化区分启动值/运营值，文案沿用 i18n；上游同步只吸收已确认目标，收尾见 bounded-completion。

多独立任务有并行收益时主动用子智能体，按 `agentic-execution.md` 分工汇总。普通小改不增加这一层。

## Git 按阶段读取

原文第四章 `04-00.md` 至 `04-10.md`（含中文提交格式）；主线/合并/部署需授权，见 `git-team-delivery.md`。

生产日志是交付能力：严禁无日志哑巴项目，新写项目与服务必落 `log/`，失败路径无日志不能交付。每次启动新建带时间戳文件，见 `observability-debugging.md`。

原稿与授权见 source-policy；`rules-speed/01-01.md`、`01-02.md` 保组织/回归补充。按需选 `design-testing.md`、`proven-engineering-methods.md`；来源维护读 `upstream-notes.md`。
