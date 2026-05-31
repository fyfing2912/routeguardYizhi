# RouteGuard 企业版 CLAUDE.md

> AI 员工每次 Session 启动强制加载
> 版本：v1.0
> 生效：2026-05-30

---

## 1. 项目全景

**项目名称**：RouteGuard 企业版
**项目定位**：IGP（ISIS/OSPF）路由环路与配置一致性自动稽核系统
**技术栈**：
- 前端：Vue 3 + Vite + Element Plus + ECharts
- 后端：Spring Boot 3 + MyBatis Plus
- 数据库：MySQL 8.0+（17 张表，前缀 `cm_res_routeguard_*`）
- 分析引擎：Python 3（复用原项目 scripts/）

**源码路径**：`/Users/fuyingfei/Documents/work_projects/routeguardYizhi`

### 目录结构

```
routeguardYizhi/
├── docs/                              # 项目文档
│   ├── RouteGuard企业版需求说明书_V1.0.md
│   └── RouteGuard企业版设计说明书_V1.0.md
├── routeguard-java-service/           # 后端服务
│   ├── pom.xml
│   └── src/main/java/com/routeguard/
│       ├── RouteGuardApplication.java
│       ├── config/                    # 配置类
│       ├── controller/                # REST 控制器
│       ├── service/                   # 业务逻辑
│       ├── mapper/                    # MyBatis Mapper
│       ├── entity/                    # 实体类
│       ├── dto/                       # 数据传输对象
│       └── util/                      # 工具类
├── routeguard-view/                   # 前端视图
│   ├── package.json
│   └── src/
│       ├── views/                     # 页面组件
│       ├── components/                # 公共组件
│       ├── api/                       # API 调用
│       └── stores/                    # 状态管理
└── scripts/                           # Python 分析脚本（复用原项目）
    ├── analyze_configs.py
    ├── rule_engine.py
    └── rules/consistency.yaml
```

---

## 2. 数据库连接

```
MySQL: 192.168.5.186:3306
Database: res_rg
Username: root
Password: db_zyuc789
```

### 数据库表结构（17张）

| 表名 | 用途 |
|------|------|
| `cm_res_routeguard_scan_run` | 扫描批次 |
| `cm_res_routeguard_scan_blob` | 整块数据(manifest/topology/links/findings) |
| `cm_res_routeguard_device` | 设备主数据 |
| `cm_res_routeguard_device_config` | 设备配置全文 |
| `cm_res_routeguard_igp_process` | IGP 进程节点 |
| `cm_res_routeguard_link` | 互联链路 |
| `cm_res_routeguard_finding` | 稽核问题 |
| `cm_res_routeguard_finding_state` | 问题状态（老化追踪） |
| `cm_res_routeguard_scan_history` | 历史趋势 |
| `cm_res_routeguard_rule_definition` | 规则定义（35条） |
| `cm_res_routeguard_rule_example` | 规则示例 |
| `cm_res_routeguard_rule_config` | 规则启停 |
| `cm_res_routeguard_finding_status` | 处置状态 |
| `cm_res_routeguard_app_kv` | 通用键值 |
| `cm_res_routeguard_sim_plan` | 仿真预案 |
| `cm_res_routeguard_sim_plan_device` | 仿真预案设备 |
| `cm_res_routeguard_sim_result` | 仿真结果 |

---

## 3. API 设计规范

**基础路径**：`/api/rg`

**统一响应格式**：
```json
{ "code": 0, "message": "success", "data": {} }
```

### 核心 API

| 接口 | 方法 | 说明 |
|------|------|------|
| `/api/rg/devices/list` | POST | 设备列表 |
| `/api/rg/devices/{deviceId}` | GET | 设备详情 |
| `/api/rg/devices/upload` | POST | 上传配置 |
| `/api/rg/devices/delete` | POST | 删除设备 |
| `/api/rg/scans` | POST | 触发扫描 |
| `/api/rg/scans/list` | POST | 扫描批次列表 |
| `/api/rg/scans/latest` | GET | 最新扫描结果 |
| `/api/rg/scans/{id}/progress` | GET | 扫描进度 |
| `/api/rg/audit/summary` | POST | 看板汇总 |
| `/api/rg/audit/findings/list` | POST | 问题列表 |
| `/api/rg/audit/findings/{id}` | GET | 问题详情 |
| `/api/rg/links/list` | POST | 链路列表 |
| `/api/rg/topology` | POST | 拓扑数据 |
| `/api/rg/rules/list` | POST | 规则列表 |
| `/api/rg/rules/config` | POST | 规则启停 |

---

## 4. 一致性规则

规则定义：`scripts/rules/consistency.yaml`

### 互联规则（link_rules）

| 规则ID | 检查项 | 严重度 |
|--------|--------|--------|
| LR-KIND | 两端 IGP 协议类型不一致 | critical |
| LR-PID | 两端进程号不一致 | critical |
| LR-COST | 互联接口 cost 不一致 | medium |
| LR-BFD | BFD 启用状态不一致 | high |
| LR-MTU | MTU 不一致 | medium |

### 域内规则（domain_rules）

| 规则ID | 检查项 | 严重度 |
|--------|--------|--------|
| DM-LEVEL | ISIS level 不一致 | high |
| DM-COST-STYLE | cost-style 不一致 | medium |
| DM-AUTH | 认证不一致 | high |

---

## 5. 代码规范

### Java

- 遵循阿里巴巴 Java 开发规范
- 使用 Lombok 简化代码
- Service 层处理业务逻辑
- Mapper 层仅做数据访问

### Vue 3

- 使用 Composition API + `<script setup>`
- 组件名 PascalCase
- 样式使用 SCSS

### 命名规范

| 类型 | 规范 | 示例 |
|------|------|------|
| Java 类 | PascalCase | `DeviceController` |
| Java 方法 | camelCase | `getDeviceList` |
| Vue 组件 | PascalCase | `DeviceList.vue` |
| 数据库表 | snake_case | `cm_res_routeguard_device` |
| API 路径 | kebab-case | `/api/rg/devices/list` |

---

## 6. 原项目参考

原始 RouteGuard 项目路径：`/Users/fuyingfei/Documents/work_projects/routeguard`

关键参考文件：
- `scripts/analyze_configs.py` - 配置分析主脚本
- `scripts/rule_engine.py` - 规则引擎
- `routeguard-twaver-topology.html` - Twaver 拓扑（需封装为 Vue 组件）
- `dashboard.html` - 稽核看板（参考图表实现）
- `detail.html` - 设备详情（参考配置高亮逻辑）
- `links.html` - 链路管理

---

## 7. 异常处理

Python 脚本调用错误处理：

| 错误类型 | 错误码 | 处理策略 |
|---------|--------|----------|
| `PARSE_ERROR` | 1001 | 记录失败设备，继续分析 |
| `TIMEOUT` | 1002 | 终止进程，重试或标记失败 |
| `MEMORY_ERROR` | 1003 | 标记设备失败，记录日志 |
| `SCRIPT_ERROR` | 1004 | 终止扫描，记录错误栈 |
| `OUTPUT_ERROR` | 1005 | 记录输出片段，便于定位 |

---

*本文件为 RouteGuard 企业版项目专用规则。*