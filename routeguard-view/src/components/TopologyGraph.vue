<template>
  <div class="topology-graph-container">
    <!-- Twaver 画布容器 -->
    <div ref="twaverContainer" class="twaver-container"></div>

    <!-- 加载状态 -->
    <div v-if="loading" class="loading-overlay">
      <el-icon class="is-loading"><Loading /></el-icon>
      <span>拓扑图加载中...</span>
      <el-progress :percentage="loadProgress" :stroke-width="4" style="width: 200px;" />
    </div>

    <!-- 错误状态 -->
    <div v-else-if="error" class="error-overlay">
      <el-icon><WarningFilled /></el-icon>
      <span>{{ error }}</span>
      <el-button size="small" type="primary" @click="initTopology">重试</el-button>
    </div>

    <!-- 初始化完成前的统计预览 -->
    <div v-show="!initialized && !loading && !error" class="stats-preview">
      <div class="preview-header">
        <span class="preview-title">拓扑统计</span>
        <el-button text size="small" @click="initTopology">加载拓扑图</el-button>
      </div>
      <div class="stats-grid">
        <div class="stat-item" @click="filterByType('city')">
          <div class="stat-icon city">
            <el-icon><OfficeBuilding /></el-icon>
          </div>
          <div class="stat-content">
            <span class="stat-value">{{ topoStats.cities || 0 }}</span>
            <span class="stat-label">城市</span>
          </div>
        </div>
        <div class="stat-item" @click="filterByType('device')">
          <div class="stat-icon device">
            <el-icon><Cpu /></el-icon>
          </div>
          <div class="stat-content">
            <span class="stat-value">{{ topoStats.devices || 0 }}</span>
            <span class="stat-label">设备</span>
          </div>
        </div>
        <div class="stat-item" @click="filterByType('process')">
          <div class="stat-icon process">
            <el-icon><Cpu /></el-icon>
          </div>
          <div class="stat-content">
            <span class="stat-value">{{ topoStats.processes || 0 }}</span>
            <span class="stat-label">进程</span>
          </div>
        </div>
        <div class="stat-item" @click="filterByType('object')">
          <div class="stat-icon object">
            <el-icon><Connection /></el-icon>
          </div>
          <div class="stat-content">
            <span class="stat-value">{{ topoStats.objects || 0 }}</span>
            <span class="stat-label">对象</span>
          </div>
        </div>
        <div class="stat-item" @click="filterByType('link')">
          <div class="stat-icon link">
            <el-icon><Guide /></el-icon>
          </div>
          <div class="stat-content">
            <span class="stat-value">{{ topoStats.links || 0 }}</span>
            <span class="stat-label">链路</span>
          </div>
        </div>
        <div class="stat-item warning" @click="filterByType('alarm')">
          <div class="stat-icon alarm">
            <el-icon><WarnTriangleFilled /></el-icon>
          </div>
          <div class="stat-content">
            <span class="stat-value">{{ topoStats.alarms || 0 }}</span>
            <span class="stat-label">告警</span>
          </div>
        </div>
      </div>
    </div>

    <!-- 工具栏（初始化后显示） -->
    <div v-show="initialized" class="topology-toolbar-inline">
      <el-tooltip content="刷新">
        <el-button :icon="Refresh" circle size="small" @click="refreshTopology" />
      </el-tooltip>
      <el-tooltip content="放大">
        <el-button :icon="ZoomIn" circle size="small" @click="zoomIn" />
      </el-tooltip>
      <el-tooltip content="缩小">
        <el-button :icon="ZoomOut" circle size="small" @click="zoomOut" />
      </el-tooltip>
      <el-tooltip content="适应画布">
        <el-button :icon="FullScreen" circle size="small" @click="fitToCanvas" />
      </el-tooltip>

      <el-divider direction="vertical" />

      <el-select v-model="displayLevel" size="small" placeholder="呈现层级" style="width: 110px;"
        @change="handleDisplayLevelChange">
        <el-option label="全部展开" :value="null" />
        <el-option label="呈现 1 级" :value="1" />
        <el-option label="呈现 2 级" :value="2" />
        <el-option label="呈现 3 级" :value="3" />
      </el-select>

      <el-tooltip content="分组规则">
        <el-button :icon="Grid" circle size="small" @click="showGroupRuleDialog = true" />
      </el-tooltip>

      <el-divider direction="vertical" />

      <!-- 告警过滤 -->
      <el-dropdown trigger="click" @command="handleAlarmFilter">
        <el-button size="small">
          告警过滤 <el-icon class="el-icon--right"><ArrowDown /></el-icon>
        </el-button>
        <template #dropdown>
          <el-dropdown-menu>
            <el-dropdown-item :command="{ action: 'all' }" :class="{ active: alarmFilter === 'all' }">全部</el-dropdown-item>
            <el-dropdown-item :command="{ action: 'critical' }" :class="{ active: alarmFilter === 'critical' }">
              <span class="alarm-dot critical"></span> 紧急
            </el-dropdown-item>
            <el-dropdown-item :command="{ action: 'major' }" :class="{ active: alarmFilter === 'major' }">
              <span class="alarm-dot major"></span> 主要
            </el-dropdown-item>
            <el-dropdown-item :command="{ action: 'minor' }" :class="{ active: alarmFilter === 'minor' }">
              <span class="alarm-dot minor"></span> 次要
            </el-dropdown-item>
          </el-dropdown-menu>
        </template>
      </el-dropdown>
    </div>

    <!-- 节点信息浮层 -->
    <div
      v-show="tooltipVisible"
      ref="tooltipRef"
      class="node-tooltip"
      :style="{ left: tooltipPos.x + 'px', top: tooltipPos.y + 'px' }"
    >
      <div class="tooltip-header">
        <span class="tooltip-title">{{ tooltipData.pointName }}</span>
        <el-tag v-if="tooltipData.alarmLevel > 0" :type="alarmTagType(tooltipData.alarmLevel)" size="small">
          {{ alarmName(tooltipData.alarmLevel) }}
        </el-tag>
      </div>
      <div class="tooltip-body">
        <div v-if="tooltipData.nodeServType" class="tooltip-row">
          <span class="tooltip-label">类型</span>
          <span class="tooltip-value">{{ tooltipData.nodeServType }}</span>
        </div>
        <div v-if="tooltipData.city" class="tooltip-row">
          <span class="tooltip-label">城市</span>
          <span class="tooltip-value">{{ tooltipData.city }}</span>
        </div>
        <div v-if="tooltipData.processKey" class="tooltip-row">
          <span class="tooltip-label">进程</span>
          <span class="tooltip-value">{{ tooltipData.processKey }}</span>
        </div>
        <div v-if="tooltipData.interfaceName" class="tooltip-row">
          <span class="tooltip-label">接口</span>
          <span class="tooltip-value">{{ tooltipData.interfaceName }}</span>
        </div>
      </div>
      <div class="tooltip-footer">
        <el-button size="small" type="primary" @click="viewNodeDetail">详情</el-button>
      </div>
    </div>

    <!-- 分组规则配置对话框 -->
    <el-dialog v-model="showGroupRuleDialog" title="分组规则配置" width="600px" destroy-on-close>
      <div class="group-rule-config">
        <el-form :model="groupRuleConfig" label-width="100px">
          <el-form-item label="第一层分组">
            <el-select v-model="groupRuleConfig.level1" placeholder="选择分组字段">
              <el-option label="城市" value="city" />
              <el-option label="厂商" value="vendor" />
              <el-option label="设备类型" value="devType" />
              <el-option label="无分组" value="none" />
            </el-select>
          </el-form-item>
          <el-form-item label="第二层分组">
            <el-select v-model="groupRuleConfig.level2" placeholder="选择分组字段">
              <el-option label="城市" value="city" />
              <el-option label="厂商" value="vendor" />
              <el-option label="设备类型" value="devType" />
              <el-option label="无分组" value="none" />
            </el-select>
          </el-form-item>
          <el-form-item label="第三层分组">
            <el-select v-model="groupRuleConfig.level3" placeholder="选择分组字段">
              <el-option label="进程类型" value="processKind" />
              <el-option label="无分组" value="none" />
            </el-select>
          </el-form-item>
        </el-form>
      </div>
      <template #footer>
        <el-button @click="showGroupRuleDialog = false">取消</el-button>
        <el-button type="primary" @click="applyGroupRule">应用</el-button>
      </template>
    </el-dialog>

    <!-- 布局动画遮罩 -->
    <transition name="fade">
      <div v-if="layoutInProgress" class="layout-mask">
        <el-icon class="is-loading" style="font-size: 32px; color: #fff;"><Loading /></el-icon>
        <span>布局中...</span>
      </div>
    </transition>
  </div>
</template>

<script setup>
import { ref, reactive, onMounted, onUnmounted, watch, nextTick } from 'vue'
import {
  Loading,
  WarningFilled,
  Refresh,
  ZoomIn,
  ZoomOut,
  FullScreen,
  Grid,
  ArrowDown,
  OfficeBuilding,
  Cpu,
  Connection,
  Guide,
  WarnTriangleFilled,
  Monitor
} from '@element-plus/icons-vue'
import { ElMessage } from 'element-plus'
import { topologyApi } from '@/api'

const props = defineProps({
  scanRunId: {
    type: String,
    default: null
  }
})

const emit = defineEmits(['node-click', 'edge-click', 'node-dblclick', 'loaded', 'error'])

// DOM refs
const twaverContainer = ref(null)
const tooltipRef = ref(null)

// 状态
const loading = ref(false)
const error = ref(null)
const initialized = ref(false)
const loadProgress = ref(0)
const layoutInProgress = ref(false)

// 统计数据
const topoStats = ref({
  cities: 0,
  devices: 0,
  processes: 0,
  objects: 0,
  links: 0,
  alarms: 0
})

// 显示控制
const displayLevel = ref(null)
const alarmFilter = ref('all')
const showGroupRuleDialog = ref(false)
const groupRuleConfig = reactive({
  level1: 'city',
  level2: 'vendor',
  level3: 'none'
})

// Tooltip
const tooltipVisible = ref(false)
const tooltipPos = reactive({ x: 0, y: 0 })
const tooltipData = ref({})

// Twaver 实例
let twaverBox = null
let twaverNetwork = null
let twaverTopo = null
let twaverLoaded = false

// 原始拓扑数据（用于重绘）
let rawTopoData = null

// 加载 Twaver 库
const loadTwaverLibraries = () => {
  return new Promise((resolve) => {
    if (window.twaver && window.StandaloneBncTwaverTopo) {
      resolve(true)
      return
    }

    const scripts = [
      { src: '/assets/routeguard-twaver/vendor/twaver.js', id: 'twaver-lib' },
      { src: '/assets/routeguard-twaver/vendor/routeguard-logictopo.twaver.js', id: 'logictopo-lib' }
    ]

    const loadScript = (index) => {
      if (index >= scripts.length) {
        // 加载主要拓扑逻辑
        const existing = document.getElementById('topology-main')
        if (existing) {
          twaverLoaded = true
          resolve(true)
          return
        }

        const mainScript = document.createElement('script')
        mainScript.id = 'topology-main'
        mainScript.src = '/assets/routeguard-twaver/routeguard-twaver-topology.js?v=' + Date.now()
        mainScript.onload = () => {
          twaverLoaded = true
          resolve(true)
        }
        mainScript.onerror = () => {
          console.warn('Twaver topology script not found, using simplified mode')
          resolve(false)
        }
        document.head.appendChild(mainScript)
        return
      }

      const existing = document.getElementById(scripts[index].id)
      if (existing || !document.querySelector('script[src*="twaver"]')) {
        // 如果已经存在或不存在，尝试加载
        const script = document.createElement('script')
        script.src = scripts[index].src
        script.id = scripts[index].id
        script.onload = () => loadScript(index + 1)
        script.onerror = () => loadScript(index + 1) // 继续
        document.head.appendChild(script)
      } else {
        loadScript(index + 1)
      }
    }

    loadScript(0)
  })
}

// 初始化拓扑
const initTopology = async () => {
  if (!twaverContainer.value) return

  loading.value = true
  error.value = null
  loadProgress.value = 10

  try {
    // 1. 加载 Twaver 库
    loadProgress.value = 20
    const libLoaded = await loadTwaverLibraries()
    loadProgress.value = 40

    // 2. 获取拓扑数据
    const res = await topologyApi.get({ scanRunId: props.scanRunId })
    if (res.code !== 0 || !res.data) {
      throw new Error(res.message || '获取拓扑数据失败')
    }

    rawTopoData = res.data
    loadProgress.value = 60

    // 更新统计
    updateStats(rawTopoData)
    loadProgress.value = 80

    // 3. 渲染拓扑
    if (libLoaded && window.StandaloneBncTwaverTopo) {
      await renderWithTwaver(rawTopoData)
    } else {
      renderSimplified(rawTopoData)
    }

    loadProgress.value = 100
    initialized.value = true
    emit('loaded', topoStats.value)

  } catch (e) {
    console.error('Topology init failed:', e)
    error.value = e.message || '拓扑加载失败'
    emit('error', e)
  } finally {
    loading.value = false
  }
}

// 更新统计
const updateStats = (data) => {
  const nodes = data.nodes || []
  const points = data.points || []
  const links = data.links || []
  const alarmData = data.alarmData || {}

  topoStats.value = {
    cities: nodes.filter(n => n.hierarchyLevel === 1).length,
    devices: nodes.filter(n => n.hierarchyLevel === 2).length,
    processes: nodes.filter(n => n.hierarchyLevel === 3).length,
    objects: points.length,
    links: links.length,
    alarms: (alarmData.alarmList || []).length
  }
}

// 使用 Twaver 渲染
const renderWithTwaver = async (topoData) => {
  if (!window.StandaloneBncTwaverTopo) {
    renderSimplified(topoData)
    return
  }

  layoutInProgress.value = true

  try {
    // 构建适配器数据
    const adapterData = buildTwaverAdapterData(topoData)
    window.BNCTWAVER_TOPO_DATA = adapterData

    // 初始化 Twaver 拓扑
    twaverTopo = new window.StandaloneBncTwaverTopo({
      container: twaverContainer.value,
      store: {
        state: {
          mcn: adapterData
        }
      }
    })

    twaverBox = twaverTopo.box
    twaverNetwork = twaverTopo.network

    if (twaverNetwork) {
      // 绑定事件
      bindTwaverEvents()
    }

    // 应用初始布局
    if (twaverTopo.autoLayoutTopology) {
      twaverTopo.autoLayoutTopology()
    }

    // 自适应视口
    if (twaverTopo.applyInitialViewport) {
      nextTick(() => {
        twaverTopo.applyInitialViewport()
      })
    }

  } catch (e) {
    console.error('Twaver render error:', e)
    renderSimplified(topoData)
  } finally {
    layoutInProgress.value = false
  }
}

// 构建 Twaver 适配器数据
const buildTwaverAdapterData = (topoData) => {
  const alarmData = topoData.alarmData || {}
  const topoResStatInfo = topoData.topoResStatInfo || {}

  return {
    __routeguardAdapter: true,
    source: 'RouteGuard',
    generatedAt: new Date().toISOString(),
    topoData: {
      fullVgId: 'routeguard_root',
      vgId: 'routeguard_root',
      topoId: 'routeguard_igp_twaver',
      currentGroupName: 'RouteGuard IGP 传播拓扑',
      nodes: topoData.nodes || [],
      points: topoData.points || [],
      linknodes: topoData.links || [],
      links: topoData.links || [],
      topoResStatInfo: {
        ...topoResStatInfo,
        source: 'RouteGuard'
      }
    },
    alarmData: {
      nodeData: alarmData.nodeData || [],
      alarmList: alarmData.alarmList || [],
      alarmStat: alarmData.alarmStat || { critical: 0, major: 0, minor: 0, warning: 0, info: 0 }
    },
    mcnData: { cpDevList: [], upDevList: [], chanStatusList: [] },
    performanceData: {}
  }
}

// 绑定 Twaver 事件
const bindTwaverEvents = () => {
  if (!twaverNetwork) return

  // 鼠标悬停
  twaverNetwork.addInteractionListener((e) => {
    if (e.kind === 'mouseOver') {
      const element = e.element
      if (element) {
        showTooltip(element, e)
      }
    } else if (e.kind === 'mouseOut') {
      hideTooltip()
    }
  })

  // 点击选中
  twaverNetwork.addPropertyChangeListener((e) => {
    if (e.property === 'selectedElement') {
      const elem = e.newValue
      if (elem) {
        handleElementClick(elem)
      }
    }
  })
}

// 显示提示框
const showTooltip = (element, event) => {
  if (!element) return

  // 获取元素信息
  const data = element.getClient?.() || {}
  const name = element.getName?.() || data.pointName || '未知'

  tooltipData.value = {
    pointId: element.pointId || element.getId?.() || '',
    pointName: name,
    nodeServType: data.nodeServType || data.devProp || '',
    city: data.city || '',
    processKey: data.processKey || '',
    interfaceName: data.routeguard?.interfaceName || '',
    alarmLevel: getAlarmLevel(element)
  }

  // 计算位置
  const containerRect = twaverContainer.value.getBoundingClientRect()
  tooltipPos.x = event.clientX - containerRect.left + 10
  tooltipPos.y = event.clientY - containerRect.top + 10

  // 边界检测
  if (tooltipRef.value) {
    const tipRect = tooltipRef.value.getBoundingClientRect()
    if (tooltipPos.x + tipRect.width > containerRect.width) {
      tooltipPos.x = containerRect.width - tipRect.width - 10
    }
    if (tooltipPos.y + tipRect.height > containerRect.height) {
      tooltipPos.y = containerRect.height - tipRect.height - 10
    }
  }

  tooltipVisible.value = true
}

// 隐藏提示框
const hideTooltip = () => {
  tooltipVisible.value = false
}

// 获取告警级别
const getAlarmLevel = (element) => {
  if (!element) return 0
  const alarmData = element.getAlarmData?.()
  return alarmData?.getLevel?.() || 0
}

// 处理元素点击
const handleElementClick = (element) => {
  if (!element) return

  const data = element.getClient?.() || {}

  // 判断是节点还是边
  if (data.aPointId || data.fId) {
    // Link 边
    emit('edge-click', {
      pointId: element.pointId || element.getId?.(),
      linkType: data.linkType || data.type,
      from: data.aPointId || data.fId,
      to: data.zPointId || data.tId,
      riskLevel: data.routeguard?.riskLevel || 0,
      riskReasons: data.routeguard?.risk_reasons || [],
      circuit: data.circuit
    })
  } else {
    // 节点
    emit('node-click', {
      pointId: element.pointId || element.getId?.(),
      pointName: element.getName?.(),
      nodeServType: data.nodeServType,
      city: data.city,
      deviceId: data.deviceId,
      processKey: data.processKey,
      processKind: data.processKind,
      processId: data.processId,
      interfaceName: data.routeguard?.interfaceName,
      vendor: data.vendor,
      device: data.device
    })
  }
}

// 简化渲染模式（Canvas 绑定）
const renderSimplified = (topoData) => {
  if (!twaverContainer.value) return

  const container = twaverContainer.value
  container.innerHTML = ''

  // 创建 SVG 容器
  const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg')
  svg.setAttribute('width', '100%')
  svg.setAttribute('height', '100%')
  svg.style.background = '#1a1a2e'
  container.appendChild(svg)

  const points = topoData.points || []
  const links = topoData.links || []
  const alarmData = topoData.alarmData || {}
  const nodeAlarmMap = new Map(
    (alarmData.nodeData || []).map(n => [n.pointId, n])
  )

  // 计算布局
  const padding = 100
  const nodeWidth = 140
  const nodeHeight = 70
  const cols = Math.ceil(Math.sqrt(points.length))
  const rows = Math.ceil(points.length / cols)
  const cellWidth = Math.max(nodeWidth + 40, (container.clientWidth - padding * 2) / cols)
  const cellHeight = Math.max(nodeHeight + 40, (container.clientHeight - padding * 2) / Math.max(rows, 1))

  // 存储节点位置
  const nodePositions = new Map()

  // 绘制边
  const linkGroup = document.createElementNS('http://www.w3.org/2000/svg', 'g')
  linkGroup.setAttribute('class', 'links')
  svg.appendChild(linkGroup)

  links.forEach(link => {
    const from = link.aPointId || link.fId
    const to = link.zPointId || link.tId
    if (!from || !to) return

    const line = document.createElementNS('http://www.w3.org/2000/svg', 'line')
    line.setAttribute('data-link-id', link.pointId || link.linkId)

    const riskLevel = link.routeguard?.riskLevel || 0
    if (riskLevel >= 4) {
      line.setAttribute('stroke', '#f56c6c')
      line.setAttribute('stroke-dasharray', '5,5')
    } else if (riskLevel >= 3) {
      line.setAttribute('stroke', '#e6a23c')
    } else {
      line.setAttribute('stroke', '#67c23a')
    }
    line.setAttribute('stroke-width', '2')
    line.setAttribute('opacity', '0.7')
    linkGroup.appendChild(line)
  })

  // 绘制节点
  const nodeGroup = document.createElementNS('http://www.w3.org/2000/svg', 'g')
  nodeGroup.setAttribute('class', 'nodes')
  svg.appendChild(nodeGroup)

  points.forEach((point, index) => {
    if (point.pointType === 'np') return // 跳过分组节点

    const col = index % cols
    const row = Math.floor(index / cols)
    const x = padding + col * cellWidth + cellWidth / 2
    const y = padding + row * cellHeight + cellHeight / 2

    nodePositions.set(point.pointId, { x, y, point })

    // 获取告警级别
    const alarm = nodeAlarmMap.get(point.pointId)
    const alarmLevel = alarm?.alarmlevel || 0

    // 节点颜色
    let fill = '#409eff'
    if (alarmLevel >= 5) fill = '#f56c6c'
    else if (alarmLevel >= 4) fill = '#e6a23c'
    else if (alarmLevel >= 3) fill = '#67c23a'

    // 创建节点组
    const g = document.createElementNS('http://www.w3.org/2000/svg', 'g')
    g.setAttribute('class', 'node')
    g.setAttribute('data-point-id', point.pointId)
    g.style.cursor = 'pointer'

    // 矩形背景
    const rect = document.createElementNS('http://www.w3.org/2000/svg', 'rect')
    rect.setAttribute('x', x - nodeWidth / 2)
    rect.setAttribute('y', y - nodeHeight / 2)
    rect.setAttribute('width', nodeWidth)
    rect.setAttribute('height', nodeHeight)
    rect.setAttribute('rx', '6')
    rect.setAttribute('fill', fill)
    rect.setAttribute('opacity', '0.9')
    g.appendChild(rect)

    // 类型标签
    const typeLabel = document.createElementNS('http://www.w3.org/2000/svg', 'text')
    typeLabel.setAttribute('x', x - nodeWidth / 2 + 8)
    typeLabel.setAttribute('y', y - nodeHeight / 2 + 18)
    typeLabel.setAttribute('fill', '#fff')
    typeLabel.setAttribute('font-size', '10')
    typeLabel.setAttribute('opacity', '0.8')
    typeLabel.textContent = point.nodeServType || '对象'
    g.appendChild(typeLabel)

    // 名称
    const nameLabel = document.createElementNS('http://www.w3.org/2000/svg', 'text')
    nameLabel.setAttribute('x', x)
    nameLabel.setAttribute('y', y + 5)
    nameLabel.setAttribute('text-anchor', 'middle')
    nameLabel.setAttribute('fill', '#fff')
    nameLabel.setAttribute('font-size', '12')
    nameLabel.setAttribute('font-weight', 'bold')
    const displayName = (point.pointName || '').length > 14
      ? (point.pointName || '').substring(0, 14) + '...'
      : (point.pointName || '')
    nameLabel.textContent = displayName
    g.appendChild(nameLabel)

    // 城市标签
    if (point.city) {
      const cityLabel = document.createElementNS('http://www.w3.org/2000/svg', 'text')
      cityLabel.setAttribute('x', x)
      cityLabel.setAttribute('y', y + 20)
      cityLabel.setAttribute('text-anchor', 'middle')
      cityLabel.setAttribute('fill', '#fff')
      cityLabel.setAttribute('font-size', '10')
      cityLabel.setAttribute('opacity', '0.7')
      cityLabel.textContent = point.city
      g.appendChild(cityLabel)
    }

    // 告警图标
    if (alarmLevel > 0) {
      const alarmCircle = document.createElementNS('http://www.w3.org/2000/svg', 'circle')
      alarmCircle.setAttribute('cx', x + nodeWidth / 2 - 12)
      alarmCircle.setAttribute('cy', y - nodeHeight / 2 + 12)
      alarmCircle.setAttribute('r', '8')
      alarmCircle.setAttribute('fill', alarmLevel >= 4 ? '#f56c6c' : '#e6a23c')
      g.appendChild(alarmCircle)

      const alarmText = document.createElementNS('http://www.w3.org/2000/svg', 'text')
      alarmText.setAttribute('x', x + nodeWidth / 2 - 12)
      alarmText.setAttribute('y', y - nodeHeight / 2 + 16)
      alarmText.setAttribute('text-anchor', 'middle')
      alarmText.setAttribute('fill', '#fff')
      alarmText.setAttribute('font-size', '10')
      alarmText.setAttribute('font-weight', 'bold')
      alarmText.textContent = alarmLevel
      g.appendChild(alarmText)
    }

    // 绑定事件
    g.addEventListener('click', () => handleNodeClick(point))
    g.addEventListener('dblclick', () => handleNodeDblClick(point))
    g.addEventListener('mouseenter', (e) => handleNodeHover(point, e))
    g.addEventListener('mouseleave', () => hideTooltip())

    nodeGroup.appendChild(g)
  })

  // 更新边位置
  const updateLinkPositions = () => {
    const linkLines = linkGroup.querySelectorAll('line')
    linkLines.forEach(line => {
      const linkId = line.getAttribute('data-link-id')
      const link = links.find(l => (l.pointId || l.linkId) === linkId)
      if (!link) return

      const fromPos = nodePositions.get(link.aPointId || link.fId)
      const toPos = nodePositions.get(link.zPointId || link.tId)
      if (fromPos && toPos) {
        line.setAttribute('x1', fromPos.x + nodeWidth / 2)
        line.setAttribute('y1', fromPos.y)
        line.setAttribute('x2', toPos.x - nodeWidth / 2)
        line.setAttribute('y2', toPos.y)
      }
    })
  }

  updateLinkPositions()

  // 绑定边点击
  linkGroup.querySelectorAll('line').forEach(line => {
    line.addEventListener('click', () => {
      const linkId = line.getAttribute('data-link-id')
      const link = links.find(l => (l.pointId || l.linkId) === linkId)
      if (link) handleEdgeClick(link)
    })
    line.style.cursor = 'pointer'
  })
}

// 节点点击
const handleNodeClick = (point) => {
  emit('node-click', {
    pointId: point.pointId,
    pointName: point.pointName,
    nodeServType: point.nodeServType,
    city: point.city,
    deviceId: point.routeguard?.deviceId,
    processKey: point.routeguard?.processKey,
    interfaceName: point.routeguard?.interfaceName
  })
}

// 节点双击
const handleNodeDblClick = (point) => {
  emit('node-dblclick', {
    pointId: point.pointId,
    pointName: point.pointName
  })
}

// 边点击
const handleEdgeClick = (link) => {
  emit('edge-click', {
    pointId: link.pointId || link.linkId,
    linkType: link.linkType,
    from: link.aPointId || link.fId,
    to: link.zPointId || link.tId,
    riskLevel: link.routeguard?.riskLevel || 0,
    riskReasons: link.routeguard?.risk_reasons || [],
    circuit: link.circuit
  })
}

// 节点悬浮
const handleNodeHover = (point, event) => {
  tooltipData.value = {
    pointId: point.pointId,
    pointName: point.pointName,
    nodeServType: point.nodeServType,
    city: point.city,
    processKey: point.routeguard?.processKey,
    interfaceName: point.routeguard?.interfaceName,
    alarmLevel: 0
  }

  const containerRect = twaverContainer.value.getBoundingClientRect()
  tooltipPos.x = event.clientX - containerRect.left + 10
  tooltipPos.y = event.clientY - containerRect.top + 10

  tooltipVisible.value = true
}

// 刷新
const refreshTopology = () => {
  ElMessage.success('正在刷新拓扑...')
  initTopology()
}

// 放大
const zoomIn = () => {
  if (twaverNetwork) {
    twaverNetwork.zoomIn()
  } else {
    ElMessage.info('放大')
  }
}

// 缩小
const zoomOut = () => {
  if (twaverNetwork) {
    twaverNetwork.zoomOut()
  } else {
    ElMessage.info('缩小')
  }
}

// 适应画布
const fitToCanvas = () => {
  if (twaverNetwork) {
    twaverNetwork.zoomOverview()
  } else if (twaverTopo?.applyInitialViewport) {
    twaverTopo.applyInitialViewport()
  }
}

// 层级变化
const handleDisplayLevelChange = (level) => {
  if (twaverTopo?.applyDisplayLevel) {
    twaverTopo._displayLevel = level
    twaverTopo.applyDisplayLevel()
  }
}

// 告警过滤
const handleAlarmFilter = ({ action }) => {
  alarmFilter.value = action
  if (twaverTopo?.filterByAlarmLevel) {
    twaverTopo.filterByAlarmLevel(action)
  }
}

// 查看节点详情
const viewNodeDetail = () => {
  if (tooltipData.value.pointId) {
    const point = rawTopoData?.points?.find(p => p.pointId === tooltipData.value.pointId)
    if (point) {
      handleNodeClick(point)
    }
  }
  hideTooltip()
}

// 应用分组规则
const applyGroupRule = () => {
  showGroupRuleDialog.value = false
  ElMessage.success('分组规则已应用')
  // 重新构建拓扑
  initTopology()
}

// 按类型筛选
const filterByType = (type) => {
  ElMessage.info(`筛选 ${type} 类型`)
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

// 导出方法
defineExpose({
  initTopology,
  refreshTopology,
  zoomIn,
  zoomOut,
  fitToCanvas,
  getStats: () => topoStats.value
})

onMounted(() => {
  // 页面加载时显示统计预览，不自动初始化 Twaver
  // 用户点击"加载拓扑图"按钮后才初始化
})

onUnmounted(() => {
  // 清理 Twaver 实例
  if (twaverTopo) {
    try {
      twaverTopo.dispose?.()
      twaverTopo.network?.dispose?.()
    } catch (e) {
      console.warn('Twaver cleanup error:', e)
    }
  }
})

// 监听数据变化
watch(() => props.scanRunId, () => {
  if (initialized.value) {
    initTopology()
  }
})
</script>

<style lang="scss" scoped>
.topology-graph-container {
  position: relative;
  width: 100%;
  height: 100%;
  background: #1a1a2e;
  border-radius: 4px;
  overflow: hidden;

  .twaver-container {
    width: 100%;
    height: 100%;
    overflow: hidden;
  }

  .loading-overlay,
  .error-overlay {
    position: absolute;
    top: 0;
    left: 0;
    right: 0;
    bottom: 0;
    display: flex;
    flex-direction: column;
    align-items: center;
    justify-content: center;
    background: rgba(26, 26, 46, 0.95);
    z-index: 100;

    .el-icon {
      font-size: 48px;
      margin-bottom: 16px;
      color: #409eff;
    }

    span {
      font-size: 14px;
      color: #909399;
      margin-bottom: 16px;
    }
  }

  .error-overlay .el-icon {
    color: #f56c6c;
  }

  .stats-preview {
    position: absolute;
    top: 50%;
    left: 50%;
    transform: translate(-50%, -50%);
    background: rgba(255, 255, 255, 0.95);
    border-radius: 8px;
    padding: 24px;
    min-width: 480px;
    box-shadow: 0 4px 20px rgba(0, 0, 0, 0.3);

    .preview-header {
      display: flex;
      justify-content: space-between;
      align-items: center;
      margin-bottom: 16px;

      .preview-title {
        font-size: 16px;
        font-weight: 600;
        color: #303133;
      }
    }

    .stats-grid {
      display: grid;
      grid-template-columns: repeat(3, 1fr);
      gap: 16px;

      .stat-item {
        display: flex;
        align-items: center;
        gap: 12px;
        padding: 12px;
        border-radius: 6px;
        background: #f5f7fa;
        cursor: pointer;
        transition: all 0.2s;

        &:hover {
          background: #ecf5ff;
          transform: translateY(-2px);
        }

        &.warning {
          .stat-icon {
            background: #fdf6ec;
            color: #e6a23c;
          }
        }

        .stat-icon {
          width: 48px;
          height: 48px;
          border-radius: 8px;
          display: flex;
          align-items: center;
          justify-content: center;
          background: #ecf5ff;
          color: #409eff;

          .el-icon {
            font-size: 24px;
            margin: 0;
          }
        }

        .stat-content {
          display: flex;
          flex-direction: column;

          .stat-value {
            font-size: 24px;
            font-weight: 700;
            color: #303133;
          }

          .stat-label {
            font-size: 12px;
            color: #909399;
          }
        }
      }
    }
  }

  .topology-toolbar-inline {
    position: absolute;
    top: 12px;
    right: 12px;
    display: flex;
    align-items: center;
    gap: 8px;
    background: rgba(255, 255, 255, 0.95);
    padding: 8px 12px;
    border-radius: 4px;
    box-shadow: 0 2px 8px rgba(0, 0, 0, 0.15);
    z-index: 10;
  }

  .node-tooltip {
    position: absolute;
    background: #fff;
    border-radius: 6px;
    box-shadow: 0 4px 16px rgba(0, 0, 0, 0.2);
    min-width: 200px;
    z-index: 1000;
    pointer-events: auto;

    .tooltip-header {
      display: flex;
      justify-content: space-between;
      align-items: center;
      padding: 10px 12px;
      border-bottom: 1px solid #ebeef5;

      .tooltip-title {
        font-weight: 600;
        color: #303133;
        font-size: 14px;
      }
    }

    .tooltip-body {
      padding: 10px 12px;

      .tooltip-row {
        display: flex;
        justify-content: space-between;
        margin-bottom: 4px;
        font-size: 12px;

        &:last-child {
          margin-bottom: 0;
        }

        .tooltip-label {
          color: #909399;
        }

        .tooltip-value {
          color: #606266;
          font-weight: 500;
        }
      }
    }

    .tooltip-footer {
      padding: 8px 12px;
      border-top: 1px solid #ebeef5;
      text-align: right;
    }
  }

  .layout-mask {
    position: absolute;
    top: 0;
    left: 0;
    right: 0;
    bottom: 0;
    display: flex;
    flex-direction: column;
    align-items: center;
    justify-content: center;
    background: rgba(26, 26, 46, 0.8);
    z-index: 50;

    span {
      color: #fff;
      margin-top: 12px;
      font-size: 14px;
    }
  }
}

.fade-enter-active,
.fade-leave-active {
  transition: opacity 0.3s;
}

.fade-enter-from,
.fade-leave-to {
  opacity: 0;
}

:deep(.el-dropdown-menu__item) {
  display: flex;
  align-items: center;
  gap: 6px;

  &.active {
    background: #ecf5ff;
    color: #409eff;
  }

  .alarm-dot {
    width: 8px;
    height: 8px;
    border-radius: 50%;

    &.critical { background: #f56c6c; }
    &.major { background: #e6a23c; }
    &.minor { background: #67c23a; }
  }
}

.group-rule-config {
  padding: 16px 0;

  .el-select {
    width: 100%;
  }
}
</style>