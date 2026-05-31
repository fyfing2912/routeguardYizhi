<template>
  <div class="device-detail">
    <!-- 设备摘要条 -->
    <div class="detail-summary-bar">
      <div class="dsb-stat" :class="riskToneClass">
        <div class="lbl">风险评分</div>
        <div class="val">{{ audit.riskScore }}</div>
      </div>
      <div class="dsb-stat" :class="{ 'tone-alert': severityCounts.critical || severityCounts.high }">
        <div class="lbl">问题数</div>
        <div class="val">{{ audit.findings?.length || 0 }}</div>
        <div class="sub">
          {{ severityCounts.critical }} 致命 / {{ severityCounts.high }} 严重 / {{ severityCounts.medium }} 一般
        </div>
      </div>
      <div class="dsb-stat" :class="{ 'tone-alert': audit.bidirectionalPairs?.length }">
        <div class="lbl">双向互引</div>
        <div class="val">{{ audit.bidirectionalPairs?.length || 0 }}</div>
        <div class="sub">{{ audit.bidirectionalPairs?.length ? '环路风险点' : '无双向互引' }}</div>
      </div>
      <div class="dsb-stat">
        <div class="lbl">IGP进程</div>
        <div class="val">{{ isisProcesses.length + ospfProcesses.length }}</div>
        <div class="sub">ISIS {{ isisProcesses.length }} · OSPF {{ ospfProcesses.length }}</div>
      </div>
      <div class="dsb-stat">
        <div class="lbl">接口</div>
        <div class="val">{{ interfaces.length }}</div>
        <div class="sub">{{ igpInterfaces.length }} 参与IGP</div>
      </div>
      <div class="dsb-meta">
        <el-tag :type="getVendorTagType(deviceInfo.vendor)" size="small">{{ deviceInfo.vendor || '-' }}</el-tag>
        <span class="mono" style="font-size: 11.5px; color: #64748b; margin-left: 8px">{{ deviceKey }}</span>
      </div>
    </div>

    <div class="detail-grid">
      <!-- 左侧菜单树 -->
      <aside class="detail-tree-side">
        <div class="tree-header">
          <el-input v-model="treeSearch" placeholder="搜索对象..." size="small" clearable />
        </div>
        <div class="tree-body">
          <!-- 审计分类 -->
          <div class="tree-grp" :class="{ open: treeOpenGroups.includes('audit') }">
            <div class="tree-grp-head" @click="toggleTreeGroup('audit')">
              <span class="caret">▶</span>
              <span class="icon">⚠</span>
              <span class="label">审计</span>
              <span class="badge" :class="audit.findings?.length ? 'alert' : 'ok'">{{ audit.findings?.length || 0 }}</span>
            </div>
            <div class="tree-children">
              <template v-if="treeSearch">
                <div
                  v-for="f in filteredAuditFindings"
                  :key="'f-' + f.rule + '-' + f.line"
                  class="tree-leaf"
                  :class="{ active: activeItem === 'finding:' + f.rule + ':' + f.line }"
                  @click="onTreeLeafClick('finding', f)"
                >
                  <span class="lf-tag" :class="f.severity">{{ f.rule }}</span>
                  <span class="lf-name">{{ f.message }}</span>
                  <span class="lf-lns">{{ f.line ? 'L' + f.line : '' }}</span>
                </div>
              </template>
              <template v-else>
                <div
                  v-for="(items, rid) in findingsByRule"
                  :key="'rule-' + rid"
                  class="tree-leaf"
                  :class="{ active: activeItem === 'finding:' + rid + ':' + (items[0]?.line || 0) }"
                  @click="onTreeLeafClick('finding', items[0])"
                >
                  <span class="lf-tag" :class="items[0].severity">{{ rid }}</span>
                  <span class="lf-name">{{ items[0].message }}</span>
                  <span class="lf-lns">{{ items[0].line ? 'L' + items[0].line : '' }}</span>
                </div>
              </template>
            </div>
          </div>

          <!-- IGP进程 -->
          <div class="tree-grp" :class="{ open: treeOpenGroups.includes('proc') }">
            <div class="tree-grp-head" @click="toggleTreeGroup('proc')">
              <span class="caret">▶</span>
              <span class="icon">⊕</span>
              <span class="label">IGP进程</span>
              <span class="badge">{{ isisProcesses.length + ospfProcesses.length }}</span>
            </div>
            <div class="tree-children">
              <div
                v-for="p in isisProcesses"
                :key="'isis-' + p.processId"
                class="tree-leaf"
                :class="{ active: activeItem === 'proc:isis:' + p.processId }"
                @click="onTreeLeafClick('proc', p)"
              >
                <span class="lf-tag isis">ISIS</span>
                <span class="lf-name">{{ p.processId }}{{ p.level ? ' · ' + p.level : '' }}</span>
                <span class="lf-lns">{{ p.interfaceCount }} 接口</span>
              </div>
              <div
                v-for="p in ospfProcesses"
                :key="'ospf-' + p.processId"
                class="tree-leaf"
                :class="{ active: activeItem === 'proc:ospf:' + p.processId }"
                @click="onTreeLeafClick('proc', p)"
              >
                <span class="lf-tag ospf">OSPF</span>
                <span class="lf-name">{{ p.processId }}{{ p.areaId ? ' · ' + p.areaId : '' }}</span>
                <span class="lf-lns">{{ p.interfaceCount }} 接口</span>
              </div>
            </div>
          </div>

          <!-- 接口 (IGP) -->
          <div class="tree-grp" :class="{ open: treeOpenGroups.includes('iface') }">
            <div class="tree-grp-head" @click="toggleTreeGroup('iface')">
              <span class="caret">▶</span>
              <span class="icon">⇆</span>
              <span class="label">接口 (IGP)</span>
              <span class="badge">{{ igpInterfaces.length }}</span>
            </div>
            <div class="tree-children">
              <div
                v-for="i in igpInterfaces"
                :key="'iface-' + i.name"
                class="tree-leaf"
                :class="{ active: activeItem === 'iface:' + i.name }"
                @click="onTreeLeafClick('iface', i)"
              >
                <span class="lf-tag iface">IF</span>
                <span class="lf-name">{{ i.name }}</span>
                <span class="lf-lns">{{ i.lineNo ? 'L' + i.lineNo : '' }}</span>
              </div>
            </div>
          </div>

          <!-- 路由策略 -->
          <div class="tree-grp" :class="{ open: treeOpenGroups.includes('policy') }">
            <div class="tree-grp-head" @click="toggleTreeGroup('policy')">
              <span class="caret">▶</span>
              <span class="icon">📋</span>
              <span class="label">路由策略</span>
              <span class="badge">{{ referencedPolicies.length }}</span>
            </div>
            <div class="tree-children">
              <div
                v-for="name in referencedPolicies"
                :key="'policy-' + name"
                class="tree-leaf"
                :class="{ active: activeItem === 'policy:' + name }"
                @click="onTreeLeafClick('policy', { name })"
              >
                <span class="lf-tag policy">RP</span>
                <span class="lf-name">{{ name }}</span>
              </div>
            </div>
          </div>

          <!-- 前缀列表 -->
          <div class="tree-grp" :class="{ open: treeOpenGroups.includes('prefix') }">
            <div class="tree-grp-head" @click="toggleTreeGroup('prefix')">
              <span class="caret">▶</span>
              <span class="icon">⌖</span>
              <span class="label">IP前缀列表</span>
              <span class="badge">{{ Object.keys(prefixes).length }}</span>
            </div>
            <div class="tree-children">
              <div
                v-for="(pfx, name) in prefixes"
                :key="'prefix-' + name"
                class="tree-leaf"
                :class="{ active: activeItem === 'prefix:' + name }"
                @click="onTreeLeafClick('prefix', { name, pfx })"
              >
                <span class="lf-tag prefix">PFX</span>
                <span class="lf-name">{{ name }}</span>
                <span class="lf-lns">{{ pfx.entries?.length || 0 }} IP</span>
              </div>
            </div>
          </div>
        </div>
      </aside>

      <!-- 右侧画布 -->
      <main class="canvas-area">
        <!-- 工具栏 -->
        <div class="canvas-toolbar">
          <div class="view-mode-tabs">
            <button class="vm-btn" :class="{ active: viewMode === 'graph' }" @click="setViewMode('graph')">
              ☰ 对象图谱
            </button>
            <button class="vm-btn" :class="{ active: viewMode === 'config' }" @click="setViewMode('config')">
              📄 配置文件
            </button>
          </div>
          <div class="vm-meta">
            <span v-if="highlightCounts.isis > 0" class="legend-chip isis">ISIS {{ highlightCounts.isis }}</span>
            <span v-if="highlightCounts.ospf > 0" class="legend-chip ospf">OSPF {{ highlightCounts.ospf }}</span>
            <span v-if="highlightCounts.iface > 0" class="legend-chip iface">接口 {{ highlightCounts.iface }}</span>
            <span v-if="highlightCounts.policy > 0" class="legend-chip policy">策略 {{ highlightCounts.policy }}</span>
            <span v-if="highlightCounts.tag > 0" class="legend-chip tag">Tag {{ highlightCounts.tag }}</span>
            <span v-if="highlightCounts.prefix > 0" class="legend-chip prefix">前缀 {{ highlightCounts.prefix }}</span>
          </div>
          <div v-if="findingLines.length" class="vm-find">
            <strong>{{ findingLines.length }}</strong> 处问题
            <el-button size="small" @click="prevFinding">↑</el-button>
            <el-button size="small" @click="nextFinding">↓</el-button>
          </div>
        </div>

        <div class="canvas-body">
          <!-- 对象图谱 -->
          <div v-if="viewMode === 'graph'" class="graph-pane">
            <div class="gp-head">
              <span class="gp-legend">
                <span><span class="lg-dot" style="background: #a78bfa"></span>ISIS</span>
                <span><span class="lg-dot" style="background: #3b82f6"></span>OSPF</span>
                <span><span class="lg-dot" style="background: #fbbf24"></span>策略</span>
                <span><span class="lg-dot" style="background: #94a3b8"></span>前缀</span>
                <span><span class="lg-dot" style="background: #10b981"></span>接口</span>
                <span style="color: #7c3aed">— 紫线 = 进程互引</span>
                <span style="color: #dc2626">— 红线 = 共享策略</span>
              </span>
            </div>
            <div class="gp-explain">
              <strong>读图方式</strong>
              <span>从IGP进程出发，看它引用哪些策略/前缀/接口，再关注紫色进程互引和红色共享策略</span>
            </div>
            <div class="gp-svg-wrap" ref="graphWrap">
              <svg ref="graphSvg" class="gp-svg" :viewBox="`0 0 ${svgWidth} ${svgHeight}`">
                <!-- 连线 -->
                <g class="edges">
                  <g v-for="edge in graphEdges" :key="edge.id">
                    <line
                      :x1="edge.x1" :y1="edge.y1"
                      :x2="edge.x2" :y2="edge.y2"
                      :class="['gp-edge', edge.type, { 'gp-related': activeItem === edge.from || activeItem === edge.to }]"
                      :style="edge.style"
                    />
                  </g>
                </g>
                <!-- 节点 -->
                <g class="nodes">
                  <g
                    v-for="node in graphNodes"
                    :key="node.id"
                    :transform="`translate(${node.x}, ${node.y})`"
                    class="gp-node"
                    :class="{
                      'gp-active': activeItem === node.id,
                      'gp-finding-hit': isFindingHit(node.id)
                    }"
                    @click="onNodeClick(node)"
                  >
                    <rect
                      class="gp-node-bg"
                      :class="node.type"
                      x="-60" y="-20"
                      width="120" height="40"
                      rx="6"
                    />
                    <text class="gp-node-text" text-anchor="middle" dy="-4">{{ node.label }}</text>
                    <text class="gp-node-text tt-2" text-anchor="middle" dy="12">{{ node.subLabel }}</text>
                  </g>
                </g>
              </svg>
            </div>
          </div>

          <!-- 配置文件 -->
          <div v-if="viewMode === 'config'" class="cfg-pane">
            <div class="toolbar">
              <el-input
                v-model="searchText"
                placeholder="搜索行内容"
                size="small"
                clearable
                style="max-width: 280px"
              />
              <span v-if="searchResults.length" class="search-stat">
                {{ currentSearchIdx + 1 }} / {{ searchResults.length }}
                <el-button size="small" @click="prevSearch">↑</el-button>
                <el-button size="small" @click="nextSearch">↓</el-button>
              </span>
              <span class="info" style="margin-left: auto; font-size: 11.5px;">
                共 <strong>{{ configLines.length }}</strong> 行
                · 高亮 <strong>{{ highlightLineCount }}</strong> 行
              </span>
            </div>
            <div class="view-shell">
              <div class="config-view-virt" ref="configView">
                <div class="spacer-top" :style="{ height: spacerTop + 'px' }"></div>
                <div id="vs-body">
                  <div
                    v-for="line in visibleLines"
                    :key="line.lineNo"
                    class="line"
                    :class="getLineClass(line)"
                    :id="'L' + line.lineNo"
                    :style="{ height: LINE_H + 'px' }"
                  >
                    <span
                      class="ln"
                      :title="line.findings?.map(f => '[' + f.rule + '] ' + f.message).join(' / ')"
                    >{{ line.lineNo }}</span>
                    <span class="t" v-html="highlightSearch(line.text)"></span>
                  </div>
                </div>
                <div class="spacer-bottom" :style="{ height: spacerBottom + 'px' }"></div>
              </div>
              <!-- 缩略图 -->
              <div class="line-minimap">
                <svg viewBox="0 0 30 100" preserveAspectRatio="none">
                  <rect
                    v-for="(b, i) in minimapBuckets"
                    :key="i"
                    x="0" :y="i"
                    width="30" height="1"
                    :fill="b.color"
                  />
                  <rect
                    class="viewport-indicator"
                    x="0" :y="minimapViewportY"
                    width="30" :height="minimapViewportH"
                  />
                </svg>
              </div>
            </div>
          </div>
        </div>
      </main>
    </div>

    <!-- 焦点模式提示条 -->
    <div v-if="focusMode" class="rg-focus-banner">
      <span class="rg-focus-icon">⚲</span>
      <span class="rg-focus-text">
        聚焦中: <strong>{{ focusLabel }}</strong>
        <span class="rg-focus-meta">显示 {{ focusLineCount }} / {{ configLines.length }} 行</span>
      </span>
      <el-button size="small" @click="exitFocus">退出聚焦</el-button>
    </div>

    <!-- 对象详情弹窗 -->
    <el-dialog
      v-model="objectDialogVisible"
      :title="objectDialogTitle"
      width="500px"
      :destroy-on-close="true"
    >
      <div v-if="selectedObject" class="object-detail">
        <el-descriptions :column="1" border size="small">
          <el-descriptions-item v-if="selectedObject.processId" label="进程ID">
            <code>{{ selectedObject.processId }}</code>
          </el-descriptions-item>
          <el-descriptions-item v-if="selectedObject.kind" label="类型">
            <el-tag :type="selectedObject.kind === 'isis' ? '' : 'primary'" size="small">
              {{ selectedObject.kind.toUpperCase() }}
            </el-tag>
          </el-descriptions-item>
          <el-descriptions-item v-if="selectedObject.level" label="Level">
            <code>{{ selectedObject.level }}</code>
          </el-descriptions-item>
          <el-descriptions-item v-if="selectedObject.areaId" label="Area">
            <code>{{ selectedObject.areaId }}</code>
          </el-descriptions-item>
          <el-descriptions-item v-if="selectedObject.costStyle" label="Cost-Style">
            <code>{{ selectedObject.costStyle }}</code>
          </el-descriptions-item>
          <el-descriptions-item v-if="selectedObject.routerId" label="Router-ID">
            <code>{{ selectedObject.routerId }}</code>
          </el-descriptions-item>
          <el-descriptions-item v-if="selectedObject.lineNo" label="行范围">
            L{{ selectedObject.lineNo }} - L{{ selectedObject.endLineNo }}
          </el-descriptions-item>
          <el-descriptions-item v-if="selectedObject.interfaceCount" label="接口数">
            {{ selectedObject.interfaceCount }}
          </el-descriptions-item>
        </el-descriptions>

        <template v-if="selectedObject.imports?.length">
          <el-divider>重分发</el-divider>
          <div v-for="im in selectedObject.imports" :key="im.line" class="import-item">
            <el-tag size="small">L{{ im.line }}</el-tag>
            <code>{{ im.text }}</code>
          </div>
        </template>

        <template v-if="selectedObject.references?.length">
          <el-divider>引用关系</el-divider>
          <div class="reference-list">
            <div v-for="ref in selectedObject.references" :key="ref" class="ref-item">
              <el-tag size="small">{{ ref.type }}</el-tag>
              <code>{{ ref.name }}</code>
            </div>
          </div>
        </template>
      </div>
    </el-dialog>
  </div>
</template>

<script setup>
import { ref, reactive, computed, onMounted, onUnmounted, watch, nextTick } from 'vue'
import { useRoute } from 'vue-router'
import { deviceApi, auditApi } from '@/api'

const route = useRoute()
const deviceKey = route.params.id

// 常量
const LINE_H = 20.5
const BUFFER = 80
const SVG_W = 800
const SVG_H = 500

// 状态
const activeTab = ref('findings')
const viewMode = ref('graph')
const treeSearch = ref('')
const searchText = ref('')
const highlightOnly = ref(false)

const configLoading = ref(false)
const findingsLoading = ref(false)
const activeItem = ref('')
const treeOpenGroups = ref(['audit', 'proc', 'iface', 'policy', 'prefix'])

const configViewRef = ref(null)
const spacerTop = ref(0)
const spacerBottom = ref(0)
const currentSearchIdx = ref(0)

// 设备信息
const deviceInfo = reactive({
  deviceName: '',
  vendor: '',
  city: '',
  lineCount: 0,
  isisCount: 0,
  ospfCount: 0
})

// 配置行
const configLines = ref([])

// 分析结果
const isisProcesses = ref([])
const ospfProcesses = ref([])
const interfaces = ref([])
const igpInterfaces = ref([])
const referencedPolicies = ref([])
const prefixes = ref({})

// 审计结果
const audit = reactive({
  riskScore: 0,
  findings: [],
  bidirectionalPairs: [],
  severityCounts: { critical: 0, high: 0, medium: 0, low: 0, info: 0 }
})

// 图谱
const svgWidth = ref(SVG_W)
const svgHeight = ref(SVG_H)
const graphNodes = ref([])
const graphEdges = ref([])

// 弹窗
const objectDialogVisible = ref(false)
const objectDialogTitle = ref('')
const selectedObject = ref(null)

// 焦点模式
const focusMode = ref(false)
const focusLabel = ref('')
const focusLineCount = ref(0)
const focusBlocks = ref([])

// 统计
const highlightCounts = computed(() => {
  const c = { isis: 0, ospf: 0, iface: 0, policy: 0, tag: 0, prefix: 0 }
  for (const line of configLines.value) {
    if (line.categories) {
      for (const cat of line.categories) {
        if (cat === 'isis-process') c.isis++
        else if (cat === 'ospf-process') c.ospf++
        else if (cat === 'interface-igp' || cat === 'interface') c.iface++
        else if (cat === 'route-policy') c.policy++
        else if (cat === 'tag') c.tag++
        else if (cat === 'prefix-list') c.prefix++
      }
    }
  }
  return c
})

const severityCounts = computed(() => {
  const c = { critical: 0, high: 0, medium: 0, low: 0, info: 0 }
  for (const f of audit.findings) {
    if (c[f.severity] !== undefined) c[f.severity]++
  }
  return c
})

const riskToneClass = computed(() => {
  if (audit.riskScore >= 60) return 'tone-alert'
  if (audit.riskScore >= 25) return 'tone-warn'
  return 'tone-success'
})

// 按规则分组的问题
const findingsByRule = computed(() => {
  const byRule = {}
  for (const f of audit.findings) {
    if (!byRule[f.rule]) byRule[f.rule] = []
    byRule[f.rule].push(f)
  }
  return byRule
})

// 过滤树搜索
const filteredAuditFindings = computed(() => {
  if (!treeSearch.value) return audit.findings
  const q = treeSearch.value.toLowerCase()
  return audit.findings.filter(f =>
    f.rule.toLowerCase().includes(q) ||
    f.message.toLowerCase().includes(q)
  )
})

// 问题行号列表
const findingLines = computed(() => {
  return [...new Set(audit.findings.filter(f => f.line).map(f => f.line))].sort((a, b) => a - b)
})

// 高亮行数
const highlightLineCount = computed(() => {
  return configLines.value.filter(l => l.categories && l.categories.length > 0).length
})

// 搜索结果
const searchResults = computed(() => {
  if (!searchText.value) return []
  const q = searchText.value.toLowerCase()
  return configLines.value
    .filter(l => l.text.toLowerCase().includes(q))
    .map(l => l.lineNo)
})

// 可视行
const visibleLines = computed(() => {
  const scrollTop = configViewRef.value?.scrollTop || 0
  const total = configLines.value.length
  const visStart = Math.max(0, Math.floor(scrollTop / LINE_H) - BUFFER)
  const visEnd = Math.min(total, Math.ceil((scrollTop + (configViewRef.value?.clientHeight || 600)) / LINE_H) + BUFFER)

  // 更新 spacer
  spacerTop.value = visStart * LINE_H
  spacerBottom.value = (total - visEnd) * LINE_H

  return configLines.value.slice(visStart, visEnd)
})

// 缩略图
const minimapBuckets = computed(() => {
  const BUCKET = 100
  const total = configLines.value.length
  const buckets = Math.ceil(total / BUCKET)
  const result = []
  for (let b = 0; b < buckets; b++) {
    const start = b * BUCKET
    const end = Math.min(total, (b + 1) * BUCKET)
    let color = 'transparent'
    for (let l = start; l < end; l++) {
      const line = configLines.value[l]
      if (!line) continue
      if (line.findings?.length) { color = '#ef4444'; break }
      if (line.categories?.includes('isis-process')) { color = 'rgba(124, 58, 237, 0.5)'; break }
      if (line.categories?.includes('ospf-process')) { color = 'rgba(37, 99, 235, 0.5)'; break }
      if (line.categories?.includes('interface-igp') || line.categories?.includes('interface')) { color = 'rgba(5, 150, 105, 0.4)'; break }
      if (line.categories?.includes('route-policy')) { color = 'rgba(217, 119, 6, 0.4)'; break }
      if (line.categories?.includes('tag')) { color = 'rgba(202, 138, 4, 0.6)'; break }
      if (line.categories?.includes('prefix-list')) { color = 'rgba(100, 116, 139, 0.3)'; break }
    }
    result.push({ color })
  }
  return result
})

const minimapViewportY = computed(() => {
  if (!configViewRef.value) return 0
  const scrollTop = configViewRef.value.scrollTop
  const total = configLines.value.length
  return (scrollTop / LINE_H / total) * 100
})

const minimapViewportH = computed(() => {
  if (!configViewRef.value) return 10
  const h = configViewRef.value.clientHeight
  const total = configLines.value.length
  return Math.max(1, (h / LINE_H / total) * 100)
})

// 加载设备详情
const loadDeviceDetail = async () => {
  configLoading.value = true
  try {
    const res = await deviceApi.get(deviceKey)
    if (res.code === 0 && res.data) {
      Object.assign(deviceInfo, res.data.info || {})

      const analysis = res.data.analysis || {}

      // 配置行
      configLines.value = res.data.lines || []

      // ISIS进程
      isisProcesses.value = (analysis.isis || []).map(p => ({
        processId: p.process_id,
        kind: 'isis',
        level: p.is_level,
        costStyle: p.cost_style,
        lineNo: p.header_line,
        endLineNo: p.end_line,
        interfaceCount: p.interface_count || 0,
        routerId: p.net,
        imports: p.imports || []
      }))

      // OSPF进程
      ospfProcesses.value = (analysis.ospf || []).map(p => ({
        processId: p.process_id,
        kind: p.kind || 'ospf',
        areaId: p.area_signature || p.interface_area_signature,
        costStyle: p.cost_style,
        lineNo: p.header_line,
        endLineNo: p.end_line,
        interfaceCount: p.interface_count || 0,
        routerId: p.router_id,
        imports: p.imports || []
      }))

      // 接口
      interfaces.value = (analysis.interfaces || []).map(i => ({
        name: i.name,
        lineNo: i.header_line,
        description: i.description,
        ipAddress: i.ip_address,
        igpCost: i.isis_cost,
        bfdEnabled: i.bfd_enabled,
        attachedProcesses: i.attached_processes || []
      }))
      igpInterfaces.value = interfaces.value.filter(i => i.attachedProcesses?.length)

      // 引用策略
      referencedPolicies.value = analysis.referenced_policies || []

      // 前缀列表
      prefixes.value = analysis.prefixes_parsed || {}

      // 审计结果
      const auditData = analysis.audit || {}
      audit.riskScore = auditData.risk_score || 0
      audit.findings = (auditData.findings || []).map(f => ({
        rule: f.rule,
        severity: f.severity,
        message: f.message,
        line: f.evidence?.line
      }))
      audit.bidirectionalPairs = auditData.bidirectional_pairs || []

      // 给配置行标记categories和findings
      for (const line of configLines.value) {
        line.categories = line.categories || []
        const lineFindings = audit.findings.filter(f => f.line === line.lineNo)
        if (lineFindings.length) line.findings = lineFindings
      }

      // 构建图谱
      buildGraph()
    }
  } catch (e) {
    console.error('加载设备详情失败', e)
    // 使用mock数据
    loadMockData()
  } finally {
    configLoading.value = false
  }
}

// Mock数据
const loadMockData = () => {
  deviceInfo.deviceName = deviceKey
  deviceInfo.vendor = 'huawei'
  deviceInfo.lineCount = 500

  isisProcesses.value = [
    { processId: '100', kind: 'isis', level: 'Level-2', costStyle: 'wide', lineNo: 10, endLineNo: 50, interfaceCount: 5, routerId: '10.0.1.1' },
    { processId: '200', kind: 'isis', level: 'Level-1', costStyle: 'wide', lineNo: 100, endLineNo: 150, interfaceCount: 3, routerId: '10.0.2.1' }
  ]
  ospfProcesses.value = [
    { processId: '1', kind: 'ospf', areaId: '0', costStyle: 'compatible', lineNo: 200, endLineNo: 300, interfaceCount: 4, routerId: '10.1.1.1' }
  ]

  igpInterfaces.value = [
    { name: 'GE0/0/1', lineNo: 30, description: 'To-Core-01', ipAddress: '10.1.1.1/30', attachedProcesses: [{ kind: 'isis', process_id: '100' }] },
    { name: 'GE0/0/2', lineNo: 60, description: 'To-Core-02', ipAddress: '10.1.1.5/30', attachedProcesses: [{ kind: 'ospf', process_id: '1' }] }
  ]

  referencedPolicies.value = ['POLICY-EXPORT-ISIS', 'POLICY-IMPORT-OSPF']
  prefixes.value = {
    'PREFIX-CUSTOMER-A': { entries: [{ network: '192.168.1.0/24', action: 'permit' }] },
    'PREFIX-CUSTOMER-B': { entries: [{ network: '10.10.0.0/16', action: 'permit' }] }
  }

  audit.riskScore = 45
  audit.findings = [
    { rule: 'DM-COST-STYLE', severity: 'medium', message: 'OSPF进程1 cost-style配置不一致', line: 220 },
    { rule: 'LR-COST', severity: 'high', message: '与对端设备GE0/0/1接口cost值不一致', line: 35 },
    { rule: 'DM-AUTH', severity: 'high', message: 'ISIS进程100未配置认证', line: 15 }
  ]
  audit.bidirectionalPairs = [{ from: 'isis-100', to: 'ospf-1' }]

  // 生成mock配置行
  configLines.value = generateMockConfig()

  buildGraph()
}

// 生成mock配置
const generateMockConfig = () => {
  const lines = []
  const configs = [
    { lineNo: 1, text: '#', categories: [] },
    { lineNo: 2, text: '# Huawei VRP Configuration File', categories: [] },
    { lineNo: 3, text: '#', categories: [] },
    { lineNo: 4, text: 'sysname R01-CORE-01', categories: [] },
    { lineNo: 5, text: '#', categories: [] },
    // ISIS进程
    { lineNo: 10, text: 'isis 100', categories: ['isis-process'] },
    { lineNo: 11, text: ' is-level level-2', categories: ['isis-process'] },
    { lineNo: 12, text: ' cost-style wide', categories: ['isis-process'] },
    { lineNo: 13, text: ' network-entity-name 49.0001.0010.0001.0001.00', categories: ['isis-process'] },
    { lineNo: 14, text: ' #import-route direct', categories: ['isis-process'] },
    { lineNo: 15, text: ' import-route direct route-policy POLICY-EXPORT-ISIS', categories: ['isis-process', 'route-policy'] },
    { lineNo: 16, text: ' apply tag 100', categories: ['isis-process', 'tag'] },
    // 接口
    { lineNo: 30, text: 'interface GigabitEthernet0/0/1', categories: ['interface'] },
    { lineNo: 31, text: ' description To-Core-01', categories: ['interface'] },
    { lineNo: 32, text: ' ip address 10.1.1.1 255.255.255.252', categories: ['interface'] },
    { lineNo: 33, text: ' isis enable 100', categories: ['interface', 'interface-igp', 'isis-process'] },
    { lineNo: 34, text: ' isis cost 10', categories: ['interface', 'interface-igp'] },
    { lineNo: 35, text: ' isis bfd enable', categories: ['interface', 'interface-igp'] },
    // ISIS进程2
    { lineNo: 100, text: 'isis 200', categories: ['isis-process'] },
    { lineNo: 101, text: ' is-level level-1', categories: ['isis-process'] },
    // OSPF
    { lineNo: 200, text: 'ospf 1', categories: ['ospf-process'] },
    { lineNo: 201, text: ' area 0.0.0.0', categories: ['ospf-process'] },
    { lineNo: 202, text: ' cost-style compatible', categories: ['ospf-process'] },
    { lineNo: 203, text: ' router-id 10.1.1.1', categories: ['ospf-process'] },
    { lineNo: 204, text: ' import-route ospf 200', categories: ['ospf-process'] },
    { lineNo: 205, text: ' import-route isis 100 route-policy POLICY-IMPORT-OSPF', categories: ['ospf-process', 'route-policy'] },
    // 前缀列表
    { lineNo: 300, text: 'ip ip-prefix PREFIX-CUSTOMER-A index 10 permit 192.168.1.0 24', categories: ['prefix-list'] },
    { lineNo: 301, text: 'ip ip-prefix PREFIX-CUSTOMER-A index 20 permit 10.10.0.0 16', categories: ['prefix-list'] },
    // 路由策略
    { lineNo: 400, text: 'route-policy POLICY-EXPORT-ISIS permit node 10', categories: ['route-policy'] },
    { lineNo: 401, text: ' if-match ip-prefix PREFIX-CUSTOMER-A', categories: ['route-policy', 'prefix-list'] },
    { lineNo: 402, text: ' apply tag 200', categories: ['route-policy', 'tag'] },
  ]

  // 补充到500行
  for (let i = 0; i < 500; i++) {
    const existing = lines.find(l => l.lineNo === i + 1)
    if (existing) {
      lines.push(existing)
    } else {
      lines.push({ lineNo: i + 1, text: ` # Configuration line ${i + 1}`, categories: [] })
    }
  }

  return lines.sort((a, b) => a.lineNo - b.lineNo)
}

// 构建图谱
const buildGraph = () => {
  const nodes = []
  const edges = []
  let x = 100, y = 80
  const COL = 160
  const ROW = 100

  // ISIS进程
  isisProcesses.value.forEach((p, i) => {
    nodes.push({
      id: `proc:isis:${p.processId}`,
      type: 'proc-isis',
      label: `ISIS ${p.processId}`,
      subLabel: p.level || '',
      x: x + i * COL, y
    })
  })

  // OSPF进程
  ospfProcesses.value.forEach((p, i) => {
    nodes.push({
      id: `proc:ospf:${p.processId}`,
      type: 'proc-ospf',
      label: `OSPF ${p.processId}`,
      subLabel: p.areaId || '',
      x: x + (isisProcesses.value.length + i) * COL, y
    })
  })

  // 接口
  igpInterfaces.value.forEach((iface, i) => {
    nodes.push({
      id: `iface:${iface.name}`,
      type: 'iface',
      label: iface.name,
      subLabel: iface.ipAddress?.split('/')[0] || '',
      x: x + (i % 4) * COL, y: y + ROW
    })

    // 进程-接口连线
    iface.attachedProcesses?.forEach(ap => {
      const procNode = nodes.find(n => n.id === `proc:${ap.kind}:${ap.process_id}`)
      if (procNode) {
        edges.push({
          id: `e-${procNode.id}-${iface.name}`,
          from: procNode.id, to: `iface:${iface.name}`,
          type: 'proc-iface',
          x1: procNode.x, y1: procNode.y + 20,
          x2: iface.x, y2: iface.y - 20
        })
      }
    })
  })

  // 策略
  referencedPolicies.value.forEach((name, i) => {
    nodes.push({
      id: `policy:${name}`,
      type: 'policy',
      label: name,
      subLabel: '',
      x: x + (i % 3) * COL, y: y + ROW * 2
    })
  })

  // 前缀
  Object.keys(prefixes.value).forEach((name, i) => {
    nodes.push({
      id: `prefix:${name}`,
      type: 'prefix',
      label: name,
      subLabel: `${prefixes.value[name].entries?.length || 0} IP`,
      x: x + COL * 3, y: y + ROW * 2 + i * 50
    })
  })

  graphNodes.value = nodes
  graphEdges.value = edges
}

// 获取行样式
const getLineClass = (line) => {
  const cls = []
  if (line.categories?.length) {
    cls.push('hl')
    for (const cat of line.categories) {
      if (cat === 'isis-process') cls.push('hl-isis')
      else if (cat === 'ospf-process') cls.push('hl-ospf')
      else if (cat === 'interface-igp' || cat === 'interface') cls.push('hl-iface')
      else if (cat === 'route-policy') cls.push('hl-policy')
      else if (cat === 'tag') cls.push('hl-tag')
      else if (cat === 'prefix-list') cls.push('hl-prefix')
    }
  }
  if (line.findings?.length) cls.push('has-finding')
  if (line.lineNo === flashLineNo.value) cls.push('flash')
  return cls
}

// 高亮搜索
const highlightSearch = (text) => {
  if (!searchText.value) return escapeHtml(text)
  const q = searchText.value
  const idx = text.toLowerCase().indexOf(q.toLowerCase())
  if (idx === -1) return escapeHtml(text)
  const before = escapeHtml(text.substring(0, idx))
  const match = escapeHtml(text.substring(idx, idx + q.length))
  const after = escapeHtml(text.substring(idx + q.length))
  return `${before}<mark class="sm">${match}</mark>${after}`
}

const escapeHtml = (s) => s.replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]))

// 搜索导航
const prevSearch = () => {
  if (!searchResults.value.length) return
  currentSearchIdx.value = (currentSearchIdx.value - 1 + searchResults.value.length) % searchResults.value.length
  jumpToLine(searchResults.value[currentSearchIdx.value])
}

const nextSearch = () => {
  if (!searchResults.value.length) return
  currentSearchIdx.value = (currentSearchIdx.value + 1) % searchResults.value.length
  jumpToLine(searchResults.value[currentSearchIdx.value])
}

// 问题导航
const prevFinding = () => {
  if (!findingLines.value.length) return
  currentFindingIdx.value = (currentFindingIdx.value - 1 + findingLines.value.length) % findingLines.value.length
  jumpToLine(findingLines.value[currentFindingIdx.value])
}

const nextFinding = () => {
  if (!findingLines.value.length) return
  currentFindingIdx.value = (currentFindingIdx.value + 1) % findingLines.value.length
  jumpToLine(findingLines.value[currentFindingIdx.value])
}

const currentFindingIdx = ref(0)
const flashLineNo = ref(null)
let flashTimer = null

// 跳转到行
const jumpToLine = (lineNo) => {
  viewMode.value = 'config'
  nextTick(() => {
    if (!configViewRef.value) return
    configViewRef.value.scrollTop = Math.max(0, (lineNo - 2) * LINE_H)
    flashLineNo.value = lineNo
    if (flashTimer) clearTimeout(flashTimer)
    flashTimer = setTimeout(() => {
      flashLineNo.value = null
      flashTimer = null
    }, 2700)
  })
}

// 树操作
const toggleTreeGroup = (grp) => {
  const idx = treeOpenGroups.value.indexOf(grp)
  if (idx >= 0) {
    treeOpenGroups.value.splice(idx, 1)
  } else {
    treeOpenGroups.value.push(grp)
  }
}

const onTreeLeafClick = (kind, item) => {
  activeItem.value = `${kind}:${item.name || item.processId || item.rule}`

  if (kind === 'finding') {
    if (item.line) jumpToLine(item.line)
    return
  }

  // 打开对象详情
  objectDialogTitle.value = item.name || item.processId || '对象详情'
  selectedObject.value = item
  objectDialogVisible.value = true
}

const onNodeClick = (node) => {
  activeItem.value = node.id

  // 找到对应的对象
  let obj = null
  if (node.id.startsWith('proc:')) {
    const [, kind, pid] = node.id.split(':')
    obj = kind === 'isis'
      ? isisProcesses.value.find(p => p.processId === pid)
      : ospfProcesses.value.find(p => p.processId === pid)
  } else if (node.id.startsWith('iface:')) {
    const name = node.id.split(':')[1]
    obj = igpInterfaces.value.find(i => i.name === name)
  }

  if (obj) {
    objectDialogTitle.value = node.label
    selectedObject.value = obj
    objectDialogVisible.value = true
  }
}

const isFindingHit = (nodeId) => {
  return audit.findings.some(f => {
    // 检查问题是否与该节点相关
    const procMatch = nodeId.includes(f.process_id || '')
    return procMatch
  })
}

// 视图模式
const setViewMode = (mode) => {
  viewMode.value = mode
}

// 焦点模式
const exitFocus = () => {
  focusMode.value = false
  focusBlocks.value = []
}

// 辅助
const getVendorTagType = (vendor) => {
  const map = { huawei: 'warning', zte: '', cisco: 'primary', juniper: 'success' }
  return map[vendor?.toLowerCase()] || 'info'
}

// 滚动事件
const handleScroll = () => {
  if (viewMode.value === 'config') {
    // 触发响应式更新
  }
}

onMounted(() => {
  loadDeviceDetail()

  // 绑定滚动事件
  nextTick(() => {
    const el = document.querySelector('.config-view-virt')
    if (el) {
      el.addEventListener('scroll', handleScroll)
    }
  })
})

onUnmounted(() => {
  const el = document.querySelector('.config-view-virt')
  if (el) {
    el.removeEventListener('scroll', handleScroll)
  }
  if (flashTimer) clearTimeout(flashTimer)
})
</script>

<style lang="scss" scoped>
.device-detail {
  height: 100%;
  display: flex;
  flex-direction: column;

  // 摘要条
  .detail-summary-bar {
    display: flex;
    gap: 16px;
    padding: 12px 16px;
    background: #fff;
    border: 1px solid #e2e8f0;
    border-radius: 8px;
    margin-bottom: 8px;

    .dsb-stat {
      padding: 8px 16px;
      border-radius: 6px;
      min-width: 100px;

      .lbl {
        font-size: 11px;
        color: #64748b;
        text-transform: uppercase;
        letter-spacing: 0.4px;
      }

      .val {
        font-size: 24px;
        font-weight: 700;
        line-height: 1.2;
      }

      .sub {
        font-size: 11px;
        color: #94a3b8;
        margin-top: 2px;
      }

      &.tone-alert .val { color: #dc2626; }
      &.tone-warn .val { color: #d97706; }
      &.tone-success .val { color: #16a34a; }
    }

    .dsb-meta {
      margin-left: auto;
      display: flex;
      align-items: center;
      gap: 8px;
      padding-top: 8px;
    }
  }

  // 主网格
  .detail-grid {
    display: grid;
    grid-template-columns: 280px 1fr;
    gap: 8px;
    flex: 1;
    min-height: 0;

    // 左侧树
    .detail-tree-side {
      background: #fff;
      border: 1px solid #e2e8f0;
      border-radius: 8px;
      display: flex;
      flex-direction: column;
      overflow: hidden;

      .tree-header {
        padding: 8px 10px;
        border-bottom: 1px solid #e2e8f0;
        background: #f8fafc;
      }

      .tree-body {
        flex: 1;
        overflow-y: auto;
        padding: 4px 0;
      }
    }

    // 右侧画布
    .canvas-area {
      background: #fff;
      border: 1px solid #e2e8f0;
      border-radius: 8px;
      display: flex;
      flex-direction: column;
      overflow: hidden;
      min-width: 0;

      .canvas-toolbar {
        display: flex;
        align-items: center;
        gap: 12px;
        padding: 8px 14px;
        border-bottom: 1px solid #e2e8f0;
        background: #f8fafc;

        .vm-btn {
          padding: 5px 14px;
          font-size: 12px;
          cursor: pointer;
          background: #fff;
          border: 1px solid #e2e8f0;
          border-radius: 4px;
          color: #64748b;
          font-family: inherit;

          &:hover { color: #2563eb; border-color: #2563eb; }
          &.active { background: #2563eb; color: #fff; border-color: #2563eb; font-weight: 600; }
        }

        .vm-meta {
          display: flex;
          gap: 6px;
          font-size: 11px;
          color: #64748b;

          .legend-chip {
            padding: 2px 8px;
            border-radius: 10px;
            font-family: ui-monospace, monospace;
            font-weight: 600;

            &.isis { background: #f3eeff; color: #6d28d9; }
            &.ospf { background: #dbeafe; color: #1d4ed8; }
            &.iface { background: #d1fae5; color: #047857; }
            &.policy { background: #fef3c7; color: #b45309; }
            &.tag { background: #fff5d9; color: #ca8a04; }
            &.prefix { background: #e5e7eb; color: #475569; }
          }
        }

        .vm-find {
          margin-left: auto;
          display: flex;
          align-items: center;
          gap: 8px;
          font-size: 11.5px;
          color: #64748b;
        }
      }

      .canvas-body {
        flex: 1;
        overflow: hidden;
      }
    }
  }

  // 树样式
  .tree-grp {
    border-bottom: 1px solid #e2e8f0;

    &:last-child { border-bottom: none; }

    .tree-grp-head {
      display: flex;
      align-items: center;
      gap: 6px;
      padding: 8px 10px;
      cursor: pointer;
      font-size: 12.5px;
      font-weight: 600;
      color: #334155;
      user-select: none;

      &:hover { background: #f1f5f9; }

      .caret {
        display: inline-block;
        width: 12px;
        color: #94a3b8;
        font-size: 10px;
        transition: transform 0.12s;
      }

      .icon { width: 18px; text-align: center; font-size: 14px; }
      .label { flex: 1; }

      .badge {
        font-size: 10px;
        padding: 1px 6px;
        border-radius: 8px;
        background: #f1f5f9;
        color: #64748b;
        font-family: ui-monospace, monospace;

        &.alert { background: #fee2e2; color: #b91c1c; }
        &.ok { background: #dcfce7; color: #16a34a; }
      }
    }

    .tree-children {
      display: none;
      padding: 2px 0 6px;
      background: #fff;
    }

    &.open {
      .tree-grp-head .caret { transform: rotate(90deg); }
      .tree-children { display: block; }
    }
  }

  .tree-leaf {
    display: flex;
    align-items: center;
    gap: 6px;
    padding: 5px 10px 5px 30px;
    cursor: pointer;
    font-size: 11.5px;
    color: #64748b;
    border-left: 2px solid transparent;
    transition: background 0.1s;

    &:hover { background: #eff6ff; color: #334155; }
    &.active { background: #eff6ff; border-left-color: #2563eb; color: #2563eb; font-weight: 600; }

    .lf-tag {
      font-size: 9.5px;
      padding: 0 5px;
      border-radius: 3px;
      font-weight: 700;
      letter-spacing: 0.3px;
      font-family: ui-monospace, monospace;

      &.isis { background: #ede9fe; color: #6d28d9; }
      &.ospf { background: #dbeafe; color: #1d4ed8; }
      &.iface { background: #d1fae5; color: #047857; }
      &.policy { background: #fef3c7; color: #b45309; }
      &.prefix { background: #e5e7eb; color: #475569; }
      &.critical { background: #fee2e2; color: #b91c1c; }
      &.high { background: #fef3c7; color: #b45309; }
      &.medium { background: #fef9c3; color: #a16207; }
    }

    .lf-name {
      flex: 1;
      min-width: 0;
      overflow: hidden;
      text-overflow: ellipsis;
      white-space: nowrap;
    }

    .lf-lns {
      font-size: 10px;
      color: #94a3b8;
      font-family: ui-monospace, monospace;
    }
  }

  // 图谱样式
  .graph-pane {
    height: 100%;
    display: flex;
    flex-direction: column;

    .gp-head {
      padding: 6px 12px;
      border-bottom: 1px solid #e2e8f0;
      background: #f8fafc;
      font-size: 12px;

      .gp-legend {
        display: inline-flex;
        gap: 8px;
        color: #64748b;

        .lg-dot {
          display: inline-block;
          width: 10px;
          height: 10px;
          border-radius: 50%;
          vertical-align: -1px;
          margin-right: 3px;
        }
      }
    }

    .gp-explain {
      padding: 6px 12px;
      border-bottom: 1px solid #e2e8f0;
      font-size: 12px;
      color: #64748b;

      strong { color: #334155; margin-right: 8px; }
    }

    .gp-svg-wrap {
      flex: 1;
      overflow: auto;
      background: radial-gradient(circle, #cbd5e1 0.6px, transparent 1.2px) 0 0 / 18px 18px #f8fafc;

      .gp-svg { display: block; user-select: none; }
    }

    .gp-node {
      cursor: pointer;

      .gp-node-bg {
        fill: #f5f7fa;
        stroke: #e2e8f0;
        stroke-width: 1.4;

        &.proc-isis { fill: #f3eeff; stroke: #6d28d9; }
        &.proc-ospf { fill: #e0ecff; stroke: #1d4ed8; }
        &.policy { fill: #fef3c7; stroke: #b45309; }
        &.prefix { fill: #e5e7eb; stroke: #64748b; }
        &.iface { fill: #d1fae5; stroke: #047857; }
      }

      .gp-node-text {
        font-family: ui-monospace, monospace;
        font-size: 11px;
        fill: #1f2937;
        pointer-events: none;

        &.tt-2 { font-size: 10px; fill: #475569; }
      }

      &:hover .gp-node-bg {
        stroke-width: 2.4;
        filter: drop-shadow(0 0 4px rgba(37, 99, 235, 0.4));
      }

      &.gp-active .gp-node-bg {
        stroke: #2563eb !important;
        stroke-width: 3 !important;
        filter: drop-shadow(0 0 6px #2563eb);
      }

      &.gp-finding-hit .gp-node-bg {
        stroke: #dc2626 !important;
        stroke-width: 3 !important;
        filter: drop-shadow(0 0 8px #dc2626);
      }
    }

    .gp-edge {
      fill: none;
      stroke: #94a3b8;
      stroke-width: 1.2;
      opacity: 0.3;

      &.proc-iface { stroke: #047857; opacity: 0.5; }
      &.proc-policy { stroke: #b45309; stroke-dasharray: 4 3; opacity: 0.4; }

      &.gp-related { opacity: 0.85; stroke-width: 2; }
    }
  }

  // 配置文件样式
  .cfg-pane {
    height: 100%;
    display: flex;
    flex-direction: column;

    .toolbar {
      display: flex;
      align-items: center;
      gap: 12px;
      padding: 8px 12px;
      background: #f8fafc;
      border-bottom: 1px solid #e2e8f0;

      .search-stat {
        font-size: 11px;
        color: #64748b;
        display: flex;
        align-items: center;
        gap: 4px;
      }
    }

    .view-shell {
      flex: 1;
      display: grid;
      grid-template-columns: 1fr 32px;
      gap: 8px;
      padding: 0 8px 8px;

      .config-view-virt {
        background: #fff;
        border: 1px solid #e2e8f0;
        border-radius: 6px;
        overflow-y: auto;
        overscroll-behavior: contain;
        scrollbar-gutter: stable;
        font-family: ui-monospace, SFMono-Regular, Menlo, Consolas, monospace;
        font-size: 12.5px;
        line-height: 1.55;

        .spacer-top, .spacer-bottom { background: transparent; }

        .line {
          display: flex;
          white-space: pre;
          height: 20.5px;
          line-height: 20.5px;

          .ln {
            flex: 0 0 64px;
            text-align: right;
            padding: 0 10px 0 12px;
            color: #94a3b8;
            user-select: none;
            border-right: 1px solid #e2e8f0;
            background: #f8fafc;
          }

          .t {
            flex: 1;
            padding: 0 12px;
            overflow-x: auto;
            color: #334155;
          }

          &.hl .ln { color: #64748b; background: #eef2f7; font-weight: 500; }

          // 6色高亮
          &.hl-isis .t { background: #f5f0ff; border-left: 3px solid #7c3aed; padding-left: 9px; }
          &.hl-ospf .t { background: #e8f1ff; border-left: 3px solid #2563eb; padding-left: 9px; }
          &.hl-iface .t { background: #e1f6ec; border-left: 3px solid #059669; padding-left: 9px; }
          &.hl-policy .t { background: #fff5d9; border-left: 3px solid #d97706; padding-left: 9px; }
          &.hl-tag .t { background: #fffae0; border-left: 3px solid #ca8a04; padding-left: 9px; font-weight: 600; color: #854d0e; }
          &.hl-prefix .t { background: #eff2f7; border-left: 3px solid #475569; padding-left: 9px; }

          &.has-finding .ln { background: #fee2e2; color: #b91c1c; font-weight: 600; }

          // 搜索匹配
          &.hl-match .t { background: #fef9c3; }

          :deep(.sm) {
            background: #facc15;
            color: #1f2937;
            padding: 0 1px;
            border-radius: 2px;
          }
        }
      }

      .line-minimap {
        width: 32px;
        background: #fff;
        border: 1px solid #e2e8f0;
        border-radius: 6px;
        overflow: hidden;
        position: relative;
        cursor: pointer;

        svg {
          position: absolute;
          inset: 0;
          width: 100%;
          height: 100%;
        }

        .viewport-indicator {
          fill: rgba(56, 189, 248, 0.15);
          stroke: #2563eb;
          stroke-width: 1;
          pointer-events: none;
        }
      }
    }
  }

  // 焦点提示条
  .rg-focus-banner {
    position: sticky;
    top: 0;
    z-index: 5;
    display: flex;
    align-items: center;
    gap: 10px;
    padding: 8px 14px;
    background: linear-gradient(90deg, #eff6ff, transparent);
    border-bottom: 1px solid #2563eb;
    font-size: 12.5px;
    color: #334155;
    margin-bottom: 8px;
    border-radius: 6px;

    .rg-focus-icon {
      width: 22px;
      height: 22px;
      border-radius: 50%;
      background: #2563eb;
      color: #fff;
      display: inline-flex;
      align-items: center;
      justify-content: center;
      font-size: 12px;
      font-weight: 700;
    }

    .rg-focus-text {
      flex: 1;
      overflow: hidden;
      text-overflow: ellipsis;
      white-space: nowrap;

      strong { color: #2563eb; }
    }

    .rg-focus-meta { color: #64748b; font-size: 11px; margin-left: 6px; }
  }

  // 对象详情
  .object-detail {
    .import-item, .ref-item {
      display: flex;
      align-items: center;
      gap: 8px;
      padding: 4px 0;
    }
  }
}
</style>