import request from './request'

// 设备管理
export const deviceApi = {
  // 设备列表
  list: (params) => request.post('/audit/devices/list', params),

  // 设备详情
  get: (deviceId) => request.get(`/audit/devices/${deviceId}`),

  // 上传配置
  upload: (formData) => request.post('/audit/devices/upload', formData, {
    headers: { 'Content-Type': 'multipart/form-data' }
  }),

  // 删除设备
  delete: (deviceId) => request.post('/audit/devices/delete', { deviceId }),

  // 路由对象列表
  listRouteObjects: (params) => request.post('/audit/devices/route-objects', params),

  // 路由对象详情
  getRouteObject: (id) => request.get(`/audit/devices/route-objects/${id}`)
}

// 扫描管理
export const scanApi = {
  // 触发扫描
  trigger: (configDate) => request.post('/audit/scans', { configDate }),

  // 扫描批次列表
  list: (params) => request.post('/audit/scans/list', params),

  // 最新扫描
  latest: () => request.get('/audit/scans/latest'),

  // 扫描进度
  progress: (scanRunId) => request.get(`/audit/scans/${scanRunId}/progress`)
}

// 稽核数据
export const auditApi = {
  // 看板汇总
  summary: (params) => request.post('/audit/summary', params),

  // 问题列表
  findingsList: (params) => request.post('/audit/findings/list', params),

  // 问题详情
  getFinding: (id) => request.get(`/audit/findings/${id}`)
}

// 链路管理
export const linkApi = {
  // 链路列表
  list: (params) => request.post('/audit/links/list', params),

  // 链路详情
  get: (linkId) => request.get(`/audit/links/${linkId}`),

  // 设备邻接关系
  adjacency: (params) => request.post('/audit/links/adjacency', params)
}

// 拓扑数据
export const topologyApi = {
  // 完整拓扑
  get: (params) => request.post('/audit/topology', params),

  // 拓扑节点
  nodes: (params) => request.post('/audit/topology/nodes', params),

  // 拓扑边
  edges: (params) => request.post('/audit/topology/edges', params)
}

// 规则管理
export const ruleApi = {
  // 规则列表
  list: (params) => request.post('/audit/rules/list', params),

  // 规则启停
  config: (ruleId, enabled) => request.post('/audit/rules/config', { ruleId, enabled }),

  // 规则配置示例
  getExamples: (ruleId) => request.get(`/audit/rules/${ruleId}/examples`),

  // 规则编辑
  update: (ruleId, data) => request.put(`/audit/rules/${ruleId}`, data)
}

// 域内稽核
export const domainApi = {
  // 全域对比数据
  processComparison: (params) => request.post('/audit/domain/process-comparison', params),

  // 进程互引关系
  mutualRelations: (params) => request.post('/audit/domain/mutual-relations', params),

  // 全网重分发流向
  redistributionFlow: (params) => request.post('/audit/domain/redistribution-flow', params),

  // 域内总览
  overview: (params) => request.post('/audit/domain/overview', params),

  // OSPF架构
  ospfArchitecture: (params) => request.post('/audit/domain/ospf-architecture', params),

  // VPN承载推断
  vpnInference: (params) => request.post('/audit/domain/vpn-inference', params)
}