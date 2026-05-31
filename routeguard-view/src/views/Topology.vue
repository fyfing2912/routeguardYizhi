<template>
  <div class="topology-page">
    <div class="page-container topology-container">
      <!-- 拓扑图组件 -->
      <TopologyGraph
        ref="topologyRef"
        :scan-run-id="currentScanRunId"
        @node-click="handleNodeClick"
        @node-dblclick="handleNodeDblClick"
        @edge-click="handleEdgeClick"
        @loaded="handleTopologyLoaded"
        @error="handleTopologyError"
      />

      <!-- 图例 -->
      <div class="topology-legend">
        <div class="legend-title">图例</div>
        <div class="legend-items">
          <div class="legend-group">
            <span class="legend-label">节点类型</span>
            <div class="legend-item">
              <span class="legend-icon node-process"></span> IGP 进程
            </div>
            <div class="legend-item">
              <span class="legend-icon node-interface"></span> 接口
            </div>
            <div class="legend-item">
              <span class="legend-icon node-policy"></span> 路由策略
            </div>
          </div>
          <div class="legend-divider"></div>
          <div class="legend-group">
            <span class="legend-label">链路状态</span>
            <div class="legend-item">
              <span class="legend-line normal"></span> 正常链路
            </div>
            <div class="legend-item">
              <span class="legend-line warning"></span> 风险链路
            </div>
            <div class="legend-item">
              <span class="legend-line critical"></span> 严重风险
            </div>
            <div class="legend-item">
              <span class="legend-line dashed"></span> 跨进程链路
            </div>
          </div>
          <div class="legend-divider"></div>
          <div class="legend-group">
            <span class="legend-label">告警级别</span>
            <div class="legend-item">
              <span class="legend-dot critical"></span> 紧急
            </div>
            <div class="legend-item">
              <span class="legend-dot major"></span> 主要
            </div>
            <div class="legend-item">
              <span class="legend-dot minor"></span> 次要
            </div>
          </div>
        </div>
      </div>

      <!-- 节点详情抽屉 -->
      <el-drawer v-model="nodeDrawer" :title="selectedNodeTitle" size="520px" direction="rtl">
        <template #header>
          <div class="drawer-header">
            <span class="drawer-title">{{ selectedNodeTitle }}</span>
            <el-tag v-if="selectedNodeAlarmLevel > 0" :type="alarmTagType(selectedNodeAlarmLevel)" size="small">
              {{ alarmName(selectedNodeAlarmLevel) }}
            </el-tag>
          </div>
        </template>

        <div v-if="selectedNode" class="node-detail">
          <!-- 节点基本信息 -->
          <el-card shadow="never" class="detail-card">
            <template #header>
              <div class="card-header">
                <el-icon><InfoFilled /></el-icon>
                <span>基本信息</span>
              </div>
            </template>
            <el-descriptions :column="1" size="small" border>
              <el-descriptions-item label="节点名称">
                {{ selectedNode.pointName || selectedNode.deviceName || '-' }}
              </el-descriptions-item>
              <el-descriptions-item label="节点ID">
                <code class="node-id">{{ selectedNode.pointId }}</code>
              </el-descriptions-item>
              <el-descriptions-item label="对象类型">
                <el-tag size="small">{{ selectedNode.nodeServType || selectedNode.objectKind || '-' }}</el-tag>
              </el-descriptions-item>
              <el-descriptions-item label="城市">
                {{ selectedNode.city || '-' }}
              </el-descriptions-item>
              <el-descriptions-item label="厂商">
                {{ selectedNode.device?.vendor || selectedNode.vendor || '-' }}
              </el-descriptions-item>
            </el-descriptions>
          </el-card>

          <!-- 进程信息 -->
          <el-card v-if="selectedNode.processKey" shadow="never" class="detail-card">
            <template #header>
              <div class="card-header">
                <el-icon><Cpu /></el-icon>
                <span>进程信息</span>
              </div>
            </template>
            <el-descriptions :column="1" size="small" border>
              <el-descriptions-item label="进程类型">
                <el-tag :type="selectedNode.processKind === 'isis' ? 'warning' : 'success'" size="small">
                  {{ selectedNode.processKind?.toUpperCase() || 'IGP' }}
                </el-tag>
              </el-descriptions-item>
              <el-descriptions-item label="进程ID">
                {{ selectedNode.processId || selectedNode.processKey?.split('-')[1] || '-' }}
              </el-descriptions-item>
              <el-descriptions-item label="进程标识">
                <code>{{ selectedNode.processKey }}</code>
              </el-descriptions-item>
            </el-descriptions>
          </el-card>

          <!-- 接口信息 -->
          <el-card v-if="selectedNode.interfaceName" shadow="never" class="detail-card">
            <template #header>
              <div class="card-header">
                <el-icon><Connection /></el-icon>
                <span>接口信息</span>
              </div>
            </template>
            <el-descriptions :column="1" size="small" border>
              <el-descriptions-item label="接口名称">
                <code>{{ selectedNode.interfaceName }}</code>
              </el-descriptions-item>
              <el-descriptions-item label="IP地址">
                {{ selectedNode.ipAddress || '-' }}
              </el-descriptions-item>
              <el-descriptions-item label="描述">
                {{ selectedNode.description || '-' }}
              </el-descriptions-item>
            </el-descriptions>
          </el-card>

          <!-- 设备关联 -->
          <el-card v-if="selectedNode.deviceId" shadow="never" class="detail-card">
            <template #header>
              <div class="card-header">
                <el-icon><Monitor /></el-icon>
                <span>关联设备</span>
              </div>
            </template>
            <el-descriptions :column="1" size="small" border>
              <el-descriptions-item label="设备ID">
                <code>{{ selectedNode.deviceId }}</code>
              </el-descriptions-item>
              <el-descriptions-item label="设备名称">
                {{ selectedNode.deviceName || selectedNode.device?.devName || '-' }}
              </el-descriptions-item>
            </el-descriptions>
          </el-card>

          <!-- 关联稽核问题 -->
          <el-card v-if="selectedNodeAlarms.length > 0" shadow="never" class="detail-card alarm-card">
            <template #header>
              <div class="card-header">
                <el-icon><WarnTriangleFilled /></el-icon>
                <span>关联稽核问题</span>
                <el-badge :value="selectedNodeAlarms.length" type="danger" />
              </div>
            </template>
            <div class="alarm-list">
              <div v-for="alarm in selectedNodeAlarms" :key="alarm.pointId" class="alarm-item">
                <el-tag :type="alarmTagType(alarm.alarmlevel)" size="small">
                  {{ alarm.alarmlevelname }}
                </el-tag>
                <span class="alarm-title">{{ alarm.alarmtitle }}</span>
              </div>
            </div>
          </el-card>

          <!-- 操作 -->
          <div class="detail-actions">
            <el-button type="primary" @click="viewDeviceDetail">
              <el-icon><Document /></el-icon>
              查看设备详情
            </el-button>
            <el-button @click="locateInTopology">
              <el-icon><Location /></el-icon>
              在拓扑中定位
            </el-button>
          </div>
        </div>

        <el-empty v-else description="未选择节点" />
      </el-drawer>

      <!-- 链路详情抽屉 -->
      <el-drawer v-model="edgeDrawer" title="链路详情" size="480px" direction="rtl">
        <div v-if="selectedEdge" class="edge-detail">
          <el-card shadow="never" class="detail-card">
            <template #header>
              <div class="card-header">
                <el-icon><Guide /></el-icon>
                <span>链路信息</span>
                <el-tag :type="edgeRiskTagType" size="small">
                  {{ edgeRiskLabel }}
                </el-tag>
              </div>
            </template>
            <el-descriptions :column="1" size="small" border>
              <el-descriptions-item label="链路类型">
                {{ selectedEdge.linkType || '邻接端口' }}
              </el-descriptions-item>
              <el-descriptions-item label="A端设备">
                {{ selectedEdge.circuit?.aDevName || selectedEdge.a_device || '-' }}
              </el-descriptions-item>
              <el-descriptions-item label="A端接口">
                <code>{{ selectedEdge.circuit?.aIntfDescr || selectedEdge.a_port || '-' }}</code>
              </el-descriptions-item>
              <el-descriptions-item label="A端IP">
                {{ selectedEdge.circuit?.aIntfIp || '-' }}
              </el-descriptions-item>
              <el-descriptions-item label="Z端设备">
                {{ selectedEdge.circuit?.bDevName || selectedEdge.z_device || '-' }}
              </el-descriptions-item>
              <el-descriptions-item label="Z端接口">
                <code>{{ selectedEdge.circuit?.bIntfDescr || selectedEdge.z_port || '-' }}</code>
              </el-descriptions-item>
              <el-descriptions-item label="Z端IP">
                {{ selectedEdge.circuit?.bIntfIp || '-' }}
              </el-descriptions-item>
              <el-descriptions-item label="带宽">
                {{ selectedEdge.circuit?.bandwidth || '-' }}
              </el-descriptions-item>
            </el-descriptions>
          </el-card>

          <!-- 链路风险 -->
          <el-card v-if="selectedEdgeProblems.length > 0" shadow="never" class="detail-card">
            <template #header>
              <div class="card-header">
                <el-icon><WarnTriangleFilled /></el-icon>
                <span>链路问题</span>
              </div>
            </template>
            <el-alert
              v-for="(problem, idx) in selectedEdgeProblems"
              :key="idx"
              :title="problem"
              type="warning"
              :closable="false"
              show-icon
              style="margin-bottom: 8px;"
            />
          </el-card>

          <!-- 操作 -->
          <div class="detail-actions">
            <el-button type="primary" @click="viewLinkDetail">
              <el-icon><Document /></el-icon>
              查看链路详情
            </el-button>
          </div>
        </div>
      </el-drawer>
    </div>
  </div>
</template>

<script setup>
import { ref, reactive, computed, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import {
  InfoFilled,
  Cpu,
  Connection,
  Guide,
  Document,
  Location,
  WarnTriangleFilled,
  Monitor
} from '@element-plus/icons-vue'
import { ElMessage } from 'element-plus'
import TopologyGraph from '@/components/TopologyGraph.vue'
import { scanApi } from '@/api'

const router = useRouter()

const topologyRef = ref(null)
const nodeDrawer = ref(false)
const edgeDrawer = ref(false)
const selectedNode = ref(null)
const selectedEdge = ref(null)
const currentScanRunId = ref(null)
const allAlarms = ref([])

// 计算属性
const selectedNodeTitle = computed(() => {
  return selectedNode.value?.pointName || selectedNode.value?.deviceName || '节点详情'
})

const selectedNodeAlarmLevel = computed(() => {
  if (!selectedNode.value?.pointId) return 0
  const alarm = allAlarms.value.find(a => a.pointId === selectedNode.value.pointId)
  return alarm?.alarmlevel || 0
})

const selectedNodeAlarms = computed(() => {
  if (!selectedNode.value?.pointId) return []
  return allAlarms.value.filter(a => a.pointId === selectedNode.value.pointId)
})

const edgeRiskLabel = computed(() => {
  const level = selectedEdge.value?.riskLevel || 0
  if (level >= 4) return '高风险'
  if (level >= 3) return '中风险'
  return '低风险'
})

const edgeRiskTagType = computed(() => {
  const level = selectedEdge.value?.riskLevel || 0
  if (level >= 4) return 'danger'
  if (level >= 3) return 'warning'
  return 'success'
})

const selectedEdgeProblems = computed(() => {
  const reasons = selectedEdge.value?.riskReasons || []
  return Array.isArray(reasons) ? reasons : []
})

// 加载最新扫描批次
const loadLatestScan = async () => {
  try {
    const res = await scanApi.latest()
    if (res.code === 0 && res.data) {
      currentScanRunId.value = res.data.id
    }
  } catch (e) {
    console.warn('获取最新扫描失败:', e)
  }
}

// 处理节点点击
const handleNodeClick = (node) => {
  selectedNode.value = node
  nodeDrawer.value = true
}

// 处理节点双击
const handleNodeDblClick = (node) => {
  // 双击跳转设备详情
  if (node.deviceId) {
    router.push(`/devices/${node.deviceId}`)
  }
}

// 处理边点击
const handleEdgeClick = (edge) => {
  selectedEdge.value = edge
  edgeDrawer.value = true
}

// 处理拓扑加载完成
const handleTopologyLoaded = (stats) => {
  // 从 API 获取告警列表
  loadAlarms()
  ElMessage.success(`拓扑加载完成：${stats.devices || 0} 台设备，${stats.links || 0} 条链路`)
}

// 处理拓扑错误
const handleTopologyError = (err) => {
  ElMessage.error(err.message || '拓扑加载失败')
}

// 加载告警列表
const loadAlarms = async () => {
  // 从拓扑数据中获取告警
  // 这里可以调用 auditApi.summary() 获取完整告警列表
  try {
    // 简化处理，暂不加载
  } catch (e) {
    console.warn('加载告警失败:', e)
  }
}

// 查看设备详情
const viewDeviceDetail = () => {
  if (selectedNode.value?.deviceId) {
    router.push(`/devices/${selectedNode.value.deviceId}`)
    nodeDrawer.value = false
  } else {
    ElMessage.info('该节点未关联设备')
  }
}

// 在拓扑中定位
const locateInTopology = () => {
  if (selectedNode.value?.pointId) {
    ElMessage.info(`正在定位节点: ${selectedNode.value.pointName}`)
    // TODO: 调用 Twaver 的 focusOnPoint 方法
  }
}

// 查看链路详情
const viewLinkDetail = () => {
  ElMessage.info('链路详情功能开发中')
}

// 告警标签类型
const alarmTagType = (level) => {
  const types = { 5: 'danger', 4: 'warning', 3: 'info', 2: '', 1: 'info' }
  return types[level] || ''
}

// 告警名称
const alarmName = (level) => {
  const names = { 5: '紧急', 4: '主要', 3: '次要', 2: '警告', 1: '提示' }
  return names[level] || '正常'
}

onMounted(() => {
  loadLatestScan()
})
</script>

<style lang="scss" scoped>
.topology-page {
  height: calc(100vh - 120px);
  .topology-container {
    height: 100%;
    position: relative;
    display: flex;
    flex-direction: column;
  }
  .topology-legend {
    position: absolute;
    bottom: 16px;
    left: 16px;
    background: rgba(255, 255, 255, 0.95);
    padding: 12px 16px;
    border-radius: 8px;
    box-shadow: 0 2px 12px rgba(0, 0, 0, 0.15);
    z-index: 10;
    max-width: 320px;

    .legend-title {
      font-weight: 600;
      font-size: 13px;
      color: #303133;
      margin-bottom: 10px;
    }

    .legend-items {
      display: flex;
      flex-wrap: wrap;
      gap: 12px;

      .legend-group {
        .legend-label {
          display: block;
          font-size: 11px;
          color: #909399;
          margin-bottom: 6px;
        }
      }

      .legend-divider {
        width: 1px;
        height: auto;
        background: #dcdfe6;
        align-self: stretch;
      }

      .legend-item {
        display: flex;
        align-items: center;
        gap: 6px;
        font-size: 12px;
        color: #606266;
        white-space: nowrap;
      }
    }

    .legend-icon {
      width: 20px;
      height: 14px;
      border-radius: 3px;
      &.node-process { background: #409eff; }
      &.node-interface { background: #67c23a; }
      &.node-policy { background: #e6a23c; }
    }

    .legend-line {
      width: 24px;
      height: 3px;
      border-radius: 2px;
      &.normal { background: #67c23a; }
      &.warning { background: #e6a23c; }
      &.critical { background: #f56c6c; }
      &.dashed {
        background: repeating-linear-gradient(
          90deg,
          #409eff 0px,
          #409eff 6px,
          transparent 6px,
          transparent 10px
        );
      }
    }

    .legend-dot {
      width: 10px;
      height: 10px;
      border-radius: 50%;
      &.critical { background: #f56c6c; }
      &.major { background: #e6a23c; }
      &.minor { background: #67c23a; }
    }
  }

  .drawer-header {
    display: flex;
    align-items: center;
    gap: 8px;

    .drawer-title {
      font-weight: 600;
    }
  }

  .node-detail, .edge-detail {
    .detail-card {
      margin-bottom: 16px;

      &:last-child {
        margin-bottom: 0;
      }

      :deep(.el-card__header) {
        padding: 12px 16px;
        background: #f5f7fa;
        border-bottom: 1px solid #ebeef5;
      }

      .card-header {
        display: flex;
        align-items: center;
        gap: 8px;
        font-weight: 600;
        font-size: 14px;
        color: #303133;

        .el-icon {
          color: #409eff;
        }

        .el-badge {
          margin-left: auto;
        }
      }
    }

    .node-id {
      font-size: 11px;
      background: #f5f7fa;
      padding: 2px 6px;
      border-radius: 3px;
      color: #606266;
    }

    code {
      font-family: Consolas, Monaco, monospace;
      font-size: 12px;
      background: #f5f7fa;
      padding: 2px 6px;
      border-radius: 3px;
      color: #606266;
    }

    .alarm-card {
      :deep(.el-card__body) {
        padding: 8px 16px;
      }

      .alarm-list {
        .alarm-item {
          display: flex;
          align-items: center;
          gap: 10px;
          padding: 8px 0;
          border-bottom: 1px solid #f0f0f0;

          &:last-child {
            border-bottom: none;
          }

          .alarm-title {
            font-size: 13px;
            color: #606266;
          }
        }
      }
    }

    .detail-actions {
      display: flex;
      gap: 12px;
      margin-top: 20px;
      padding-top: 16px;
      border-top: 1px solid #ebeef5;

      .el-button {
        flex: 1;
      }
    }
  }
}
</style>