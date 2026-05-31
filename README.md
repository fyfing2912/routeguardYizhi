# RouteGuard 企业版

> IGP（ISIS/OSPF）路由环路与配置一致性自动稽核系统 - 企业版

## 项目概述

将 RouteGuard 从"单兵工具"升级为"企业平台"，技术架构采用 Vue 3 + Spring Boot。

## 目录结构

```
routeguardYizhi/
├── docs/                          # 项目文档（需求、设计、测试等）
├── routeguard-java-service/       # Spring Boot 后端服务
├── routeguard-view/               # Vue 3 前端
├── scripts/                       # Python 分析脚本（复用原项目）
├── CLAUDE.md                      # 项目说明
└── README.md
```

## 技术栈

| 层 | 技术 |
|---|------|
| 前端 | Vue 3 + Vite + Element Plus + ECharts |
| 后端 | Spring Boot 3 + MyBatis Plus |
| 数据库 | MySQL 8.0+ |
| 分析引擎 | Python 3（复用原 analyze_configs.py） |

## 功能模块

| 模块 | 说明 |
|------|------|
| F01 | 设备管理（上传/查看设备配置） |
| F02 | 配置分析（调用 analyze_configs.py） |
| F03 | 稽核看板（severity/规则/设备统计） |
| F04 | 设备详情（配置全文 + 路由分析高亮） |
| F05 | 链路管理（互联一致性稽核） |
| F06 | 路由拓扑（Twaver 可视化） |
| F07 | 规则管理（35条规则启停） |
| F08 | 历史趋势（批次对比/问题老化追踪） |

## 快速开始

### 后端启动

```bash
cd routeguard-java-service
mvn spring-boot:run
```

### 前端启动

```bash
cd routeguard-view
npm install
npm run dev
```

## 原项目参考

原始 RouteGuard 项目路径：`/Users/fuyingfei/Documents/work_projects/routeguard`