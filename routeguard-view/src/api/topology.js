import request from './request'

// 拓扑数据
export const topologyApi = {
  // 完整拓扑（包含节点、边、拓扑统计）
  get: (params) => request.post('/topology', params),

  // 拓扑节点
  nodes: (params) => request.post('/topology/nodes', params),

  // 拓扑边
  edges: (params) => request.post('/topology/edges', params)
}