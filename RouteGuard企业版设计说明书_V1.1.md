# RouteGuard 企业版设计说明书

> 文档编号：RG-DESIGN-2026-0531
> 版本：V1.1
> 编制人：师弟
> 日期：2026-05-31
> 状态：更新版（已根据架构审核意见修订）

---

## 变更记录

| 版本  | 日期       | 变更内容                                            | 变更原因               |
| ---- | -------- | ----------------------------------------------- | ------------------ |
| V1.1 | 2026-05-31 | 统一 API 路径前缀为 `/api/rg/audit`                    | 架构审核意见：统一 API 路径    |
| V1.1 | 2026-05-31 | 补充 `scan_run` 表字段变更（status/processed_count等）    | 架构审核意见：完善数据库变更设计 |
| V1.1 | 2026-05-31 | 细化域内稽核 API（7.7.1-7.7.6）完整定义                  | 架构审核意见：补充 API 详情    |
| V1.1 | 2026-05-31 | 新增路由对象管理 API（7.7.7）完整定义                    | 架构审核意见：补充功能设计     |
| V1.1 | 2026-05-31 | 新增设备详情页面设计（3.8节）                          | 需求确认：保留配置高亮功能      |
| V1.1 | 2026-05-31 | 补充 API 错误码和超时配置说明                           | 架构审核意见：完善 API 设计    |
| V1.1 | 2026-05-31 | 工作量估算调整：前端增加设备详情 3d，总工期保持 5 周           | 需求变更               |

---

## 一、项目概述

### 1.1 背景

RouteGuard 现有实现为"纯静态 HTML + Python 离线分析"工具（`file://` 即可运行），架构轻量、交付快，但无法满足企业级需求（多用户、权限控制、历史版本管理、企业集成）。

OOB NMS 采用了 Vue + Spring Boot 企业架构，具备完整的分层结构和扩展性，是本次移植的参照标杆。

### 1.2 移植目标

在保留 RouteGuard 全部分析能力（规则引擎、拓扑生成）的前提下，将其从"单兵工具"升级为"企业平台"，技术架构向 OOB NMS 靠拢，同时保留路由拓扑的 Twaver 实现。

---

## 二、技术架构设计

### 2.1 整体架构

```
┌──────────────────────────────────────────────────────────────┐
│                      Vue 3 前端（routeguard-view）             │
│  ┌─────────┐ ┌─────────┐ ┌─────────┐ ┌─────────┐ ┌─────────┐│
│  │Dashboard│ │ 单机稽核  │ │ 互联稽核  │ │ 域内稽核  │ │Topology ││
│  │(看板)   │ │(Devices) │ │ (Links)  │ │(Domain)  │ │(Twaver) ││
│  └────┬────┘ └────┬────┘ └────┬────┘ └────┬────┘ └────┬────┘│
└───────┼───────────┼───────────┼───────────┼───────────┼────────┘
        │           │           │           │           │
        └───────────┴───────────┴────HTTP REST API─────┴────────┘
                            ↓
┌──────────────────────────────────────────────────────────────┐
│              Spring Boot 后端（Java / routeguard-api）         │
│  ┌──────────────┐ ┌──────────────┐ ┌──────────────┐           │
│  │DeviceController│ │AuditController│ │TopologyController│      │
│  │ScanController  │ │LinkController  │ │DomainController│      │
│  └───────┬──────┘ └───────┬──────┘ └───────┬──────┘           │
│          │               │               │                    │
│  ┌───────┴───────────────┴───────────────┴─────────┐          │
│  │              Service Layer                        │          │
│  │  DeviceService / AuditService / TopologyService  │          │
│  │  DomainService / LinkService / RulesService       │          │
│  └───────────────────────┬───────────────────────────┘          │
│                          │                                      │
│  ┌───────────────────────┴───────────────────────────┐          │
│  │              分析脚本（Python，子进程调用）          │          │
│  │  analyze_configs.py / rule_engine.py              │          │
│  └───────────────────────────────────────────────────┘          │
└───────────────────────────────────────────────────────────────┘
                            │
                ┌───────────┴───────────┐
                │      MySQL 8.0+       │
                │  cm_res_routeguard_*  │
                │ （17张表，移植自原DB）│
                └───────────────────────┘
```

### 2.2 前端技术选型

| 项    | 选择                      | 说明                                                  |
| ---- | ----------------------- | ----------------------------------------------------- |
| 框架   | Vue 3 + Composition API | 升级自 OOB NMS 的 Vue 2                               |
| UI 库 | Element Plus            | ElementUI 的 Vue 3 版本                              |
| 路由   | Vue Router 4            | 页面路由管理                                          |
| 状态   | Pinia                   | 替换 Vuex，更现代                                     |
| 图表   | ECharts 5               | 继承自 RouteGuard 原生 JS                             |
| 拓扑   | Twaver                  | **保留原 topology.html 完整实现**，封装为 Vue 组件    |
| HTTP | Axios                   | 与后端通信                                            |
| 构建   | Vite                    | 替代 @vue/cli，提升开发体验                           |

### 2.3 后端技术选型

| 项      | 选择            | 说明                                          |
| ------ | ------------- | ------------------------------------------- |
| 框架     | Spring Boot 3 | 标准 Spring Boot 框架，不依赖特定内部框架        |
| 语言     | Java 17+      | 升级自 OOB NMS 的 Java 8                      |
| 数据库    | MySQL 8.0+    | 沿用 RouteGuard 原 schema（17张表）           |
| ORM    | MyBatis Plus  | 加速 CRUD                                    |
| 规则配置   | YAML          | 沿用 scripts/rules/consistency.yaml，Java 解析 |
| 分析引擎   | Python 子进程   | 复用 analyze_configs.py，通过 ProcessBuilder 调用 |
| API 风格 | RESTful JSON  | 统一响应 { code, data, message }              |

### 2.4 核心 API 设计

#### 2.4.1 设备与扫描

```
POST   /api/rg/audit/devices/list           # 设备列表（分页 + 筛选）
GET    /api/rg/audit/devices/{deviceId}     # 设备详情（含配置全文）
POST   /api/rg/audit/devices/upload         # 上传配置文件（多文件）
POST   /api/rg/audit/devices/delete         # 删除设备
POST   /api/rg/audit/devices/route-objects  # 路由对象列表
POST   /api/rg/audit/scans/list             # 扫描批次列表
POST   /api/rg/audit/scans                  # 触发一次扫描分析
GET    /api/rg/audit/scans/{scanRunId}      # 扫描批次详情
GET    /api/rg/audit/scans/latest           # 最新批次（看板数据入口）
GET    /api/rg/audit/scans/{scanRunId}/progress  # 扫描进度查询
```

#### 2.4.2 稽核数据

```
POST   /api/rg/audit/summary             # 看板汇总（severity/by_rule/by_device/风险态势）
POST   /api/rg/audit/findings/list       # finding 列表（分页 + 多维筛选）
GET    /api/rg/audit/findings/{id}       # 某条 finding 详情（包含 evidence）
POST   /api/rg/audit/rules/list          # 规则定义列表
POST   /api/rg/audit/rules/config        # 启用/停用某条规则
GET    /api/rg/audit/rules/{ruleId}/examples # 规则配置示例
PUT    /api/rg/audit/rules/{ruleId}      # 规则编辑
```

#### 2.4.3 链路与拓扑

```
POST   /api/rg/audit/links/list          # 链路列表（含一致性稽核结果）
GET    /api/rg/audit/links/{linkId}      # 链路详情
POST   /api/rg/audit/links/adjacency     # 设备邻接关系
POST   /api/rg/audit/topology            # 拓扑数据（nodes/edges/redistributionEdges）
POST   /api/rg/audit/topology/nodes      # 仅节点（支持按设备筛选）
POST   /api/rg/audit/topology/edges      # 仅边
```

#### 2.4.4 域内稽核

```
POST   /api/rg/audit/domain/process-comparison  # IGP进程参数对比数据
POST   /api/rg/audit/domain/mutual-relations    # 进程互引关系
POST   /api/rg/audit/domain/redistribution-flow # 全网重分发流向
POST   /api/rg/audit/domain/overview            # 域内总览
POST   /api/rg/audit/domain/ospf-architecture   # OSPF架构
POST   /api/rg/audit/domain/vpn-inference       # VPN承载推断
```

### 2.5 数据库设计

沿用 RouteGuard 现有 17 张表（scripts/db/schema.sql），数据库命名空间 `res_rg`，不做修改。

| 序号  | 表名                                | 说明                    |
| --- | --------------------------------- | --------------------- |
| 1   | cm_res_routeguard_scan_run        | 扫描批次                 |
| 2   | cm_res_routeguard_scan_blob       | 整块数据（manifest/topology/links/findings） |
| 3   | cm_res_routeguard_device          | 设备主数据                |
| 4   | cm_res_routeguard_device_config   | 配置全文（JSON）            |
| 5   | cm_res_routeguard_igp_process     | IGP 进程节点（拓扑节点来源）      |
| 6   | cm_res_routeguard_link            | 互联链路                 |
| 7   | cm_res_routeguard_finding         | 稽核问题                 |
| 8   | cm_res_routeguard_finding_state   | 问题老化状态               |
| 9   | cm_res_routeguard_scan_history    | 历史趋势                 |
| 10  | cm_res_routeguard_rule_definition | 规则定义（35条）            |
| 11  | cm_res_routeguard_rule_example    | 规则示例                 |
| 12  | cm_res_routeguard_rule_config     | 规则启停配置               |
| 13  | cm_res_routeguard_finding_status  | 处置状态                 |
| 14  | cm_res_routeguard_app_kv          | 通用键值                 |
| 15  | cm_res_routeguard_sim_plan        | 仿真预案（历史保留，不做新开发）     |
| 16  | cm_res_routeguard_sim_plan_device | 仿真预案设备（历史保留）         |
| 17  | cm_res_routeguard_sim_result      | 仿真结果（历史保留）           |

#### 2.5.1 扫描批次表字段变更

`cm_res_routeguard_scan_run` 表新增字段以支持进度跟踪：

```sql
ALTER TABLE cm_res_routeguard_scan_run
  ADD COLUMN status VARCHAR(20) DEFAULT 'RUNNING' COMMENT '扫描状态：PENDING/RUNNING/COMPLETED/FAILED/PARTIAL_SUCCESS';

ALTER TABLE cm_res_routeguard_scan_run
  ADD COLUMN processed_count INT DEFAULT 0 COMMENT '已处理设备数';

ALTER TABLE cm_res_routeguard_scan_run
  ADD COLUMN total_count INT DEFAULT 0 COMMENT '总设备数';

ALTER TABLE cm_res_routeguard_scan_run
  ADD COLUMN started_at DATETIME COMMENT '扫描开始时间';

ALTER TABLE cm_res_routeguard_scan_run
  ADD COLUMN completed_at DATETIME COMMENT '扫描完成时间';

ALTER TABLE cm_res_routeguard_scan_run
  ADD COLUMN error_message TEXT COMMENT '错误信息（失败时记录）';
```

**状态流转**：
```
PENDING → RUNNING → COMPLETED
                   ↘ FAILED
                   ↘ PARTIAL_SUCCESS（部分设备失败）
```

---

## 三、页面设计

### 3.1 页面清单

| 页面     | 路由          | 对应原文件   | 说明                     |
| ------ | ----------- | -------- | ---------------------- |
| 稽核看板   | /dashboard  | dashboard.html | 核心指标聚合 + 风险态势 + 今日处置  |
| 单机稽核   | /devices    | index.html | 稽核结果 + 路由对象管理（2个标签页） |
| 互联稽核   | /links      | links.html | 邻居列表 + 设备邻接关系（2个标签页）|
| 域内稽核   | /domain     | igp.html  | 全域对比+进程互引+重分发流向+总览+OSPF+VPN（6个标签页）|
| 路由拓扑   | /topology   | topology.html | Twaver 拓扑，保留原完整实现    |
| 稽核规则   | /rules      | rules.html | 规则分类展示 + 配置示例 + 编辑   |
| 设备详情   | /devices/:id | detail.html | 配置全文 + 路由分析语法高亮 |

### 3.2 稽核看板页面设计

#### 页面结构

```
┌───────────────────────────────────────────────────────────────┐
│  顶栏：[地市筛选] [导出报告]                                    │
├───────────────────────────────────────────────────────────────┤
│  总风险态势卡片（3列）                                          │
│  ┌──────────┐ ┌──────────┐ ┌──────────┐                      │
│  │ 单机稽核   │ │ 互联稽核   │ │ 域内稽核   │                      │
│  │ 风险评分   │ │ 风险评分   │ │ 风险评分   │                      │
│  └──────────┘ └──────────┘ └──────────┘                      │
├───────────────────────────────────────────────────────────────┤
│  高风险设备 Top 6（卡片式，3×2布局）                             │
├───────────────────────────────────────────────────────────────┤
│  ┌──────────────────┐ ┌──────────────────┐                   │
│  │ 严重度分布甜甜圈图  │ │ 规则触发排名柱状图  │                   │
│  └──────────────────┘ └──────────────────┘                   │
├───────────────────────────────────────────────────────────────┤
│  风险趋势 + 老化分布 + 最老问题列表                              │
├───────────────────────────────────────────────────────────────┤
│  批次对比（新增 vs 已修复）                                      │
├───────────────────────────────────────────────────────────────┤
│  关键风险信号列表                                               │
├───────────────────────────────────────────────────────────────┤
│  今日处置队列（严重度Tab + 分页）                                │
└───────────────────────────────────────────────────────────────┘
```

#### 组件说明

- **风险态势卡片**：可点击跳转到对应稽核页面
- **高风险设备卡片**：带风险评分圆形进度环、厂商标签、告警标签
- **图表区域**：使用 ECharts 5 实现
- **今日处置队列**：使用 Element Plus Tabs + Table + Pagination

### 3.3 单机稽核页面设计

#### 标签页结构

```
┌─────────────────────────────────────────────────┐
│  标签页1: 稽核结果  │  标签页2: 路由对象管理  │
├─────────────────────────────────────────────────┤
│  ┌─────────────────────────────────────────┐  │
│  │ 筛选：[区域][角色][告警级别]  [卡片/表格]│  │
│  └─────────────────────────────────────────┘  │
│  ┌────────────┐ ┌────────────┐ ┌──────────┐│
│  │ 设备卡片1  │ │ 设备卡片2  │ │ ...      ││
│  └────────────┘ └────────────┘ └──────────┘│
│  (卡片包含：风险评分、厂商、告警标签、接口数)    │
└─────────────────────────────────────────────────┘
```

#### 组件说明

- **设备卡片**：参考 index.html 实现，保留原视觉风格
- **视图切换**：卡片视图 / 表格视图
- **路由对象管理**：新增标签页，展示路由对象列表

### 3.4 互联稽核页面设计

#### 标签页结构

```
┌─────────────────────────────────────────────────┐
│  标签页1: 邻居列表  │  标签页2: 设备邻接关系  │
├─────────────────────────────────────────────────┤
│  ┌─────────────────────────────────────────┐  │
│  │ 筛选：[风险等级][跨进程]                 │  │
│  └─────────────────────────────────────────┘  │
│  ┌─────────────────────────────────────────┐  │
│  │ 邻居列表（表格）                          │  │
│  │ - 状态标签（已建/异常/跨进程/单端）       │  │
│  │ - 一致性字段（高亮不一致项）             │  │
│  └─────────────────────────────────────────┘  │
└─────────────────────────────────────────────────┘
```

### 3.5 域内稽核页面设计（新增）

#### 标签页结构

```
┌────────────────────────────────────────────────────────────┐
│ 标签1:全域对比 │ 标签2:进程互引 │ 标签3:重分发流向 │ [更多▼]│
├────────────────────────────────────────────────────────────┤
│  [总览] [OSPF架构] [VPN承载推断] (隐藏标签)                 │
├────────────────────────────────────────────────────────────┤
│                                                             │
│  当前激活标签页内容                                          │
│                                                             │
└────────────────────────────────────────────────────────────┘
```

#### 标签页详细设计

**标签页1：全域对比**
- 三种视图切换：
  - 参数横展视图（参数为行，进程为列）
  - 进程纵列视图（进程为行，参数为列）
  - 取值直方图视图（参数值分布可视化）
- 参数一致性高亮（不同值用红色标记）

**标签页2：进程互引关系**
- 关系图可视化（节点=进程，边=import/export关系）
- 防环状态标识（是否有tag防环）
- 详情抽屉（点击边查看重分发策略）

**标签页3：全网重分发流向**
- 流式边展示
- 筛选：状态（正常/异常）、协议（ISIS/OSPF）
- 分组：按设备/按区域

**标签页4-6：隐藏标签**
- 总览：设备/进程统计
- OSPF架构：Area展示、ABR/ASBR标识
- VPN承载推断：VPN承载链路

### 3.6 路由拓扑页面设计（Twaver保留）

#### 页面结构

```
┌─────────────────────────────────────────────────────────────┐
│ 场景切换：[Overview] [Adjacency] [Mutual] [Redist] [VPN] [Risk]│
├──────────┬──────────────────────────────────────────────────┤
│          │                                                  │
│ 左侧资源  │              Twaver 拓扑画布                      │
│ 面板(折叠)│                                                  │
│          │  ┌───────────────┐                               │
│ - 统计信息 │  │ 图层控制      │                               │
│ - 风险列表 │  │ - 节点显示    │                               │
│          │  │ - 边显示      │                               │
│          │  │ - 密度切换    │                               │
│          │  └───────────────┘                               │
│          │                                                  │
└──────────┴──────────────────────────────────────────────────┘
```

#### Twaver保留原则

`topology.html` 已包含完整的 Twaver 实现，必须**原样保留**：

- **6个场景视图**：overview/adjacency/mutual/redistribution/vpn/risk
- **图层控制**：可选显示/隐藏不同图层
- **密度控制**：simple/analysis模式切换
- **左侧资源面板**：可折叠的资源面板，包含统计信息、风险列表等
- **节点渲染**：每个 IGP 进程一个节点，设备名+进程标签
- **边渲染**：普通链路（绿色实线）/ 跨进程链路（红色虚线）
- **双向环路对**：紫色双向箭头
- **重分发边**：蓝色箭头，含 apply_tags 标注
- **交互**：节点点击查看进程详情，边点击查看链路一致性

**移植方式**：将该 HTML 中的 Twaver 初始化代码封装为 `<TopologyGraph />` Vue 组件，通过 Axios 获取 `/api/rg/topology` 数据后渲染。Twaver 原有样式和交互逻辑**原样保留，不做修改**。

### 3.7 稽核规则页面设计

#### 页面结构

```
┌──────────────────────────────────────────────────────────────┐
│  统计信息：总规则数 | 已启用 | 当前触发 | [协议筛选：全部/ISIS/OSPF]│
├──────────────────────────────────────────────────────────────┤
│  ┌─────────────────────────────────────────────────────────┐ │
│  │ [单机规则分类]                                         │ │
│  │  - 规则列表（启用开关、ID、标题、严重度、触发次数）       │ │
│  └─────────────────────────────────────────────────────────┘ │
│  ┌─────────────────────────────────────────────────────────┐ │
│  │ [互联规则分类]                                         │ │
│  └─────────────────────────────────────────────────────────┘ │
│  ┌─────────────────────────────────────────────────────────┐ │
│  │ [域内规则分类]                                         │ │
│  └─────────────────────────────────────────────────────────┘ │
└──────────────────────────────────────────────────────────────┘
```

#### 功能说明

- **分类展示**：按单机/互联/域内分组
- **配置示例**：点击规则弹窗显示"正确配置" vs "错误配置"
- **规则编辑**：支持自定义规则和修改现有规则

### 3.8 设备详情页面设计

#### 页面结构

```
┌─────────────────────────────────────────────────────────────────┐
│  顶栏：[设备名称] [风险评分: 75] [返回]                            │
├──────────────────────────────────┬──────────────────────────────┤
│                                  │                              │
│  配置正文区域                      │  侧栏摘要                    │
│  ┌────────────────────────────┐  │  ┌────────────────────────┐  │
│  │ 行号 │ 配置内容            │  │  │ 设备信息               │  │
│  │ 1   │ # Huawei VRP        │  │  │ 厂商：华为             │  │
│  │ 2   │ # Version 8.190     │  │  │ 风险评分：75           │  │
│  │ 3   │ #                   │  │  │ 问题数：16             │  │
│  │ ... │ ...                 │  │  └────────────────────────┘  │
│  │     │                     │  │  ┌────────────────────────┐  │
│  │     │ [紫色高亮] isis 31   │  │  │ IGP进程列表            │  │
│  │     │   isis 31           │  │  │ - ISIS 31 (level-2)    │  │
│  │     │ [蓝色高亮] ospf 1    │  │  │ - OSPF 1              │  │
│  │     │   ospf 1             │  │  └────────────────────────┘  │
│  │     │                     │  │  ┌────────────────────────┐  │
│  │     │ [绿色高亮] 接口配置   │  │  │ Import-Route 列表      │  │
│  │     │ interface Gigabit... │  │  │ - 163 → 31 (rpMAN)    │  │
│  │     │   isis enable 31     │  │  │ - 31 → 163 (rpMCN)    │  │
│  │     │                     │  │  └────────────────────────┘  │
│  │     │ [橙色高亮] route-policy│  │  ┌────────────────────────┐  │
│  │     │ route-policy rpMAN...│  │  │ 引用策略列表            │  │
│  │     │   if-match ...       │  │  │ - rpMANToMCN (3处引用) │  │
│  │     │                     │  │  │ - rpMCNToMAN (2处引用) │  │
│  └────────────────────────────┘  │  └────────────────────────┘  │
│  [行内搜索] [仅显示高亮] [高亮颜色说明] │                              │
└──────────────────────────────────┴──────────────────────────────┘
```

#### 路由分析高亮规则

| 颜色   | 配置类型                    | 正则匹配示例                      |
| ----- | ----------------------- | ----------------------------- |
| 紫色   | isis-process 全局块        | `^isis\s+\d+`                 |
| 蓝色   | ospf-process 全局块        | `^ospf\s+\d+`                 |
| 绿色   | 接口下的 isis/ospf 绑定      | `isis enable` / `ospf enable` |
| 橙色   | 被引用的 route-policy       | `route-policy\s+\w+`          |
| 灰色   | 被引用的 prefix-list/acl    | `ip prefix-list` / `acl`      |
| 红色   | 发现问题的配置行（根据 finding） | 根据 finding.evidence.line     |

#### 功能说明

- **行号展示**：显示配置行号，支持行号跳转
- **行内搜索**：输入关键字高亮匹配行，支持正则表达式
- **仅显示高亮**：开关切换，过滤掉未高亮行
- **侧栏固定**：滚动配置时侧栏保持可见
- **问题跳转**：从单机稽核/互联稽核/域内稽核的 finding 点击跳转，定位到对应行
- **问题高亮**：与该设备 finding 相关的配置行用红色标记

---

## 四、分析脚本集成设计

### 4.1 子进程调用方式

后端 Java 通过 `ProcessBuilder` 调用 Python 脚本，捕获 stdout/stderr：

```java
ProcessBuilder pb = new ProcessBuilder(
    "python3",
    "/path/to/scripts/analyze_configs.py",
    "--scan-run-id", scanRunId.toString(),
    "--output", "db"
);
pb.redirectErrorStream(true);
Process p = pb.start();
// 读取 stdout 解析进度和结果
```

### 4.2 规则配置外部化

现有 `scripts/rules/consistency.yaml` 已被 `rule_engine.py` 使用。Java 后端通过 YAML 解析库读取规则定义，存储到 `rule_definition` 表，并支持通过管理界面启停规则。

### 4.3 Python 脚本调用错误处理设计

#### 4.3.1 错误分类

| 错误类型 | 错误码 | 说明 | 处理策略 |
|---------|--------|------|----------|
| `PARSE_ERROR` | 1001 | 配置文件解析失败（语法错误、格式异常） | 记录失败设备，继续分析其他设备 |
| `TIMEOUT` | 1002 | 脚本执行超时 | 终止进程，记录超时设备，重试或标记失败 |
| `MEMORY_ERROR` | 1003 | OOM（单设备配置过大） | 标记该设备失败，记录错误日志 |
| `SCRIPT_ERROR` | 1004 | Python 脚本内部异常 | 终止本次扫描，记录完整错误栈 |
| `OUTPUT_ERROR` | 1005 | 输出数据格式异常 | 记录输出片段，便于问题定位 |

#### 4.3.2 超时控制

```java
public class PythonAnalyzer {
    // 配置文件解析超时（单设备）
    private static final long SINGLE_DEVICE_TIMEOUT = 30 * 1000; // 30s
    
    // 全量分析超时（50台设备）
    private static final long FULL_SCAN_TIMEOUT = 120 * 1000; // 120s
    
    // 超时后强制终止进程
    public AnalyzeResult executeWithTimeout(String script, long timeoutMs) {
        ProcessBuilder pb = new ProcessBuilder(...);
        Process p = pb.start();
        
        try {
            boolean finished = p.waitFor(timeoutTimeoutMs, TimeUnit.MILLISECONDS);
            if (!finished) {
                p.destroyForcibly(); // 强制终止
                return AnalyzeResult.timeout();
            }
            return AnalyzeResult.success(parseOutput());
        } catch (InterruptedException e) {
            p.destroyForcibly();
            return AnalyzeResult.error("Interrupted", ErrorType.INTERRUPTED);
        }
    }
}
```

#### 4.3.3 进度与状态查询

扫描过程中通过数据库记录状态，前端可轮询查询：

API 接口：
```
GET /api/rg/audit/scans/{scanRunId}/progress  # 返回 { processed: 35, total: 50, status: "RUNNING" }
```

进度数据来源为 `cm_res_routeguard_scan_run` 表的状态字段（见 2.5.1 节）。

---

## 五、移植工作量估算

### 5.1 前端

| 模块                                 | 工作量 | 说明                          |
| ----------------------------------- | ---- | --------------------------- |
| 项目脚手架（Vite + Vue3 + ElementPlus）   | 3d   | 搭建基础项目结构                    |
| 稽核看板（Dashboard）                     | 5d   | 风险态势卡片+Top6设备+趋势+处置队列      |
| 单机稽核（Devices，2个标签页）             | 4d   | 设备卡片+路由对象管理                |
| 设备详情（DeviceDetail）                  | 3d   | 配置全文展示+路由分析语法高亮          |
| 互联稽核（Links，2个标签页）               | 3d   | 邻居列表+设备邻接关系                |
| 域内稽核（Domain，6个标签页，新增）         | 8d   | 全域对比+进程互引+重分发流向+总览+OSPF+VPN |
| 路由拓扑（Topology，Twaver封装）           | 3d   | 保留Twaver原实现，封装Vue组件       |
| 稽核规则（Rules）                       | 4d   | 分类展示+配置示例+规则编辑            |
| 菜单调整（修正菜单项、补充域内稽核）          | 1d   |                             |

**前端合计：约 34 人日**

### 5.2 后端

| 模块                                  | 工作量 | 说明                    |
| ----------------------------------- | ---- | --------------------- |
| Spring Boot 骨架 + MyBatis Plus       | 2d   | 搭建基础项目结构，配置数据源        |
| 设备/扫描 REST API                     | 3d   | CRUD + 文件上传 + 设备详情  |
| 稽核 REST API（扩展，含风险态势）           | 4d   | findings / summary / 风险态势 |
| 链路/拓扑 REST API                      | 2d   | topology API 聚合       |
| 域内稽核 REST API（新增）                 | 5d   | 进程对比/互引关系/重分发流向等       |
| 规则管理 REST API（扩展，含配置示例）        | 3d   | 规则启停+配置示例+编辑         |
| Python 脚本集成（ProcessBuilder）        | 3d   | 调用 + 超时/重试/错误处理   |

**后端合计：约 22 人日**

### 5.3 总工期估算

| 阶段          | 内容                              | 工期    |
| ----------- | ------------------------------- | ----- |
| 第一阶段（P0） | 稽核看板 + 单机稽核 + 设备详情 + 互联稽核 + 路由拓扑 | 约 2 周  |
| 第二阶段（P0） | 域内稽核 + 稽核规则                     | 约 2 周  |
| 第三阶段      | 测试与优化                         | 约 1 周  |

**总计：约 5 周**

---

## 六、风险与依赖

### 6.1 技术风险

| 风险                          | 影响  | 缓解措施                          |
| --------------------------- | --- | ----------------------------- |
| Twaver 无 Vue 3 官方支持         | 中   | 封装为原生 JS 组件，不强依赖 Vue 生命周期     |
| Python 脚本修改后兼容             | 低   | 扩展 --output db 参数，保留原 JS 输出不变 |
| 大文件配置（单设备 1.2MB）导致 HTTP 超时 | 高   | 配置文件分片上传；配置全文懒加载              |
| 域内稽核功能缺失，需要从零实现         | 高   | 仔细分析 igp.html，逐步迁移各个标签页        |

### 6.2 依赖项

| 依赖             | 说明                |
| -------------- | ----------------- |
| MySQL 8.0+     | 数据存储              |
| Python 3.9+    | 分析脚本运行环境          |
| Twaver License | 拓扑组件（有商业 License） |

---

## 七、REST服务接口定义

### 7.1 通用约定

**基础路径**：`/api/rg/audit`

**统一响应格式**：

```json
{ "code": 0, "message": "success", "data": {} }
```

- `code=0`：成功
- `code≠0`：失败，`message` 为错误描述

**分页参数**：`page:{"pageNum":1,"pageSize":10}`，返回 `data.total` / `data.list`

**接口规范（参照 OOB NMS）**：

- 列表查询（带分页/筛选 body）：`POST`
- 按 ID 查询单条（URL 参数直接拿）：`GET`
- 增/删/改/触发：全部 `POST`
- 规则编辑：`PUT /api/rg/audit/rules/{ruleId}`

### 7.2 设备管理接口

#### 7.2.1 查询设备列表

**接口URL**：`POST /api/rg/audit/devices/list`

**入参（Body）**：

| 参数名     | 类型     | 必填  | 说明                                 |
| ------- | ------ | --- | ---------------------------------- |
| keyword | String | 否   | 模糊搜索（device_name/device_key）       |
| vendor  | String | 否   | 厂商过滤                               |
| city    | String | 否   | 地市过滤                               |
| page    | Object | 否   | 分页参数，默认 `{pageNum:1, pageSize:10}` |

**出参**：`PageResult<Device>`

list 元素字段：deviceId / deviceName / vendor / city / filename / lineCount / findingCount / riskScore / severityCounts / igpProcessCount / interfaceCount

#### 7.2.2 查询设备详情

**接口URL**：`GET /api/rg/audit/devices/{deviceId}`

**入参（Path）**：deviceId（设备ID）

**入参（Query）**：highlight（Boolean，可选，是否仅显示高亮行）

**出参**：

```json
{
  "code": 0,
  "data": {
    "deviceId": "CR-14.148.120.2",
    "deviceName": "TEST-CR-1",
    "vendor": "huawei",
    "city": "杭州",
    "filename": "CR-14.148.120.2.cfg",
    "lineCount": 26420,
    "uploadTime": "2026-05-31 10:00:00",
    "configContent": "...",
    "riskScore": 75,
    "findingCount": 16,
    "igpProcesses": [
      {
        "processId": "31",
        "protocol": "isis",
        "level": "level-2",
        "interfaces": ["Eth-Trunk102.310", "100GE1/0/3.310"]
      }
    ],
    "importRoutes": [
      {"fromProcess": "163", "toProcess": "31", "policy": "rpMANToMCN", "tags": ["16321"]}
    ],
    "routePolicies": ["rpMANToMCN", "rpMCNToMAN"],
    "prefixLists": ["pcl_MAN_10"]
  }
}
```

#### 7.2.3 查询路由对象列表

**接口URL**：`POST /api/rg/audit/devices/route-objects`

**入参（Body）**：deviceId / type / keyword / page

**出参**：`PageResult<RouteObject>`

### 7.3 配置扫描接口

#### 7.3.1 触发扫描分析

**接口URL**：`POST /api/rg/audit/scans`

**入参（Body）**：configDate（String，格式 YYYYMMDD，默认当天）

**出参**：`{ scanRunId, configCount, status, generatedAt }`

#### 7.3.2 查询扫描进度

**接口URL**：`GET /api/rg/audit/scans/{scanRunId}/progress`

**出参**：

```json
{
  "code": 0,
  "data": {
    "scanRunId": 2026053101,
    "status": "RUNNING",
    "processedCount": 35,
    "totalCount": 50,
    "startedAt": "2026-05-31 10:00:00",
    "estimatedRemainingSeconds": 30,
    "failedDevices": []
  }
}
```

#### 7.3.3 查询扫描批次列表

**接口URL**：`POST /api/rg/audit/scans/list`

**入参（Body）**：page

**出参**：`PageResult<ScanRun>`

#### 7.3.4 查询扫描批次详情

**接口URL**：`GET /api/rg/audit/scans/{scanRunId}`

**出参**：

```json
{
  "code": 0,
  "data": {
    "scanRunId": 2026053101,
    "configDate": "20260531",
    "status": "COMPLETED",
    "totalCount": 50,
    "processedCount": 50,
    "failedCount": 0,
    "findingCount": 128,
    "startedAt": "2026-05-31 10:00:00",
    "completedAt": "2026-05-31 10:01:15",
    "durationSeconds": 75
  }
}
```

#### 7.3.5 获取最新扫描批次

**接口URL**：`GET /api/rg/audit/scans/latest`

**出参**：同上 7.3.4

### 7.4 稽核数据接口

#### 7.4.1 查询看板汇总（扩展）

**接口URL**：`POST /api/rg/audit/summary`

**入参（Body）**：scanRunId（Long，可选，默认最新）、city（String，可选）

**出参**：

```json
{
  "code": 0,
  "data": {
    "scanRunId": 2026052901,
    "totalFindings": 77,
    "bySeverity": {"critical": 15, "high": 42, "medium": 10, "low": 10},
    "byRule": [{"ruleId": "R1", "title": "规则标题", "count": 46, "severity": "critical"}, ...],
    "byDevice": [{"deviceId": "...", "deviceName": "...", "count": 16, "riskScore": 100, "vendor": "huawei"}, ...],
    "agingBuckets": {"lessThan1d": 0, "oneTo7d": 0, "sevenTo30d": 0, "thirtyTo90d": 77, "moreThan90d": 0},
    "riskOverview": {
      "singleAudit": {"score": 60, "total": 30, "bySeverity": {...}},
      "linkAudit": {"score": 45, "total": 25, "bySeverity": {...}},
      "domainAudit": {"score": 70, "total": 22, "bySeverity": {...}}
    },
    "topRiskDevices": [...],
    "trendData": [...],
    "agingData": [...],
    "oldestFindings": [...],
    "todayQueue": {...}
  }
}
```

#### 7.4.2 查询规则配置示例

**接口URL**：`GET /api/rg/audit/rules/{ruleId}/examples`

**出参**：

```json
{
  "code": 0,
  "data": {
    "correctExample": "正确配置示例...",
    "wrongExample": "错误配置示例..."
  }
}
```

### 7.5 链路管理接口

#### 7.5.1 查询链路列表

**接口URL**：`POST /api/rg/audit/links/list`

**入参（Body）**：

| 参数名         | 类型     | 必填  | 说明              |
| ----------- | ------ | --- | --------------- |
| scanRunId   | Long   | 否   | 扫描批次ID，默认最新     |
| riskLevel   | String | 否   | 风险等级：critical/high/medium/low |
| crossProcess | Boolean | 否   | 是否跨进程           |
| page        | Object | 否   | 分页参数             |

**出参**：`PageResult<Link>`

list 元素字段：linkId / deviceA / deviceZ / portA / portZ / subnet / igpTypeA / igpTypeZ / status / crossProcess / riskLevel / inconsistencyFields

#### 7.5.2 查询链路详情

**接口URL**：`GET /api/rg/audit/links/{linkId}`

**出参**：

```json
{
  "code": 0,
  "data": {
    "linkId": "L-001",
    "deviceA": {"deviceId": "CR-01", "deviceName": "CORE-R1", "port": "GigabitEthernet0/0/1", "ip": "14.148.120.1/30"},
    "deviceZ": {"deviceId": "CR-02", "deviceName": "CORE-R2", "port": "GigabitEthernet0/0/1", "ip": "14.148.120.2/30"},
    "subnet": "14.148.120.0/30",
    "igpTypeA": "isis",
    "igpTypeZ": "isis",
    "processIdA": "31",
    "processIdZ": "31",
    "costA": 10,
    "costZ": 10,
    "bfdA": true,
    "bfdZ": true,
    "mtuA": 1500,
    "mtuZ": 1500,
    "status": "ok",
    "crossProcess": false,
    "inconsistencies": []
  }
}
```

#### 7.5.3 查询设备邻接关系

**接口URL**：`POST /api/rg/audit/links/adjacency`

**入参（Body）**：scanRunId

**出参**：

```json
{
  "code": 0,
  "data": {
    "nodes": [...],
    "edges": [...]
  }
}
```

### 7.6 路由拓扑接口

#### 7.6.1 查询拓扑数据（完整）

**接口URL**：`POST /api/rg/audit/topology`

**入参（Body）**：scanRunId（Long，可选，默认最新）、scene（String，可选：overview/adjacency/mutual/redistribution/vpn/risk）

**出参**：

```json
{
  "code": 0,
  "data": {
    "nodes": [
      {
        "id": "CR-14.148.120.2/isis-31",
        "deviceId": "CR-14.148.120.2",
        "deviceName": "TEST-043-CR-1.MAN.NE5000E",
        "label": "ISIS 31",
        "kind": "isis",
        "processId": "31",
        "interfaces": ["Eth-Trunk102.310", "100GE1/0/3.310"]
      }
    ],
    "edges": [
      {
        "id": "E001",
        "aNode": "VRP-14.147.224.253/isis-31",
        "zNode": "bleaf-14.147.224.251/isis-31",
        "aPort": "GigabitEthernet1/0/0.310",
        "zPort": "GigabitEthernet1/1/0.310",
        "subnet": "14.147.225.16/30",
        "crossProcess": false,
        "status": "ok"
      }
    ],
    "redistributionEdges": [
      {
        "id": "R001",
        "fromNode": "CR-14.148.120.2/isis-163",
        "toNode": "CR-14.148.120.2/isis-31",
        "policy": "rpMANToMCN",
        "tags": ["16321"]
      }
    ],
    "bidirectionalPairs": [...]
  }
}
```

### 7.7 域内稽核接口

#### 7.7.1 查询全域对比数据

**接口URL**：`POST /api/rg/audit/domain/process-comparison`

**入参（Body）**：

| 参数名     | 类型     | 必填  | 说明                                        |
| ------- | ------ | --- | ----------------------------------------- |
| scanRunId | Long   | 否   | 扫描批次ID，默认最新                              |
| viewType | String | 否   | 视图类型：horizontal（参数横展）/ vertical（进程纵列）/ histogram（直方图） |
| protocol | String | 否   | 协议筛选：isis / ospf / all                 |

**出参**：

```json
{
  "code": 0,
  "data": {
    "processes": [
      {
        "processId": "31",
        "deviceId": "CR-14.148.120.2",
        "deviceName": "TEST-CR-1",
        "protocol": "isis",
        "level": "level-2",
        "sysId": "0000.1111.2222"
      }
    ],
    "parameters": [
      {"key": "level", "label": "ISIS Level", "applicableTo": ["isis"]},
      {"key": "cost_style", "label": "Cost Style", "applicableTo": ["isis", "ospf"]},
      {"key": "authentication", "label": "认证方式", "applicableTo": ["isis", "ospf"]}
    ],
    "values": [
      {"processId": "31", "deviceId": "CR-14.148.120.2", "parameter": "level", "value": "level-2"},
      {"processId": "31", "deviceId": "CR-14.148.120.2", "parameter": "cost_style", "value": "wide"},
      {"processId": "31", "deviceId": "CR-14.148.120.2", "parameter": "authentication", "value": "md5"}
    ],
    "inconsistencies": [
      {
        "parameter": "level",
        "affectedProcesses": [
          {"processId": "31", "value": "level-2"},
          {"processId": "16", "value": "level-1"}
        ],
        "severity": "high",
        "ruleId": "DM-LEVEL"
      }
    ]
  }
}
```

#### 7.7.2 查询进程互引关系

**接口URL**：`POST /api/rg/audit/domain/mutual-relations`

**入参（Body）**：

| 参数名     | 类型   | 必填  | 说明              |
| ------- | ---- | --- | --------------- |
| scanRunId | Long | 否   | 扫描批次ID，默认最新     |
| deviceId | String | 否   | 按设备筛选           |

**出参**：

```json
{
  "code": 0,
  "data": {
    "nodes": [
      {
        "id": "CR-14.148.120.2/isis-31",
        "deviceId": "CR-14.148.120.2",
        "deviceName": "TEST-CR-1",
        "protocol": "isis",
        "processId": "31",
        "importCount": 2,
        "exportCount": 1
      }
    ],
    "edges": [
      {
        "id": "RE-001",
        "from": "CR-14.148.120.2/isis-163",
        "to": "CR-14.148.120.2/isis-31",
        "type": "import",
        "direction": "bidirectional",
        "hasLoopProtection": true,
        "policies": ["rpMANToMCN"],
        "tags": ["16321"]
      }
    ],
    "bidirectionalPairs": [
      {
        "nodeA": "CR-14.148.120.2/isis-163",
        "nodeB": "CR-14.148.120.2/isis-31",
        "hasProtection": true,
        "riskLevel": "high"
      }
    ]
  }
}
```

#### 7.7.3 查询全网重分发流向

**接口URL**：`POST /api/rg/audit/domain/redistribution-flow`

**入参（Body）**：

| 参数名        | 类型     | 必填  | 说明                                       |
| --------- | ------ | --- | ---------------------------------------- |
| scanRunId | Long   | 否   | 扫描批次ID，默认最新                             |
| statusFilter | String | 否   | 状态筛选：all / normal / abnormal           |
| protocol  | String | 否   | 协议筛选：isis / ospf / all                 |
| groupBy   | String | 否   | 分组方式：device（按设备）/ area（按区域）/ none    |

**出参**：

```json
{
  "code": 0,
  "data": {
    "flows": [
      {
        "id": "RF-001",
        "from": {
          "deviceId": "CR-14.148.120.2",
          "deviceName": "TEST-CR-1",
          "processId": "163",
          "protocol": "isis"
        },
        "to": {
          "deviceId": "CR-14.148.120.2",
          "deviceName": "TEST-CR-1",
          "processId": "31",
          "protocol": "isis"
        },
        "type": "mutual",
        "status": "normal",
        "hasLoopProtection": true,
        "policies": [
          {
            "name": "rpMANToMCN",
            "tags": ["16321"],
            "direction": "export"
          }
        ],
        "city": "杭州"
      }
    ],
    "statistics": {
      "total": 128,
      "normal": 100,
      "abnormal": 28,
      "bidirectional": 45
    }
  }
}
```

#### 7.7.4 查询域内总览

**接口URL**：`POST /api/rg/audit/domain/overview`

**入参（Body）**：

| 参数名     | 类型   | 必填  | 说明              |
| ------- | ---- | --- | --------------- |
| scanRunId | Long | 否   | 扫描批次ID，默认最新     |
| city    | String | 否   | 地市筛选            |

**出参**：

```json
{
  "code": 0,
  "data": {
    "deviceStats": {
      "total": 50,
      "isis": 45,
      "ospf": 30,
      "mixed": 25
    },
    "processStats": {
      "total": 128,
      "isis": 85,
      "ospf": 43
    },
    "linkStats": {
      "total": 320,
      "intraProcess": 280,
      "crossProcess": 40
    },
    "redistributionStats": {
      "totalEdges": 128,
      "bidirectional": 45,
      "withProtection": 100,
      "withoutProtection": 28
    },
    "protocolDistribution": [
      {"protocol": "isis", "deviceCount": 45, "processCount": 85},
      {"protocol": "ospf", "deviceCount": 30, "processCount": 43}
    ]
  }
}
```

#### 7.7.5 查询OSPF架构

**接口URL**：`POST /api/rg/audit/domain/ospf-architecture`

**入参（Body）**：

| 参数名     | 类型   | 必填  | 说明              |
| ------- | ---- | --- | --------------- |
| scanRunId | Long | 否   | 扫描批次ID，默认最新     |

**出参**：

```json
{
  "code": 0,
  "data": {
    "areas": [
      {
        "areaId": "0.0.0.1",
        "type": "backbone",
        "deviceCount": 15,
        "interfaceCount": 42
      },
      {
        "areaId": "0.0.0.2",
        "type": "standard",
        "deviceCount": 20,
        "interfaceCount": 55
      }
    ],
    "devices": [
      {
        "deviceId": "CORE-01",
        "deviceName": "CORE-R1",
        "type": "ABR",
        "areas": ["0.0.0.1", "0.0.0.2"],
        "interfaceCount": 8
      },
      {
        "deviceId": "ASBR-01",
        "deviceName": "ASBR-R1",
        "type": "ASBR",
        "areas": ["0.0.0.1"],
        "externalPrefixCount": 150
      }
    ],
    "connections": [
      {
        "from": {"deviceId": "CORE-01", "area": "0.0.0.1"},
        "to": {"deviceId": "CORE-02", "area": "0.0.0.1"},
        "interface": "GigabitEthernet0/0/1",
        "cost": 10
      }
    ]
  }
}
```

#### 7.7.6 查询VPN承载推断

**接口URL**：`POST /api/rg/audit/domain/vpn-inference`

**入参（Body）**：

| 参数名     | 类型   | 必填  | 说明              |
| ------- | ---- | --- | --------------- |
| scanRunId | Long | 否   | 扫描批次ID，默认最新     |

**出参**：

```json
{
  "code": 0,
  "data": {
    "vpnInstances": [
      {
        "vpnName": "MAN",
        "rd": "65100:100",
        "deviceCount": 30,
        "processCount": 45
      },
      {
        "vpnName": "MCN",
        "rd": "65100:200",
        "deviceCount": 25,
        "processCount": 38
      }
    ],
    "bearings": [
      {
        "vpnName": "MAN",
        "sourceDevice": "CR-01",
        "sourceProcess": "31",
        "targetProcess": "163",
        "interface": "Eth-Trunk102.310",
        "subnet": "14.148.120.0/30"
      }
    ],
    "inferenceRules": [
      {
        "rule": "三层口子口+VLANIF",
        "description": "通过子接口配置推断VPN承载关系",
        "confidence": "high"
      }
    ]
  }
}
```

#### 7.7.7 路由对象管理接口

**接口URL**：`POST /api/rg/audit/devices/route-objects`

**入参（Body）**：

| 参数名      | 类型     | 必填  | 说明                                 |
| -------- | ------ | --- | ---------------------------------- |
| deviceId | String | 否   | 设备ID（筛选特定设备，不传则返回所有设备）       |
| type     | String | 否   | 路由对象类型：route-policy / prefix-list / acl / as-path-filter |
| keyword  | String | 否   | 名称模糊搜索                           |
| page     | Object | 否   | 分页参数，默认 `{pageNum:1, pageSize:10}` |

**出参**：

```json
{
  "code": 0,
  "data": {
    "total": 150,
    "list": [
      {
        "id": "RO-001",
        "deviceId": "CR-14.148.120.2",
        "deviceName": "TEST-CR-1",
        "type": "route-policy",
        "name": "rpMANToMCN",
        "description": "MAN到MCN重分发策略",
        "clauseCount": 5,
        "referenceCount": 3,
        "referenceDevices": ["CR-01", "CR-02"]
      },
      {
        "id": "RO-002",
        "deviceId": "CR-14.148.120.2",
        "deviceName": "TEST-CR-1",
        "type": "prefix-list",
        "name": "pcl_MAN_10",
        "ipPrefix": "10.0.0.0/8",
        "ge": 8,
        "le": 32,
        "referenceCount": 2
      }
    ]
  }
}
```

**接口URL**：`GET /api/rg/audit/devices/route-objects/{id}`

**出参**：

```json
{
  "code": 0,
  "data": {
    "id": "RO-001",
    "deviceId": "CR-14.148.120.2",
    "type": "route-policy",
    "name": "rpMANToMCN",
    "content": "route-policy rpMANToMCN permit node 10\n if-match ip-prefix pcl_MAN_10\n apply tag 16321",
    "clauses": [
      {
        "node": 10,
        "action": "permit",
        "matchConditions": ["ip-prefix pcl_MAN_10"],
        "applyActions": ["tag 16321"]
      }
    ],
    "references": [
      {"type": "import-route", "processId": "31", "direction": "import"}
    ]
  }
}
```

---

*本设计说明书为 RouteGuard 企业版移植设计基线，研发实施前需评审确认。*
