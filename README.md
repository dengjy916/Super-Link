# 超级纽带 (Super-Link) — 开发者交接文档

> **阅读对象**：后端开发工程师（前端生态新手友好）
> **最后更新**：2026-05-04

---

## 1. 项目概览

### 1.1 这是什么？

超级纽带 (Super-Link) 是一套**高校导学关系管理可视化大屏系统**。导师打开网页后，通过"一秒巡检"快速定位需要关注的学生，点击任意学生可下钻查看详情。

### 1.2 架构总览

```
┌─────────────────────────┐     HTTP JSON      ┌──────────────────────┐
│   前端 (Vue3 SPA)       │ ◄────────────────── │   后端 (Flask)        │
│   http://localhost:5173  │   GET /api/groups   │   http://127.0.0.1:5000│
│                         │   GET /api/students  │                       │
│   Vite 开发服务器        │   GET /api/students/ │   纯 JSON 文件读取     │
│   热更新 (HMR)           │       :id           │   零数据库依赖          │
└─────────────────────────┘                     └──────────────────────┘
```

- **前端**：Vue 3（`<script setup>` 语法）+ Vite 构建工具 + Tailwind CSS 样式 + ECharts 图表 + Pinia 状态管理 + Vue Router 路由
- **后端**：Python Flask，仅负责读取 `groups.json` 和 `students.json` 两个文件并作为 REST API 返回 JSON。**不做任何数据库连接，不做任何统计计算。**

### 1.3 核心设计理念

| 概念 | 说明 |
|------|------|
| **Bento Box（便当盒）** | 大屏采用 CSS Grid 网格布局，每个模块像便当格一样整齐排列：科研+毕设占上部大格，成绩/竞赛/就业占下部小格 |
| **一秒巡检** | 导师扫一眼即可通过颜色（红/黄/绿）和顶部滚动拦截带发现高危学生 |
| **数据渲染红线** | **学生的情绪状态（mood）必须使用定性文字标签**（如"焦虑""平稳""积极"），**严禁**使用百分制、数值打分、或任何形式的量化指标。这是项目硬性约束 |

### 1.4 技术栈速查

| 层 | 技术 | 版本/备注 |
|----|------|-----------|
| 前端框架 | Vue 3 | Composition API，`<script setup>` 语法 |
| 构建工具 | Vite | 开发端口 5173 |
| 样式 | Tailwind CSS v4 | `@tailwindcss/vite` 插件 |
| 图表 | ECharts 5 | 暗色主题 `'dark'` |
| 状态管理 | Pinia | 单一 Store (`mainStore`) |
| 路由 | Vue Router 4 | 懒加载路由组件 |
| HTTP 请求 | Axios | baseURL 指向 Flask 后端 |
| 后端框架 | Flask 3.x | 开发端口 5000 |
| 跨域 | Flask-CORS | 全开放 `CORS(app)` |

---

## 2. 快速启动指南

### 2.1 环境要求

- **Node.js** >= 18（前端）
- **Python** >= 3.9（后端，建议 3.11+）
- **终端**：Windows 下建议使用 Git Bash 或 PowerShell

### 2.2 后端启动（Flask）

```bash
# 1. 进入后端目录
cd backend

# 2. 创建 Python 虚拟环境（仅首次）
python -m venv venv

# 3. 激活虚拟环境
# Windows Git Bash / PowerShell:
source venv/Scripts/activate
# Windows CMD:
venv\Scripts\activate.bat

# 4. 安装依赖（仅首次）
pip install -r requirements.txt

# 5. 启动 Flask 服务
python app.py
```

启动成功后会看到：
```
 * Running on http://127.0.0.1:5000
```

**验证**：浏览器打开 `http://127.0.0.1:5000/api/groups`，应看到 JSON 数组。

### 2.3 前端启动（Vite + Vue3）

```bash
# 1. 进入前端目录
cd frontend

# 2. 安装依赖（仅首次）
npm install

# 3. 启动 Vite 开发服务器
npm run dev
```

启动成功后会看到：
```
VITE v8.x.x  ready in xxx ms
➜  Local:   http://localhost:5173/
```

**访问大屏**：浏览器打开 `http://localhost:5173`

> 注意：前端依赖后端 API，请确保后端先启动。

### 2.4 一键启动顺序

```
终端 1: cd backend  → source venv/Scripts/activate → python app.py
终端 2: cd frontend → npm run dev
浏览器: http://localhost:5173
```

---

## 3. 核心目录与文件导读

```
Super-Link/
│
├── CLAUDE.md                        # 项目开发规范（命名、红线等）
├── DEVELOPER_GUIDE.md               # ← 你正在读的这份文档
│
├── backend/                         # 【后端】Flask 数据服务
│   ├── requirements.txt             #   Python 依赖：flask, flask-cors
│   ├── app.py                       #   Flask 应用入口，3 个 API 路由
│   ├── groups.json                  #   团队级数据（4 个团队）
│   ├── students.json               #   个人级数据（15 名学生）
│   └── venv/                        #   Python 虚拟环境（git ignore）
│
└── frontend/                        # 【前端】Vue3 SPA
    ├── index.html                   #   HTML 入口，Vite 注入 <div id="app">
    ├── package.json                 #   npm 依赖清单
    ├── vite.config.js               #   Vite 配置：Vue 插件 + Tailwind + @ 别名
    │
    └── src/
        ├── main.js                  #   App 入口：创建 Vue 实例，注册 Pinia/Router
        ├── App.vue                  #   根组件：仅含 <router-view />
        ├── style.css                #   全局样式：Tailwind 入口 + 滚动条 + 跑马灯动画
        │
        ├── api/
        │   └── index.js             #   【重要】Axios 实例 + 3 个请求函数
        │
        ├── router/
        │   └── index.js             #   路由表：/ (大屏) + /student/:id (详情)
        │
        ├── store/
        │   └── mainStore.js         #   【核心】Pinia Store：数据 + 9 个 Getter + 2 个 Action
        │
        ├── utils/
        │   └── statusColors.js      #   颜色映射表：status_light / mood → Tailwind class
        │
        ├── views/
        │   ├── Dashboard.vue        #   主大屏页面：Bento Box 网格 + 顶部高危拦截带
        │   └── StudentProfile.vue   #   学生微观分析页：状态卡 + 沟通时间轴 + 干预区
        │
        └── components/
            └── dashboard/
                ├── ResearchBoard.vue     # 科研引航：左 Treemap + 右痛点列表
                ├── GraduationProgress.vue# 毕设引路：毕设学生列表 + 红色闪烁
                ├── GradesChart.vue       # 成绩掌舵：左柱状图 + 右高危名单
                ├── CompetitionBoard.vue  # 赛事破浪：竞赛组卡片 + 成员列表
                └── CareerChart.vue       # 职场指南针：左环形图 + 右去向名单
```

### 3.1 各目录给后端同事的详细解释

#### `api/index.js` — 前端与后端的桥梁

```js
const api = axios.create({
  baseURL: 'http://127.0.0.1:5000',  // ← 这是你的后端地址
  timeout: 5000,
})
```

前端所有数据请求都通过这 3 个函数发出：

| 函数 | 对应后端路由 | 用途 |
|------|-------------|------|
| `fetchGroups()` | `GET /api/groups` | 获取全量团队数据 |
| `fetchStudents()` | `GET /api/students` | 获取全量学生数据 |
| `fetchStudentById(id)` | `GET /api/students/:id` | 获取单个学生详情 |

> 如果后端地址变了（比如部署到服务器），只需改 `baseURL` 这一个地方。

#### `components/dashboard/` — 大屏五大核心模块

| 文件名 | 中文名 | 占大屏位置 | 数据来源（Store Getter） |
|--------|--------|------------|--------------------------|
| `ResearchBoard.vue` | 科研引航 | 左上大格 (4/6 宽 × 1/2 高) | `researchTreemapData` + `researchAlerts` |
| `GraduationProgress.vue` | 毕设引路 | 右上格 (2/6 宽 × 1/2 高) | `graduatingStudents` |
| `GradesChart.vue` | 成绩掌舵 | 左下格 (2/6 宽) | `gpaStats` + `academicAlerts` |
| `CompetitionBoard.vue` | 赛事破浪 | 中下格 (2/6 宽) | `competitionBoardData` |
| `CareerChart.vue` | 职场指南针 | 右下格 (2/6 宽) | `careerStats` + `careerDetails` |

#### `views/` — 页面级组件

| 路由 | 组件 | 说明 |
|------|------|------|
| `/` | `Dashboard.vue` | 主大屏，调用 `store.fetchAllData()` 一次性拉取全部数据 |
| `/student/:id` | `StudentProfile.vue` | 学生微观下钻，根据 URL 中的 `:id` 调用 `store.fetchStudentById(id)` |

---

## 4. 核心数据流转说明（重点必读）

### 4.1 Pinia 是什么？

Pinia 是 Vue 的状态管理库，你可以把它理解为**前端的内存数据库**。所有从后端 API 拉回来的 JSON 数据都存在 Pinia Store 里，Vue 组件只负责渲染，不直接处理数据。

```
后端 JSON ──axios──→ Pinia Store (mainStore.js) ──getter──→ Vue 组件渲染
                              │
                              ├── state.groups    (团队数组)
                              └── state.students  (学生数组)
```

### 4.2 前后端职责解耦（请务必理解）

作为后端工程师，你**只需要**做一件事：

> 提供两个干净的 JSON 数组：`GET /api/groups` 和 `GET /api/students`

**你不需要在后端做的事情：**
- 不需要按 `gpa_level` 分组统计
- 不需要计算红黄绿灯
- 不需要把学生嵌套进团队
- 不需要做任何聚合计算

**所有这些分组、过滤、统计、嵌套，全部由前端的 Pinia Getters 完成。** 这是故意设计的职责分离：后端负责"数据真实"，前端负责"视图逻辑"。

### 4.3 Getters 逻辑详解（前端如何消费你的 JSON）

以下是 `mainStore.js` 中所有 Getter 的详细解释。理解了这些，你就知道前端期望后端返回什么字段。

---

#### `globalAlerts` — 顶部高危拦截带
```js
// 逻辑：从 students 中筛出 status_light 为 'red' 或 'yellow' 的人
// 依赖字段：students[].status_light
// 渲染位置：Dashboard.vue 顶部滚动条，红色/黄色胶囊标签
// 显示内容：学生姓名 + difficulty（具体困难）
```

#### `researchTreemapData` — 科研 Treemap 树图
```js
// 逻辑：筛出 research_phase 不为 null 的学生，按 group_name 分组
// 依赖字段：students[].research_phase, students[].group_name,
//           students[].student_name, students[].status_light
// 渲染位置：ResearchBoard.vue 左侧 ECharts 矩形树图
// 输出形状：
//   [{ name: '大模型底层组', children: [
//     { name: '王博', value: 1, itemStyle: { color: '#ef4444' } }
//   ]}]
```

#### `researchAlerts` — 科研痛点列表
```js
// 逻辑：取 groups 中 group_type === '科研' 的组，
//       匹配属于该组的学生，筛出 difficulty !== '无' 且红/黄灯的学生
// 依赖字段：groups[].group_type, groups[].overall_difficulty
//           students[].group_name, students[].difficulty, students[].status_light
// 渲染位置：ResearchBoard.vue 右侧滚动列表
```

#### `graduatingStudents` — 毕设学生列表
```js
// 逻辑：筛出 graduation_milestone !== null 的学生
// 依赖字段：students[].graduation_milestone, students[].thesis_status
// 渲染位置：GraduationProgress.vue
// 特殊逻辑：thesis_status 包含"需指导"或"延期高危"时，显示红色闪烁指示器
```

#### `gpaStats` — 成绩等级统计
```js
// 逻辑：按 gpa_level 统计各等级人数 → { '学分预警': 1, '及格': 2, ... }
// 依赖字段：students[].gpa_level
// 渲染位置：GradesChart.vue 左侧 ECharts 柱状图
```

#### `academicAlerts` — 学业高危名单
```js
// 逻辑：筛出 gpa_level 为 '学分预警' 或 '及格' 的学生
// 依赖字段：students[].gpa_level, students[].student_name, students[].student_id
// 渲染位置：GradesChart.vue 右侧名单，可点击下钻
```

#### `competitionBoardData` — 竞赛看板
```js
// 逻辑：取 groups 中 group_type === '竞赛' 的组，通过 group_name 匹配学生
// 依赖字段：groups[].group_type, groups[].group_name
//           students[].group_name（用于 JOIN 匹配）
// 渲染位置：CompetitionBoard.vue
// 输出形状：
//   [{ group_name: '挑战杯省赛组', overall_task: '...', members: [
//     { student_name: '刘赛', ongoing_task: '...', status_light: 'yellow' }
//   ]}]
```

#### `careerStats` — 就业去向统计
```js
// 逻辑：按 career_intention 统计人数 → { '考研': 2, '保研': 2, ... }
// 依赖字段：students[].career_intention
// 渲染位置：CareerChart.vue 左侧 ECharts 环形图
```

#### `careerDetails` — 就业去向明细
```js
// 逻辑：按 career_intention 分组，每组列出学生 id + name + status_light
// 依赖字段：students[].career_intention, students[].student_name, students[].student_id
// 渲染位置：CareerChart.vue 右侧去向名单，可点击下钻
```

---

## 5. API 接口契约约定

### 5.1 基础信息

| 项目 | 值 |
|------|-----|
| 后端地址 | `http://127.0.0.1:5000` |
| CORS | 全开放（`Access-Control-Allow-Origin: *`） |
| 数据格式 | 全部 `Content-Type: application/json` |
| 字符编码 | UTF-8 |

### 5.2 `GET /api/groups` — 团队数据

**期望返回**：团队对象数组（当前 4 个团队）

```json
[
  {
    "group_id": "g01",
    "group_name": "大模型底层组",
    "group_type": "科研",
    "overall_task": "搭建并跑通自回归模型底层逻辑",
    "overall_difficulty": "算力节点排队严重导致整体延期",
    "status_light": "yellow"
  }
]
```

**字段约定**：

| 字段 | 类型 | 必填 | 说明 |
|------|------|------|------|
| `group_id` | string | 是 | 团队唯一标识，格式 `g` + 数字 |
| `group_name` | string | 是 | 团队名称，**必须与 students 中的 `group_name` 一致才能关联** |
| `group_type` | string | 是 | 团队类型，当前支持：`"科研"` / `"竞赛"`。前端据此分流到不同模块 |
| `overall_task` | string | 是 | 团队当前核心任务描述 |
| `overall_difficulty` | string | 是 | 团队整体痛点。填 `"无"` 表示无痛点，其他值表示有痛点 |
| `status_light` | string | 是 | 团队状态灯：`"green"` / `"yellow"` / `"red"` |

### 5.3 `GET /api/students` — 学生数据

**期望返回**：学生对象数组（当前 15 名学生）

```json
[
  {
    "student_id": "ou_phd_01",
    "student_name": "王博",
    "student_type": "博士生",
    "group_name": "大模型底层组",
    "status_light": "red",
    "mood": "重度焦虑",
    "ongoing_task": "自回归模型实验论证",
    "difficulty": "实验代码复现失败",
    "need_teacher_help": "急需排查计算图逻辑",
    "research_phase": "实验论证",
    "graduation_milestone": null,
    "thesis_status": null,
    "gpa_level": null,
    "career_intention": null,
    "message": [
      { "message_source": "group", "recode_date": "2026-05-01" }
    ]
  }
]
```

**字段约定**：

| 字段 | 类型 | 必填 | 说明 |
|------|------|------|------|
| `student_id` | string | 是 | 学生唯一标识，用于路由 `/student/:id` 和 API 查询 |
| `student_name` | string | 是 | 学生姓名 |
| `student_type` | string | 是 | 学段：`"博士生"` / `"硕士生"` / `"本科生"` |
| `group_name` | string | 是 | 所属群组名，**必须与 groups.json 中的 group_name 一致** |
| `status_light` | string | 是 | 学生综合状态灯：`"green"` / `"yellow"` / `"red"` |
| `mood` | string | 是 | **心理状态定性标签**，只能用文字，禁止数字。当前枚举值见下方 mood 枚举表 |
| `ongoing_task` | string | 是 | 当前正在进行的任务 |
| `difficulty` | string | 是 | 具体困难描述，无困难填 `"无"` |
| `need_teacher_help` | string/null | 否 | 需要导师帮助的内容，填 `"无"` 或 `null` 表示无需干预 |
| `research_phase` | string/null | 否 | 科研阶段，非科研类学生填 `null`。当前枚举：`"文献调研"` / `"实验论证"` / `"论文撰写"` |
| `graduation_milestone` | string/null | 否 | 毕设里程碑，非毕设阶段学生填 `null`。如：`"论文初稿"` / `"中期检查"` |
| `thesis_status` | string/null | 否 | 论文学位状态。含 `"需指导"` 或 `"延期高危"` 会触发红色闪烁 |
| `gpa_level` | string/null | 否 | 成绩等级。当前枚举：`"优秀"` / `"良好"` / `"及格"` / `"学分预警"`。`"学分预警"`和`"及格"`会进入右侧高危名单 |
| `career_intention` | string/null | 否 | 毕业去向意向。当前枚举：`"考研"` / `"保研"` / `"工作"` / `"考公"` / `"留学"` / `"未定"`。`null` 不计入环形图 |
| `message` | array | 是 | 沟通记录数组，可为空数组 `[]` |
| `message[].message_source` | string | - | `"group"` (组会沟通) 或 `"private"` (导师私聊) |
| `message[].recode_date` | string | - | 沟通日期，格式 `YYYY-MM-DD` |

**mood（心理状态）当前枚举值**：

| 枚举值 | 显示颜色 | 典型场景 |
|--------|---------|---------|
| `"积极"` | 绿色 | 状态良好 |
| `"平稳"` | 蓝色 | 正常状态 |
| `"专注"` | 蓝色 | 投入科研 |
| `"焦虑"` | 黄色 | 有压力 |
| `"烦躁"` | 黄色 | 情绪波动 |
| `"畏难"` | 橙色 | 遇到困难退缩 |
| `"逃避"` | 红色 | 长期无进展 |
| `"迷茫"` | 橙色 | 方向不明确 |
| `"重度焦虑"` | 深红 | 需紧急心理干预 |
| `"焦急"` | 黄色 | 时间紧迫感 |
| `"缺乏正反馈"` | 黄色 | 连续受挫 |

### 5.4 `GET /api/students/:student_id` — 单个学生详情

**示例**：`GET /api/students/ou_phd_01`

返回与 `GET /api/students` 数组中对应条目完全相同的单个 JSON 对象。

**未找到时**返回：
```json
{ "error": "Student not found" }
```
HTTP 状态码 404。

---

## 6. 关键设计决策与约束

### 6.1 为什么 Pinia Store Getter 做聚合？

Vue 组件中**禁止**直接写 `filter()` / `reduce()` 处理原始数据。所有数据聚合逻辑必须在 `mainStore.js` 的 getters 中完成。原因是：

1. 后端同事只需要提供干净平铺的 JSON，无需关心前端怎么分组
2. 多个组件共用同一 getter，避免重复计算
3. 如果将来换成真实数据库，只需要改 Store 的 actions（API 调用），getters 逻辑不变

### 6.2 ECharts 内存管理

每个包含图表的组件必须遵守：
- `onMounted`：`echarts.init(dom, 'dark')` → `setOption` → `addEventListener('resize', handler)`
- `onUnmounted`：`removeEventListener` → `chartInstance.dispose()` → `chartInstance = null`

**如果忘记 `dispose()`，每次切换页面会泄漏一个 ECharts 实例，多次切换后浏览器内存暴涨。** 当前 3 个图表组件（ResearchBoard、GradesChart、CareerChart）均已正确实现。

### 6.3 文件命名规范

| 类型 | 规则 | 示例 |
|------|------|------|
| Vue 组件 | PascalCase（大驼峰） | `ResearchBoard.vue` |
| JS 工具/API 文件 | camelCase（小驼峰） | `statusColors.js`, `mainStore.js` |
| JSON 数据文件 | camelCase | `students.json` |

### 6.4 代码行数限制

单个 Vue 组件不超过 200 行。如果超出，需要拆分子组件。当前所有组件均在限制内（最大 `StudentProfile.vue` ~182 行）。

### 6.5 组件拆分原则

`components/dashboard/` 下的 5 个组件按**业务领域**拆分（科研、毕设、成绩、竞赛、就业），而非按 UI 模式拆分。这样后端同事改某个业务逻辑时只需定位一个文件。

---

## 7. 常见问题

### Q1：后端返回新字段，前端需要改哪里？

1. 如果新字段只是展示用：在对应的 Vue 组件模板中加一行渲染即可
2. 如果新字段要参与分组/过滤：在 `mainStore.js` 对应的 getter 中加入逻辑
3. 如果新字段需要颜色映射：在 `utils/statusColors.js` 中添加映射表

### Q2：如何新增一个团队类型（如 "实习"）？

1. 后端：在 `groups.json` 中设置 `"group_type": "实习"`
2. 前端 Store：新增对应的 getter（如 `internshipBoardData`），参照 `competitionBoardData` 的模式
3. 前端大屏：在 `Dashboard.vue` 的 Bento Grid 中新增一格，引入新组件
4. 前端组件：创建 `components/dashboard/InternshipBoard.vue`

### Q3：前端怎么知道请求失败了？

打开浏览器开发者工具（F12）→ Network 标签，刷新页面，可以看到所有 API 请求的状态码和耗时。如果后端没启动，会看到红色的 `(failed)` 请求，页面会显示"数据加载失败"。

### Q4：`npm run build` 的 chunk 大小警告要不要管？

当前 ECharts 打包在 Dashboard chunk 中约 1.1MB，属于正常范围。这个警告不影响功能，生产环境有 gzip 压缩后约 370KB。如果将来需要优化，可以把 ECharts 按需引入。

---

## 8. 当前数据概况

| 数据 | 数量 | 明细 |
|------|------|------|
| 团队 | 4 组 | 大模型底层组 (yellow)、类脑计算组 (green)、超级纽带竞赛组 (green)、挑战杯省赛组 (red) |
| 学生 | 15 人 | 博士生 3、硕士生 3、本科生 9 |
| 红灯学生 | 4 人 | 王博、林硕、赵本、周毕 |
| 黄灯学生 | 5 人 | 刘论、李硕、张研、钱绩、刘赛 |
| 绿灯学生 | 6 人 | 陈博、陈科、吴优、郭商、孙研、郑面 |
| 学业高危 | 3 人 | 赵本(学分预警)、钱绩(及格)、周毕(及格) |
| 毕设学生 | 2 人 | 李硕(需指导)、周毕(延期高危) |
| 迷茫期学生 | 2 人 | 赵本(未定)、钱绩(未定) |

---

> 文档到此结束。如有疑问，请对照代码中 `mainStore.js` 的 getter 注释和各个 `.vue` 组件的模板部分阅读。前端代码刻意保持简洁（最大文件 182 行），适合新手阅读理解。
