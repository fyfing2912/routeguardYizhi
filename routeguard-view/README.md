# RouteGuard 企业版 - 前端开发指南

## 环境要求

- Node.js >= 18.x
- npm >= 9.x

## 快速开始

### 1. 安装依赖

```bash
cd routeguard-view
npm install
```

### 2. 复制 Twaver 资源

从原 RouteGuard 项目复制 Twaver 库文件：

```bash
# 创建目录
mkdir -p public/assets/routeguard-twaver/vendor

# 复制核心文件（假设原项目在 ~/Documents/work_projects/routeguard）
cp ~/Documents/work_projects/routeguard/assets/routeguard-twaver/vendor/twaver.js \
   public/assets/routeguard-twaver/vendor/

cp ~/Documents/work_projects/routeguard/assets/routeguard-twaver/vendor/routeguard-logictopo.twaver.js \
   public/assets/routeguard-twaver/vendor/

cp ~/Documents/work_projects/routeguard/assets/routeguard-twaver/routeguard-twaver-topology.js \
   public/assets/routeguard-twaver/
```

或使用自动化脚本：

```bash
cd ../scripts
chmod +x copy-twaver-assets.sh
./copy-twaver-assets.sh
```

### 3. 启动开发服务器

```bash
cd routeguard-view
npm run dev
```

访问 http://localhost:5173

## 目录结构

```
routeguard-view/
├── public/
│   └── assets/
│       └── routeguard-twaver/    # Twaver 资源（需手动复制）
│           ├── vendor/
│           │   ├── twaver.js                 # Twaver 核心库
│           │   └── routeguard-logictopo.twaver.js
│           ├── routeguard-twaver-topology.js # 拓扑实现
│           └── img/                          # 图标资源
├── src/
│   ├── api/                    # API 调用
│   ├── components/             # 公共组件
│   │   ├── Layout.vue          # 布局组件
│   │   ├── TopologyGraph.vue   # 拓扑图组件
│   │   └── ...
│   ├── views/                  # 页面视图
│   │   ├── Dashboard.vue       # 稽核看板
│   │   ├── Devices.vue         # 设备管理
│   │   ├── Topology.vue        # 路由拓扑
│   │   └── ...
│   ├── stores/                 # Pinia 状态
│   └── router/                 # Vue Router
└── package.json
```

## 拓扑图功能

### 核心组件

- **TopologyGraph.vue** - Twaver 拓扑封装组件
  - 支持完整的 Twaver 拓扑渲染
  - 提供简化 Canvas 渲染作为降级方案
  - 节点/边点击、双击事件处理
  - 悬浮提示、层级选择、告警过滤

### 事件处理

```vue
<TopologyGraph
  @node-click="handleNodeClick"      // 节点点击
  @node-dblclick="handleNodeDblClick" // 节点双击
  @edge-click="handleEdgeClick"       // 边点击
  @loaded="handleLoaded"              // 加载完成
  @error="handleError"                // 加载错误
/>
```

### 工具栏功能

- 刷新拓扑
- 放大/缩小
- 适应画布
- 层级选择（1-3级）
- 告警过滤（紧急/主要/次要）

## 开发命令

```bash
# 开发服务器
npm run dev

# 生产构建
npm run build

# 预览构建结果
npm run preview

# 代码检查
npm run lint
```

## 常见问题

### Q: Twaver 库未加载，拓扑图显示空白？

A: 请确保已正确复制 Twaver 资源文件到 `public/assets/routeguard-twaver/` 目录。组件会自动降级到简化渲染模式。

### Q: 拓扑图加载慢？

A: 1. 检查网络连接 2. 确认后端 API 响应正常 3. 考虑减少一次性加载的节点数量

### Q: 点击节点无反应？

A: 确认已绑定 `@node-click` 事件处理器，或在浏览器控制台查看是否有错误信息。

## 参考资料

- [Vue 3 文档](https://vuejs.org/)
- [Element Plus 文档](https://element-plus.org/)
- [Twaver 拓扑库](http://twaver.servasoft.com/)（如有需要）