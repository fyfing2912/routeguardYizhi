# RouteGuard 企业版设计说明书

> 文档编号：RG-DESIGN-2026-0530
> 版本：V1.0
> 编制人：师弟
> 日期：2026-05-30
> 状态：初稿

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
│  ┌─────────┐ ┌─────────┐ ┌─────────┐ ┌─────────┐            │
│  │Dashboard│ │ Detail  │ │ Links   │ │Topology │            │
│  │(看板)   │ │(详情)   │ │(链路)   │ │(Twaver) │            │
│  └────┬────┘ └────┬────┘ └────┬────┘ └────┬────┘            │
└───────┼───────────┼───────────┼───────────┼──────────────────┘
        │           │           │           │
        └───────────┴─────HTTP REST API─────┴──────────────────┘
                          ↓
┌──────────────────────────────────────────────────────────────┐
│              Spring Boot 后端（Java / routeguard-api）         │
│  ┌──────────────┐  ┌──────────────┐  ┌──────────────┐       │
│  │DeviceController│ │AuditController│ │TopologyController│  │
│  │ScanController  │ │LinkController  │ │RulesController  │  │
│  └───────┬──────┘  └───────┬──────┘  └───────┬──────┘       │
│          │                 │                 │               │
│  ┌───────┴─────────────────┴─────────────────┴───────┐      │
│  │              Service Layer                          │      │
│  │  DeviceService / AuditService / TopologyService    │      │
│  │  ScanService / LinkService / RulesService          │      │
│  └───────────────────────┬────────────────────────────┘      │
│                          │                                    │
│  ┌───────────────────────┴────────────────────────────┐      │
│  │              分析脚本（Python，子进程调用）            │      │
│  │  analyze_configs.py / rule_engine.py                │      │
│  └─────────────────────────────────────────────────────┘      │
└───────────────────────────────────────────────────────────────┘
                          │
               ┌──────────┴──────────┐
               │      MySQL 8.0+      │
               │  cm_res_routeguard_* │
               │  （17张表，移植自原DB） │
               └─────────────────────┘
```

### 2.2 前端技术选型

| 项    | 选择                      | 说明                                                    |
| ---- | ----------------------- | ----------------------------------------------------- |
| 框架   | Vue 3 + Composition API | 升级自 OOB NMS 的 Vue 2                                   |
| UI 库 | Element Plus            | ElementUI 的 Vue 3 版本                                  |
| 路由   | Vue Router 4            | 页面路由管理                                                |
| 状态   | Pinia                   | 替换 Vuex，更现代                                           |
| 图表   | ECharts 5               | 继承自 RouteGuard 原生 JS                                  |
| 拓扑   | Twaver                  | **保留原 routeguard-twaver-topology.html 实现**，封装为 Vue 组件 |
| HTTP | Axios                   | 与后端通信                                                 |
| 构建   | Vite                    | 替代 @vue/cli，提升开发体验                                    |

### 2.3 后端技术选型

| 项      | 选择            | 说明                                          |
| ------ | ------------- | ------------------------------------------- |
| 框架     | Spring Boot 3 | 标准 Spring Boot 框架，不依赖特定内部框架                 |
| 语言     | Java 17+      | 升级自 OOB NMS 的 Java 8                        |
| 数据库    | MySQL 8.0+    | 沿用 RouteGuard 原 schema（17张表）                |
| ORM    | MyBatis Plus  | 加速 CRUD                                     |
| 规则配置   | YAML          | 沿用 scripts/rules/consistency.yaml，Java 读取解析 |
| 分析引擎   | Python 子进程    | 复用 analyze_configs.py，通过 ProcessBuilder 调用  |
| API 风格 | RESTful JSON  | 统一响应 { code, data, message }                |

### 2.4 核心 API 设计

#### 2.4.1 设备与扫描

```
POST   /api/rg/devices/list            # 设备列表（分页 + 筛选）
GET    /api/rg/devices/{deviceId}      # 设备详情（含配置全文）
POST   /api/rg/devices/upload          # 上传配置文件（多文件）
POST   /api/rg/devices/delete          # 删除设备
POST   /api/rg/scans/list              # 扫描批次列表
POST   /api/rg/scans                   # 触发一次扫描分析
GET    /api/rg/scans/{scanRunId}       # 扫描批次详情
GET    /api/rg/scans/latest            # 最新批次（看板数据入口）
```

#### 2.4.2 稽核数据

```
POST   /api/rg/audit/summary            # 看板汇总（severity/by_rule/by_device）
POST   /api/rg/audit/findings/list      # finding 列表（分页 + 多维筛选）
GET    /api/rg/audit/findings/{id}      # 某条 finding 详情（包含 evidence）
POST   /api/rg/audit/rules/list         # 规则定义列表
POST   /api/rg/audit/rules/config       # 启用/停用某条规则
```

#### 2.4.3 链路与拓扑

```
POST   /api/rg/links/list               # 链路列表（含一致性稽核结果）
GET    /api/rg/links/{linkId}           # 链路详情
POST   /api/rg/topology                 # 拓扑数据（nodes/edges/redistribution_edges）
POST   /api/rg/topology/nodes           # 仅节点（支持按设备筛选）
POST   /api/rg/topology/edges           # 仅边
```

### 2.5 数据库设计

沿用 RouteGuard 现有 17 张表（scripts/db/schema.sql），数据库命名空间 `res_rg`，不做修改。

| 序号  | 表名                                | 说明                                     |
| --- | --------------------------------- | -------------------------------------- |
| 1   | cm_res_routeguard_scan_run        | 扫描批次                                   |
| 2   | cm_res_routeguard_scan_blob       | 整块数据（manifest/topology/links/findings） |
| 3   | cm_res_routeguard_device          | 设备主数据                                  |
| 4   | cm_res_routeguard_device_config   | 配置全文（JSON）                             |
| 5   | cm_res_routeguard_igp_process     | IGP 进程节点（拓扑节点来源）                       |
| 6   | cm_res_routeguard_link            | 互联链路                                   |
| 7   | cm_res_routeguard_finding         | 稽核问题                                   |
| 8   | cm_res_routeguard_finding_state   | 问题老化状态                                 |
| 9   | cm_res_routeguard_scan_history    | 历史趋势                                   |
| 10  | cm_res_routeguard_rule_definition | 规则定义（35条）                              |
| 11  | cm_res_routeguard_rule_example    | 规则示例                                   |
| 12  | cm_res_routeguard_rule_config     | 规则启停配置                                 |
| 13  | cm_res_routeguard_finding_status  | 处置状态                                   |
| 14  | cm_res_routeguard_app_kv          | 通用键值                                   |
| 15  | cm_res_routeguard_sim_plan        | 仿真预案（历史保留，不做新开发）                       |
| 16  | cm_res_routeguard_sim_plan_device | 仿真预案设备（历史保留）                           |
| 17  | cm_res_routeguard_sim_result      | 仿真结果（历史保留）                             |

---

## 三、页面设计

### 3.1 页面清单

| 页面   | 路由           | 对应原文件                           | 说明                  |
| ---- | ------------ | ------------------------------- | ------------------- |
| 登录页  | /login       | -                               | 统一认证入口              |
| 设备列表 | /devices     | index.html                      | 上传/查看设备配置           |
| 设备详情 | /devices/:id | detail.html                     | 配置全文 + 路由分析高亮       |
| 稽核看板 | /dashboard   | dashboard.html                  | 核心指标聚合              |
| 链路管理 | /links       | links.html                      | 互联一致性稽核             |
| 路由拓扑 | /topology    | routeguard-twaver-topology.html | Twaver 拓扑，**保留原实现** |
| 规则管理 | /rules       | rules.html                      | 规则查看与配置             |
| 历史趋势 | /history     | data/history/                   | 批次对比与老化追踪           |

### 3.2 路由拓扑保留原则

`routeguard-twaver-topology.html` 已包含完整的 Twaver 实现：

- 节点渲染：每个 IGP 进程一个节点，设备名+进程标签
- 边渲染：普通链路（绿色实线）/ 跨进程链路（红色虚线）
- 双向环路对：紫色双向箭头
- 重分发边：蓝色箭头，含 apply_tags 标注
- 交互：节点点击查看进程详情，边点击查看链路一致性

**移植方式：** 将该 HTML 中的 Twaver 初始化代码封装为 `<TopologyGraph />` Vue 组件，通过 Axios 获取 `/api/rg/topology` 数据后渲染。Twaver 原有样式和交互逻辑**原样保留**，不做修改。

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

```sql
-- scan_run 表新增状态字段
ALTER TABLE cm_res_routeguard_scan_run ADD COLUMN status VARCHAR(20) DEFAULT 'RUNNING';
-- 状态值：PENDING / RUNNING / COMPLETED / FAILED / PARTIAL_SUCCESS

-- 设备级进度
ALTER TABLE cm_res_routeguard_scan_run ADD COLUMN processed_count INT DEFAULT 0;
ALTER TABLE cm_res_routeguard_scan_run ADD COLUMN total_count INT DEFAULT 0;
```

API 接口：
```
GET /api/rg/scans/{scanRunId}/progress  # 返回 { processed: 35, total: 50, status: "RUNNING" }
```

#### 4.3.4 重试机制

| 场景 | 重试次数 | 重试间隔 | 说明 |
|------|----------|----------|------|
| 网络/IO 瞬时异常 | 2 次 | 5s 递增 | 仅用于进程启动失败 |
| 单设备解析超时 | 1 次 | - | 降低超时阈值重试 |
| 脚本内部错误 | 0 次 | - | 需人工介入排查 |

```java
public AnalyzeResult executeWithRetry(String script, int maxRetries) {
    int attempts = 0;
    while (attempts <= maxRetries) {
        try {
            AnalyzeResult result = executeWithTimeout(script, getTimeout());
            if (result.isSuccess()) return result;
            if (!result.isRetryable()) return result; // 非重试错误直接返回
        } catch (Exception e) {
            log.warn("Attempt {} failed: {}", attempts, e.getMessage());
        }
        attempts++;
        if (attempts <= maxRetries) {
            sleep(attempts * 5000); // 递增等待
        }
    }
    return AnalyzeResult.error("Max retries exceeded");
}
```

#### 4.3.5 日志记录

完整捕获 stdout/stderr，分类记录：

```java
// 标准输出：进度信息、分析结果
BufferedReader stdout = new BufferedReader(new InputStreamReader(p.getInputStream()));

// 标准错误：Python 异常栈、警告信息
BufferedReader stderr = new BufferedReader(new InputStreamReader(p.getErrorStream()));

// 日志写入策略
log.info("=== Scan {} started at {} ===", scanRunId, startTime);
stdout.lines().forEach(line -> {
    if (line.startsWith("[PROGRESS]")) {
        updateProgress(line); // 更新进度
    } else {
        log.info("[PYTHON] {}", line); // 正常日志
    }
});
stderr.lines().forEach(line -> {
    if (line.contains("ERROR") || line.contains("Exception")) {
        log.error("[PYTHON ERROR] {}", line); // 错误日志
    } else {
        log.warn("[PYTHON WARN] {}", line); // 警告
    }
});
```

#### 4.3.6 失败回滚与部分成功

当部分设备分析失败时，支持"部分成功"状态：

```json
{
  "scanRunId": 2026053001,
  "status": "PARTIAL_SUCCESS",
  "summary": {
    "total": 50,
    "success": 48,
    "failed": 2,
    "failedDevices": [
      { "deviceId": "CR-14.148.120.10", "error": "PARSE_ERROR", "detail": "Line 1523: unexpected token" },
      { "deviceId": "CR-14.148.120.20", "error": "TIMEOUT", "detail": "Config size: 1.8MB" }
    ]
  }
}
```

前端展示：失败设备列表，允许用户重新上传或手动触发重分析。

#### 4.3.7 错误处理配置

支持通过配置文件调整容错参数：

```yaml
# config/analyzer.yml
analyzer:
  timeout:
    single-device: 30000      # 单设备超时（ms）
    full-scan: 120000         # 全量扫描超时（ms）
  retry:
    max-attempts: 2
    base-interval: 5000       # 重试间隔（ms）
  memory:
    max-config-size: 5242880  # 单文件最大 5MB
```

---

## 五、移植工作量估算

### 5.1 前端

| 模块                               | 工作量 | 说明                          |
| -------------------------------- | --- | --------------------------- |
| 项目脚手架（Vite + Vue3 + ElementPlus） | 3d  | 搭建基础项目结构                    |
| 设备管理页面（列表 + 上传）                  | 2d  | 继承 OOB NMS 现有模式             |
| 设备详情页（配置全文 + 高亮）                 | 3d  | 从 detail.html 迁移核心逻辑        |
| 稽核看板                             | 2d  | 从 dashboard.html 迁移 ECharts |
| 链路管理                             | 1d  | 从 links.html 迁移             |
| 路由拓扑（Twaver 封装）                  | 2d  | 封装为 Vue 组件，核心不变             |
| 规则管理                             | 1d  | 简单表格 + 开关                   |
| 历史趋势                             | 1d  | 图表 + 列表                     |

**前端合计：约 15 人日**

### 5.2 后端

| 模块                            | 工作量 | 说明                    |
| ----------------------------- | --- | --------------------- |
| Spring Boot 骨架 + MyBatis Plus | 2d  | 搭建基础项目结构，配置数据源        |
| 设备/扫描 REST API                | 3d  | CRUD + 文件上传           |
| 稽核 REST API                   | 2d  | findings / summary    |
| 链路/拓扑 REST API                | 2d  | topology API 聚合       |
| 规则管理 REST API                 | 1d  | 规则启停                  |
| Python 脚本集成（ProcessBuilder）   | 3d  | 调用 + 超时/重试/错误处理   |
| 规则配置外部化                       | 1d  | YAML 解析 + rule_config |

**后端合计：约 14 人日**

### 5.3 总工期估算

| 阶段       | 内容                        | 工期    |
| -------- | ------------------------- | ----- |
| 第一阶段（P0） | 设备管理 + 稽核看板 + 路由拓扑 + 链路管理 | 约 2 周 |
| 第二阶段（P1） | 规则管理 + 历史趋势               | 约 1 周 |
| 第三阶段（P2） | 错误处理完善 + 大文件上传优化          | 约 0.5 周 |

**总计：约 3.5 周**

---

## 六、风险与依赖

### 6.1 技术风险

| 风险                         | 影响  | 缓解措施                          |
| -------------------------- | --- | ----------------------------- |
| Twaver 无 Vue 3 官方支持        | 中   | 封装为原生 JS 组件，不强依赖 Vue 生命周期     |
| Python 脚本修改后兼容             | 低   | 扩展 --output db 参数，保留原 JS 输出不变 |
| 大文件配置（单设备 1.2MB）导致 HTTP 超时 | 高   | 配置文件分片上传；配置全文懒加载              |

### 6.2 依赖项

| 依赖             | 说明                |
| -------------- | ----------------- |
| MySQL 8.0+     | 数据存储              |
| Python 3.9+    | 分析脚本运行环境          |
| Twaver License | 拓扑组件（有商业 License） |

---

## 七、REST服务接口定义

### 7.1 通用约定

**基础路径**：`/api/rg`

**统一响应格式**：

```json
{ "code": 0, "message": "success", "data": {} }
```

- `code=0`：成功
- `code≠0`：失败，`message` 为错误描述

**分页参数**：`page:{"pageNum":1,"pageSize":10}`，返回 `data.total` / `data.list`

**OOB NMS 接口规范（参照）**：

- 列表查询（带分页/筛选 body）：`POST`
- 按 ID 查询单条（URL 参数直接拿）：`GET`
- 增/删/改/触发：全部 `POST`

### 7.2 设备管理接口

#### 7.2.1 查询设备列表

**接口URL**：`POST /api/rg/devices/list`

**入参（Body）**：

| 参数名     | 类型     | 必填  | 说明                                 |
| ------- | ------ | --- | ---------------------------------- |
| keyword | String | 否   | 模糊搜索（device_name/device_key）       |
| vendor  | String | 否   | 厂商过滤                               |
| city    | String | 否   | 地市过滤                               |
| page    | Object | 否   | 分页参数，默认 `{pageNum:1, pageSize:10}` |

**出参**：`PageResult<Device>`

list 元素字段：deviceId / deviceName / vendor / city / filename / lineCount / findingCount / riskScore / severityCounts

#### 7.2.2 查询设备详情

**接口URL**：`GET /api/rg/devices/{deviceId}`

**入参（Query）**：highlight（Boolean）、scanRunId（Long）

**出参**：DeviceDetail，含配置行数组（lineNo / text / categories）

#### 7.2.3 上传配置文件

**接口URL**：`POST /api/rg/devices/upload`

**入参（Form）**：`file` multipart 文件，支持多文件

**出参**：`{ uploaded, files: [{filename, size, deviceId}] }`

#### 7.2.4 删除设备

**接口URL**：`POST /api/rg/devices/delete`

**入参（Body）**：`deviceId` 设备标识

### 7.3 配置扫描接口

#### 7.3.1 触发扫描分析

**接口URL**：`POST /api/rg/scans`

**入参（Body）**：configDate（String，格式 YYYYMMDD，默认当天）

**出参**：`{ scanRunId, configCount, status, generatedAt }`

#### 7.3.2 查询扫描批次列表

**接口URL**：`POST /api/rg/scans/list`

**入参（Body）**：page 分页参数

#### 7.3.3 获取最新扫描结果

**接口URL**：`GET /api/rg/scans/latest`

### 7.4 稽核数据接口

#### 7.4.1 查询看板汇总

**接口URL**：`POST /api/rg/audit/summary`

**入参（Body）**：scanRunId（Long，可选，默认最新）

**出参**：

```json
{
  "code": 0,
  "data": {
    "scanRunId": 2026052901,
    "totalFindings": 77,
    "bySeverity": {"critical": 15, "high": 42, "medium": 10, "low": 10},
    "byRule": [{"rule": "R5", "count": 46, "title": "接口-进程错配"}, ...],
    "byDevice": [{"deviceId": "CR-14.148.120.2", "deviceName": "...", "count": 16, "riskScore": 100}],
    "agingBuckets": {"lessThan1d": 0, "oneTo7d": 0, "sevenTo30d": 0, "thirtyTo90d": 77, "moreThan90d": 0}
  }
}
```

#### 7.4.2 查询 Finding 列表

**接口URL**：`POST /api/rg/audit/findings/list`

**入参（Body）**：scanRunId / severity / rule / deviceId / scope / page

**出参**：`PageResult<Finding>`

#### 7.4.3 查询 Finding 详情

**接口URL**：`GET /api/rg/audit/findings/{id}`

### 7.5 链路管理接口

#### 7.5.1 查询链路列表

**接口URL**：`POST /api/rg/links/list`

**入参（Body）**：scanRunId / riskLevel / crossProcess / page

**出参**：`PageResult<Link>`

#### 7.5.2 查询链路详情

**接口URL**：`GET /api/rg/links/{linkId}`

### 7.6 路由拓扑接口

#### 7.6.1 查询拓扑数据（完整）

**接口URL**：`POST /api/rg/topology`

**入参（Body）**：scanRunId（Long，可选，默认最新）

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
        "aNode": "VRR-14.147.224.253/isis-31",
        "zNode": "bleaf-14.147.224.251/isis-31",
        "aPort": "GigabitEthernet1/0/0.310",
        "zPort": "GigabitEthernet1/1/0.310",
        "subnet": "14.147.225.16/30",
        "crossProcess": false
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
    "bidirectionalPairs": [
      {
        "aNode": "CR-14.148.120.2/isis-163",
        "bNode": "CR-14.148.120.2/isis-31",
        "aToB": "R002",
        "bToA": "R004"
      }
    ]
  }
}
```

#### 7.6.2 查询拓扑节点

**接口URL**：`POST /api/rg/topology/nodes`

**入参（Body）**：deviceId（可选，按设备过滤）

#### 7.6.3 查询拓扑边

**接口URL**：`POST /api/rg/topology/edges`

**入参（Body）**：crossProcess（Boolean，可选）

### 7.7 规则管理接口

#### 7.7.1 查询规则列表

**接口URL**：`POST /api/rg/audit/rules/list`

**入参（Body）**：category（link_rules/domain_rules/single_rules）、enabled（Boolean）

**出参**：`{ items: [{ruleId, title, severity, category, appliesTo, enabled, description}] }`

#### 7.7.2 启用/停用规则

**接口URL**：`POST /api/rg/audit/rules/config`

**入参（Body）**：`{ ruleId: "R1", enabled: false }`

---

*本设计说明书为 RouteGuard 企业版移植设计基线，研发实施前需评审确认。*