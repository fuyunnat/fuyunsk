# 无前端与从零前端：fuyun-ui 脚手架

来源：[fuyunnat/fuyun-ui](https://github.com/fuyunnat/fuyun-ui)（Fuyun UI，私有脚手架仓库）。React 19 + TypeScript 5.7 + Vite 6 + Tailwind CSS 4 + shadcn（`radix-nova`）+ Radix + `knowns` 交互原语 + 增强 `DataTable` + 内置双图标引擎（`AppIcon` / `pulsoicon-react` / `@coolicons/react`），含工作台外壳、6 套语义色板、紧凑/舒展双密度与图表看板。

## 先判断走哪条路

| 项目现状 | 做法 |
| --- | --- |
| 没有任何前端（无页面、无前端工程，或只有后端/API）或从零新开前端项目 | **强制用 fuyun-ui 当脚手架模板起前端**，直接复用模板内现成页面母版与全套组件改造成业务页，严禁 `npm create vite` 起空白项目或自作聪明手搓底层 UI |
| 已有前端，且不是 fuyun-ui | **沿用该项目自己的框架、组件库、样式和视觉**，不换成 fuyun-ui、不并存第二套组件库；fuyun-ui 只作为下文“设计基线”的质量参考 |
| 已经基于 fuyun-ui | 遵循项目内已有组件、`AppearanceContext` 与目录约定扩展，严禁绕开现成组件手搓原生 HTML 控件 |

“有前端”看真实代码：页面/模板、前端依赖、构建配置、组件目录任一存在即算。只有后端模板渲染的少量页面也算已有前端，不擅自另起 SPA。用户明确指定 Vue 等非 React 框架或明确声明不用 fuyun-ui 时，用户要求优先。已有前端的视觉改版仍受原样迁移、行为保护与整站换栈授权限制。

**独立新模板例外**：用户明确要求保留旧模板、从零另做一套全新前端模板（且未指定非 React 框架或其他视觉体系）时，同样**强制以 fuyun-ui（Fuyun UI）脚手架模板起步并复用其现成外壳与组件**，按 `frontend-stack.md` 区分业务与视觉依据。旧模板只提供功能、接口、字段、权限和业务结果；新模板的布局、样式、展示组件直接复用 fuyun-ui 现成组件组合，不照搬旧页面排法、也不从空白页面手搓 UI。可在已授权范围建立隔离的新组件/样式和切换入口，旧模板保持独立；上表“不并存第二套组件库”不阻止这项明确要求。普通已有页面只说“参考 fuyun-ui”仍按下节保留原配色、字体、图标，不默认换视觉或另起模板。

**模板先交样子，再接功能**：新建模板沿用 `frontend-stack.md` 的视觉阶段与后续业务接入阶段；先把布局、组件和本地交互做成浏览器可看的页面，明确示例数据/未接功能。未进入业务阶段时不展开全站接口接入或用 CRUD 缺失反复打断外观工作；不能边写样子边批量接业务。用户另有明确顺序则服从，已有页面小改不拆掉原功能。

## 已有前端：借鉴结构，继承原视觉

用户要求“参考 fuyun-ui”时，默认借鉴它的页面层次、紧凑信息密度、工作台布局、表格/表单模式、状态表达和交互细节；**不直接搬它的颜色、字体、`oled` 黑白色板、token 数值或 `appearance-palettes.css`**。已有项目的品牌色、主题变量、字体、组件 API、圆角、间距和状态语义优先，fuyun-ui 只提供质量参考。

开始写页面前，先从现有项目提取一份简短映射：

```markdown
fuyun-ui 参考项 → 当前项目实现
--background / --card / --popover / --table-shell → 现有背景、卡片、浮层与表壳 token
--primary / --link / --destructive / StatusDot → 现有语义颜色与状态组件
标题 / 正文 / 等宽数值 → 现有字体层级和颜色
Card / Tag / DataTable / Sheet → 当前项目已有等价组件或最小适配
```

没有对应 token 时，先从项目已有色板和主题变量推导；不要凭感觉新增一套十六进制颜色。若原项目没有完整 Design System，先补最小 token 映射，再做代表页，确认新页面与旧页面配色协调后才扩展到其他页面。代表页未通过时，只修共享 token/组件，不批量复制。

只有用户明确要求“连 fuyun-ui 的配色主题也一起采用”时，才讨论替换原项目视觉；否则“参考 fuyun-ui”不等于换成 fuyun-ui 的黑白主按钮或内置 6 色板。

## 用 fuyun-ui 起脚手架

1. **拉取锁版**：锁提交 SHA；通过已登录 `fuyunnat` 权限的 `gh repo clone fuyunnat/fuyun-ui`（或带凭据的 `git clone https://github.com/fuyunnat/fuyun-ui.git`）获取 `main` 后立即记录提交 SHA 到 `工作流程.md`；`main` 会继续变化，后续以已记录的 SHA 和本地源码为准，不在每次任务中自动拉取更新。不使用 npm 上的任何同名包。若当前环境未登录 GitHub 导致无法拉取私有仓，如实提示用户授权或提供本地源码，不静默退回空白 Vite 模板冒充。
2. **落盘**：去上游 `.git`；在当前项目根内按已有命名习惯（如 `web/`、`frontend/`）复制源码，目标目录已存在且非空时停止，不覆盖。
3. **保原栈**：留 TS 与双图标；保留 TypeScript、Tailwind CSS 4、Radix、`knowns` 原语、内置双图标体系（`AppIcon` / `pulsoicon-react` / `@coolicons/react`）、`cn`、目录分层和样式组织。不转 JavaScript、不把图标换成 Morphicons、不重新 `shadcn init`、不升级依赖大版本。此为对 `frontend-stack.md` 中 JS/JSX 与 Morphicons 默认的明确例外。
4. **原位改现成母版与组件，禁删空手搓 UI**：
   - 完整保留组件底座：`src/components/`（`ui/`、`ui/knowns/`、`ui/data-table/`、`layout/`、`icons/`、`charts/`）、`src/context/AppearanceContext.tsx`、`src/lib/`、`src/types/`、`src/index.css`、`src/appearance-palettes.css`、`ToastProvider`、外壳布局（`Sidebar`、`Header`、`CommandPalette`、`AppearancePopover`、`PageSkeleton`、`ErrorBoundary`）以及 `public/licenses/pulsoicon.txt` 许可证文件；桌面端内嵌 Web 界面（如 WebView 或浏览器 `--app` 壳层）从零搭建时同样必须统一复用 `fuyun-ui` 模板与现成组件，严禁为赶进度另手搓第二套单文件原生 `index.html` 造成“浓重网页感”与双套前端重复维护；严禁在桌面端 `WebView` 中脱离 `fuyun-ui` 设计令牌另起炉灶手搓数千行单文件 HTML/CSS 制造霓虹光晕与圆角套娃“AI 塑料感”。
   - **优先原位改造现成页面母版，严禁一上来删光 `src/pages/` 后自作聪明手搓 `div` / 裸 `table` / 简陋弹窗**：模板已经做好全套生产级母版页与高阶控件，写业务页面必须直接拿对应母版改字段、改列定义、接接口——登录页直接原位改造 `LoginPage.tsx`（含 `LoginDynamicBackground.tsx`，仅把演示登录 `DEMO_PASSWORD` / `fuyun-ui-demo-session` 替换为真实后端登录接口，禁删掉现成登录页去手写简陋登录框）；概览与实时监控页直接复用改造 `OverviewPage.tsx`、`AnalyticsPage.tsx`、`pages/boards/*`、`pages/live/*` 与 `components/charts/*`（`AreaTrendChart`、`DonutChart`、`MultiSeriesChart`、`Sparkline`）及 `AnimatedNumber`；账号/用户/订单/流水等列表管理页直接复用改造 `UsersPage.tsx`、`OrdersPage.tsx`、`UsagePage.tsx` 与现成 `DataTable`（已内置搜索、筛选、排序、分页、勾选、右侧固定操作列与 CSV 导出）及右侧详情抽屉 `Sheet`（参考 `InvoiceDetailSheet.tsx` / `TicketDetailSheet.tsx` / `DocReaderSheet.tsx`）；系统设置、个人中心与功能开关页直接复用改造 `SettingsPage.tsx`、`AccountPage.tsx`、`PlatformModulePage.tsx`。
   - **先完成业务页改造，再清理多余演示项**：业务页面基于现成母版与组件落地后，再移除未用到的多余演示页路由及 `src/data/`（`mockData.ts`、`platformModulesData.ts`）模拟数据，同步清理 `App.tsx` 未用导入，确认零悬空引用。
   - **存量旧前端重构迁移至 `fuyun-ui` 的 1:1 盘点、`:root` 间距变量与 `Sheet` 宽度优先级铁律**：将已有旧前端迁移至 `fuyun-ui` 前，首步须读完旧版路由总入口与全局状态树输出 1:1 存量盘点表（原样保留一级/二级侧栏菜单名称、数量、顺序、默认落地页、全局品牌 Context、切页草稿保活与 URL 参数联动，禁把 `OverviewPage` 演示页强塞为新首页、按子组件文件名臆造一级菜单、凭记忆手写残缺枚举丢弃内嵌模式、把内联抽屉缩水为外链桩或把 `DateRangePicker` 降级为 `<input type="date">`）；多页并行前先将 `--board-gap`/`--board-pad` 间距变量提升至 `:root` 与 `[data-density]` 防脱离 `.board-content` 塌陷为 `0px`，核平 `Sheet` 的 `data-[side=right]:sm:max-w-sm` 默认窄宽防宽幅抽屉压成 `384px`，并冻结统一的容器边距与工具栏控件高度（禁 `h-7` 与 `h-8` 混排及单行塞满折行）。
   - 品牌：替换 Fuyun UI 默认名称、`FuyunMark`、`index.html` 标题、本地存储键前缀和 `README.md` 为当前目标业务项目。
5. **接真数据**：替 `mockData`；新建目标项目自己的数据服务层，登录认证、权限、支付等必须走真实后端，严禁把前端演示登录当成生产鉴权。
6. **部署**：核路由与 `base`；核对 Vite `base` 与后端静态挂载，需要子路径部署、反代或 SEO 时按项目实际配置调整并验证。
7. **验证**：构建通过后真机验页；执行 `npm ci`、`npm run typecheck`、`npm test`、`npm run build` 全部通过，再在真实浏览器检查代表页的桌面/手机视口、深色/浅色主题与关键交互。构建通过不等于视觉验收。若是另起一套新前端、保留旧前端，同时遵守 `parallel-template-development.md`：视觉阶段先验外观和本地交互，业务接入阶段再对照旧模板补齐真实功能。

## 上游更新：只在明确要求时同步

- 用户说“参考 fuyun-ui”只表示借鉴设计方法，不表示每轮联网拉取仓库最新提交。
- 用户明确说“更新 fuyun-ui”“同步脚手架上游”“吸收新组件”时，先读取当前项目记录的 SHA、本地改动和上游候选提交，说明影响范围后再选择性合并。
- 禁止把上游目录整份覆盖到已有业务项目；保留本地组件、主题、业务逻辑和定制。
- 上游同步完成后记录旧 SHA、新 SHA、实际吸收的组件和未采用的变化；无明确同步要求时不自动升级依赖或改动项目。

## 设计基线（fuyun-ui 项目必须遵循，已有前端只作参考）

依据 fuyun-ui `src/index.css`、`src/appearance-palettes.css`、`src/context/AppearanceContext.tsx` 与 `src/components/`（基准参考提交 `d4b7c7b` / `d4b7c7b8b5107bc857fa1cfb22f85db72bf0f0ff`）。以项目内实际令牌为准，不在业务代码里另抄一套硬编码色值。

**外观色板、层次与密度**

- **6 套语义色板预设 + 深浅成对定义**：默认 `data-surface="oled"`（极简黑白）与 `data-density="compact"`（紧凑高信息密度，可切 `comfortable`）；内置 `oled`、`tailscale`（暖炭灰）、`charcoal`（石墨灰）、`marine`（海湾蓝）、`forest`（松针绿）、`iris`（鸢尾紫）六套色板，严禁写死单主题十六进制颜色破坏切主题能力。
- **克制微边框与双层表壳分层**：通过 `--background` → `--card` / `--popover` 与表格专属双层壳 `--table-shell` → `--table-surface` 建立干净层次，配合低对比微边框 `--border`（浅色 `#eaeaea`、深色 `#1e1e1e`），严禁给统计卡片套花哨彩色霓虹边框或脏黑重阴影。
- **主按钮高对比黑白、蓝色专用于链接与选中**：默认 `oled` 下浅色主按钮为纯黑（`--primary: #000000`）、深色主按钮为纯白（`--primary: #ffffff`）；蓝色专用于链接 `--link` 与表格勾选高亮 `--table-checkbox-accent`，侧栏菜单使用中性灰阶悬停与激活（`--nav-hover` / `--nav-active`）。

**字体、动效与状态交互**

- 字体优先系统原生中英文无衬线栈（`-apple-system`、`PingFang SC`、`Microsoft YaHei`），代码、ID 与金额配等宽字体与 `tabular-nums` 防抖。
- 动效统一走 `--kn-ease-out`（`cubic-bezier(0.22, 1, 0.36, 1)`，常规 `120ms–280ms`），尊重减少动态效果偏好。
- 状态与反馈统一复用 `StatusDot`、`Tag`、`Badge` 与 `ToastProvider`（或 `sonner`），hover、focus-visible、disabled、loading、empty、error 与 `PageSkeleton` / `ErrorBoundary` 状态完整。

**组件与图标强制复用（禁重复造轮子手搓 UI）**

- **有现成组件一律直接组合复用，严禁手搓原生替代品**：基础组件在 `src/components/ui/`，高阶交互原语在 `src/components/ui/knowns/`（`tabs`、`combobox`、`menu`、`dialog`、`tooltip`、`segmented-control`、`animated-number`、`status-dot`、`tag` 等），表格统一用 `src/components/ui/data-table/`（支持搜索、排序、分页、右侧固定操作列 `data-pinned="right"` 与 CSV 导出），详情侧滑统一用 `Sheet`，图表统一用 `src/components/charts/`；**严禁绕开这些现成组件去手搓裸 `<table>`、自写粗糙遮罩弹窗、手拼简陋筛选栏或另造一套私有控件类名**，只有模板确实不存在的业务专属视图才基于现有基础原语与语义变量扩展；使用 `DataTable` 右侧固定列（`data-pinned="right"`）时必须在 `1280px` 标准桌面宽度实测总列宽与滚动容器，消除横向溢出与固定列遮挡。
- 图标统一通过 `AppIcon`（`iconRegistry.ts` 语义图标映射，底层支持 `@coolicons/react` 与 Geist 双引擎切换）及 `pulsoicon-react`、`BrandLogo` 渲染，不混塞杂乱手绘 SVG 或另装无关图标库；基于浏览器内核封装桌面软件时须落实原生桌面质感（禁用非输入区文本选中与默认网页右键菜单、固定视口内部滚动），跨平台展示国家/地区旗帜等徽标必须用内联矢量 SVG（严禁依赖在 Windows 上会显示成两个大写字母方框的 Unicode 旗帜 Emoji）。
- **基础组件原语千级数据性能与浮层宽度准入**：浮层定位 Hook 严禁编写缺少依赖数组的 `useLayoutEffect`（防展开悬停逐项触发全表同步布局重排与祖先链 `getComputedStyle`）；`Combobox` 多选检索须预计算归一化索引、用 `Set` 做 `O(1)` 判选并将内存全量匹配与 DOM 单次渲染上限（`80–120` 项渐进展开）解耦；`Checkbox` 等高频行图标须用纯静态内联 SVG，禁走 `React.Suspense` 异步懒加载图标或逐行 `drop-shadow` 滤镜；`DataTable` 列宽拖拽改在 `pointerup` 松手时写一次 `localStorage`；`Dialog` 网格容器必带 `grid-cols-[minmax(0,1fr)]` 与 `max-h-[90dvh] overflow-y-auto` 防长文本撑爆。

已有前端吸收这些做法时，只在授权范围内用该项目自己的组件和令牌实现等价效果，不引入 fuyun-ui 依赖、不复制其样式文件，也不因此整站换风格。

## 授权与许可

`fuyunnat/fuyun-ui` 为用户自有私有 GitHub 仓库（2026-12-18 用户创建并授权替代原 `MoeAgent/mc-ui` 作为本技能无前端项目的默认脚手架，记录于 `source-policy.md`）。仓库默认设为 `private`，未经用户明确同意不得将其公开上传至第三方公共仓库；分发包含 `pulsoicon-react` 的构建产物或源码时，须按 ISC 许可证保留 `public/licenses/pulsoicon.txt`，其余第三方依赖遵循各自许可证。
