## 1. 沟通与交互规范 (Communication Protocol)
* **默认语言**：必须使用**中文（简体）**与我进行所有对话、代码注释编写以及文档生成。
* **分步执行**：面对多步骤的复杂架构任务，请主动拆解为若干阶段。
* **自我纠错**：遇到运行报错或依赖冲突时，请先自行阅读错误日志分析原因，再给出明确的修复方案。

## 2. 项目背景与核心理念 (Project Context)
* **项目名称**：超级纽带 (Super-Link) 全周期导学关系智能管理系统。
* **业务场景**：服务于高校导师团队，管理几十名本、硕、博学生的科研、毕设、学业、竞赛与就业去向。
* **设计哲学**：
  * **一秒巡检 (One-Second Inspection)**：导师大屏必须视觉降噪，采用 Bento Box（便当盒）网格布局，通过色彩（红黄绿）快速定位异常。
  * **无痕化定性关怀**：拒绝冰冷的量化考评，保留导学关系的人文温度。

## 3. 技术栈边界 (Tech Stack)
* **前端**：Vue3 (严格使用 `<script setup>` 组合式 API) + Vite + Vue Router 4 + Pinia + Tailwind CSS + ECharts。
* **后端**：Python 3.x + Flask + Flask-CORS。当前阶段仅提供本地 JSON 数据的读取接口。
* **技术规避**：前端不引入 Element Plus 等重型 UI 库（纯靠 Tailwind 和原生组件）；后端保持极简。

## 4. ? 核心开发红线（绝对不可违背的规则）
1. **情感呈现去量化**：所有涉及学生情绪（`mood`）、状态的展示，**必须**使用定性文字标签（如：焦虑、平稳、积极）配合底色呈现，**严禁出现任何形式的百分制、数值化或打分机制**。
2. **数据库禁区**：在目前的前后端联调阶段，只允许读取本地 `data.json` 或 `groups.json`，不要试图配置任何 SQL 或 NoSQL 数据库连接。
3. **ECharts 内存管理**：所有包含 ECharts 图表的 Vue 组件，必须在 `onMounted` 中监听窗口 `resize` 响应，且**必须在 `onUnmounted` 钩子中调用 `chartInstance.dispose()` 销毁实例**，防止大屏长时间挂载导致内存泄漏。
4. **数据流转隔离**：API 请求和数据聚合逻辑（如使用 `reduce` / `filter` 进行的分组统计）必须全部沉淀在 Pinia Store 的 `actions` 和 `getters` 中。Vue 组件只负责订阅状态和渲染，严禁在 `.vue` 文件中写重度的数据清洗逻辑。

## 5. 代码风格规范 (Code Style)
* **命名规范**：组件文件使用大驼峰（`DashboardBoard.vue`），变量/函数使用小驼峰（`fetchStudents`），CSS 类名尽量遵循 Tailwind 原子类组合。
* **组件拆分**：超过 200 行的 Vue 文件必须考虑拆分子组件。大屏模块必须拆分为独立的图表组件（如 `ResearchBoard.vue`, `CareerChart.vue`）。
* **注释要求**：关键的数据处理 Getters 和复杂的 ECharts 配置项（`option`）必须附带简练的中文说明。