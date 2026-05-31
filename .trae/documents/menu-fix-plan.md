# RouteGuard 移植项目菜单修复计划

## 问题分析

参考项目的菜单结构：
- 稽核看板
- 单机稽核
- 互联稽核
- 域内稽核
- 路由拓扑
- 规则管理

当前移植项目的菜单结构：
- 稽核看板
- 设备列表
- 链路管理
- 路由拓扑
- 规则管理
- 历史趋势

### 主要问题
移植项目缺少三个核心稽核模块：**单机稽核**、**互联稽核**、**域内稽核**。

## 修复方案

### 1. 修改菜单结构
更新 `Layout.vue` 中的菜单项：
- 将"设备列表"改为"单机稽核"
- 将"链路管理"改为"互联稽核"
- 新增"域内稽核"菜单项

### 2. 更新路由配置
修改 `router/index.js`：
- 确保现有的设备详情和链路页面保持不变
- 更新路由 meta 标题
- 新增域内稽核页面路由（待实现）

### 3. 查看参考项目核心功能
参考项目各页面核心功能：
- **index.html (单机稽核)**: 设备列表、设备配置展示、风险评分、告警展示
- **links.html (互联稽核)**: 链路列表、邻居状态、链路一致性检查
- **igp.html (域内稽核)**: IGP进程对比、重分发关系、进程互引

## 具体修改文件

1. `/Users/fuyingfei/Documents/work_projects/routeguardYizhi/routeguard-view/src/components/Layout.vue`
2. `/Users/fuyingfei/Documents/work_projects/routeguardYizhi/routeguard-view/src/router/index.js`

## 下一步

执行修改

我们将按照上述方案修改菜单结构，确保与参考项目保持一致。
