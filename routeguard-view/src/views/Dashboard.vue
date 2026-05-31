<template>
  <div class="dashboard">
    <!-- 顶栏 -->
    <el-card class="header-card">
      <div class="header-bar">
        <div class="header-left">
          <span class="label">地市：</span>
          <el-select v-model="selectedCity" placeholder="全部" clearable style="width: 120px;" @change="loadSummary">
            <el-option v-for="city in cityOptions" :key="city" :label="city" :value="city" />
          </el-select>
          <span class="scan-info" v-if="summary.scanRunId">
            当前批次: {{ summary.scanRunId }} | 问题总数: {{ summary.totalFindings }}
          </span>
        </div>
        <div class="header-right">
          <el-button @click="loadSummary">
            <el-icon><Refresh /></el-icon>
            刷新
          </el-button>
          <el-button type="primary" @click="handleExport">
            <el-icon><Download /></el-icon>
            导出报告
          </el-button>
        </div>
      </div>
    </el-card>

    <!-- 总风险态势卡片 -->
    <el-row :gutter="16" class="risk-overview-row">
      <el-col :span="8">
        <div class="risk-card single" @click="$router.push('/devices')">
          <div class="risk-card-header">
            <el-icon class="risk-icon"><Monitor /></el-icon>
            <span class="risk-title">单机稽核</span>
          </div>
          <div class="risk-score-container">
            <el-progress
              type="circle"
              :percentage="summary.riskOverview?.singleAudit?.score || 0"
              :width="100"
              :stroke-width="10"
              :color="getRiskColor(summary.riskOverview?.singleAudit?.score)"
            >
              <template #default="{ percentage }">
                <span class="score-value">{{ percentage }}</span>
                <span class="score-unit">分</span>
              </template>
            </el-progress>
          </div>
          <div class="risk-stats">
            <div class="stat-item">
              <span class="stat-value">{{ summary.riskOverview?.singleAudit?.total || 0 }}</span>
              <span class="stat-label">问题数</span>
            </div>
          </div>
          <div class="risk-severity" v-if="summary.riskOverview?.singleAudit?.bySeverity">
            <el-tag type="danger" size="small">P0 {{ summary.riskOverview.singleAudit.bySeverity.critical || 0 }}</el-tag>
            <el-tag type="warning" size="small">P1 {{ summary.riskOverview.singleAudit.bySeverity.high || 0 }}</el-tag>
          </div>
        </div>
      </el-col>
      <el-col :span="8">
        <div class="risk-card link" @click="$router.push('/links')">
          <div class="risk-card-header">
            <el-icon class="risk-icon"><Connection /></el-icon>
            <span class="risk-title">互联稽核</span>
          </div>
          <div class="risk-score-container">
            <el-progress
              type="circle"
              :percentage="summary.riskOverview?.linkAudit?.score || 0"
              :width="100"
              :stroke-width="10"
              :color="getRiskColor(summary.riskOverview?.linkAudit?.score)"
            >
              <template #default="{ percentage }">
                <span class="score-value">{{ percentage }}</span>
                <span class="score-unit">分</span>
              </template>
            </el-progress>
          </div>
          <div class="risk-stats">
            <div class="stat-item">
              <span class="stat-value">{{ summary.riskOverview?.linkAudit?.total || 0 }}</span>
              <span class="stat-label">问题数</span>
            </div>
          </div>
          <div class="risk-severity" v-if="summary.riskOverview?.linkAudit?.bySeverity">
            <el-tag type="danger" size="small">P0 {{ summary.riskOverview.linkAudit.bySeverity.critical || 0 }}</el-tag>
            <el-tag type="warning" size="small">P1 {{ summary.riskOverview.linkAudit.bySeverity.high || 0 }}</el-tag>
          </div>
        </div>
      </el-col>
      <el-col :span="8">
        <div class="risk-card domain" @click="$router.push('/domain')">
          <div class="risk-card-header">
            <el-icon class="risk-icon"><Share /></el-icon>
            <span class="risk-title">域内稽核</span>
          </div>
          <div class="risk-score-container">
            <el-progress
              type="circle"
              :percentage="summary.riskOverview?.domainAudit?.score || 0"
              :width="100"
              :stroke-width="10"
              :color="getRiskColor(summary.riskOverview?.domainAudit?.score)"
            >
              <template #default="{ percentage }">
                <span class="score-value">{{ percentage }}</span>
                <span class="score-unit">分</span>
              </template>
            </el-progress>
          </div>
          <div class="risk-stats">
            <div class="stat-item">
              <span class="stat-value">{{ summary.riskOverview?.domainAudit?.total || 0 }}</span>
              <span class="stat-label">问题数</span>
            </div>
          </div>
          <div class="risk-severity" v-if="summary.riskOverview?.domainAudit?.bySeverity">
            <el-tag type="danger" size="small">P0 {{ summary.riskOverview.domainAudit.bySeverity.critical || 0 }}</el-tag>
            <el-tag type="warning" size="small">P1 {{ summary.riskOverview.domainAudit.bySeverity.high || 0 }}</el-tag>
          </div>
        </div>
      </el-col>
    </el-row>

    <!-- 高风险设备 Top 6 -->
    <el-card class="top-devices-card">
      <template #header>
        <div class="card-header">
          <span>高风险设备 Top 6</span>
          <el-button type="primary" link @click="$router.push('/devices')">查看全部</el-button>
        </div>
      </template>
      <div class="top-devices-grid">
        <div
          v-for="device in topDevices"
          :key="device.deviceId"
          class="top-device-card"
          :class="getDeviceCardClass(device)"
          @click="$router.push(`/devices/${device.deviceId}`)"
        >
          <div class="device-header">
            <el-tag :type="getVendorType(device.vendor)" size="small">
              {{ getVendorLabel(device.vendor) }}
            </el-tag>
            <el-tag v-if="device.findingCount > 0" :type="getDeviceSeverityType(device)" size="small">
              {{ device.findingCount }} 问题
            </el-tag>
          </div>
          <div class="device-name" :title="device.deviceName">
            {{ device.deviceName || device.deviceId }}
          </div>
          <div class="device-meta">
            <span v-if="device.igpProcessCount">进程: {{ device.igpProcessCount }}</span>
            <span v-if="device.interfaceCount">接口: {{ device.interfaceCount }}</span>
          </div>
          <div class="device-risk">
            <el-progress
              type="circle"
              :percentage="device.riskScore || 0"
              :width="60"
              :stroke-width="5"
              :color="getRiskColor(device.riskScore)"
            >
              <template #default="{ percentage }">
                <span class="risk-score">{{ percentage }}</span>
              </template>
            </el-progress>
          </div>
          <div class="device-alerts" v-if="getDeviceAlertTags(device).length">
            <el-tag
              v-for="(tag, idx) in getDeviceAlertTags(device)"
              :key="idx"
              :type="tag.type"
              size="small"
            >
              {{ tag.label }}
            </el-tag>
          </div>
        </div>
        <div v-if="!topDevices.length" class="empty-devices">
          <el-empty description="暂无高风险设备" :image-size="60" />
        </div>
      </div>
    </el-card>

    <!-- 图表区域 -->
    <el-row :gutter="16" class="chart-row">
      <el-col :span="12">
        <el-card>
          <template #header>
            <span>严重度分布</span>
          </template>
          <div ref="severityChartRef" style="height: 280px;"></div>
        </el-card>
      </el-col>
      <el-col :span="12">
        <el-card>
          <template #header>
            <span>规则触发排名 Top 10</span>
          </template>
          <div ref="ruleChartRef" style="height: 280px;"></div>
        </el-card>
      </el-col>
    </el-row>

    <!-- 风险趋势 + 老化分布 -->
    <el-row :gutter="16" class="chart-row">
      <el-col :span="12">
        <el-card>
          <template #header>
            <span>风险趋势</span>
          </template>
          <div ref="trendChartRef" style="height: 280px;"></div>
        </el-card>
      </el-col>
      <el-col :span="12">
        <el-card>
          <template #header>
            <span>问题老化分布</span>
          </template>
          <div ref="agingChartRef" style="height: 250px;"></div>
          <!-- 最老问题列表 -->
          <el-divider />
          <div class="oldest-findings">
            <div class="section-title">最老问题 Top 5</div>
            <div v-for="(item, idx) in oldestFindings" :key="idx" class="oldest-item">
              <span class="finding-rank">{{ idx + 1 }}</span>
              <span class="finding-desc" :title="item.description">{{ item.description }}</span>
              <span class="finding-days">{{ item.agingDays }}天</span>
            </div>
            <el-empty v-if="!oldestFindings.length" description="暂无数据" :image-size="40" />
          </div>
        </el-card>
      </el-col>
    </el-row>

    <!-- 批次对比 + 关键风险信号 -->
    <el-row :gutter="16" class="chart-row">
      <el-col :span="12">
        <el-card>
          <template #header>
            <span>批次对比</span>
          </template>
          <div class="batch-comparison">
            <div class="comparison-stats">
              <div class="stat-box new">
                <el-icon><Plus /></el-icon>
                <span class="stat-number">{{ batchComparison.newCount || 0 }}</span>
                <span class="stat-text">新增问题</span>
              </div>
              <div class="stat-box fixed">
                <el-icon><Minus /></el-icon>
                <span class="stat-number">{{ batchComparison.fixedCount || 0 }}</span>
                <span class="stat-text">已修复问题</span>
              </div>
            </div>
            <el-divider />
            <div v-if="batchComparison.newFindings?.length" class="comparison-list">
              <div class="list-title">新增问题</div>
              <div v-for="(item, idx) in batchComparison.newFindings.slice(0, 5)" :key="idx" class="list-item">
                <span class="item-severity" :class="item.severity">{{ item.severity }}</span>
                <span class="item-desc" :title="item.description">{{ item.description }}</span>
              </div>
            </div>
            <el-empty v-else description="无新增问题" :image-size="50" />
          </div>
        </el-card>
      </el-col>
      <el-col :span="12">
        <el-card>
          <template #header>
            <span>关键风险信号</span>
          </template>
          <div class="risk-signals">
            <div v-for="(signal, idx) in riskSignals" :key="idx" class="signal-item">
              <div class="signal-header">
                <el-tag :type="getSignalTagType(signal.level)" size="small">
                  {{ signal.level }}
                </el-tag>
                <span class="signal-time">{{ signal.time }}</span>
              </div>
              <div class="signal-content">{{ signal.content }}</div>
              <div class="signal-footer">
                <el-button type="primary" link size="small" @click="handleSignalClick(signal)">
                  查看详情
                </el-button>
              </div>
            </div>
            <el-empty v-if="!riskSignals.length" description="暂无风险信号" :image-size="50" />
          </div>
        </el-card>
      </el-col>
    </el-row>

    <!-- 今日处置队列 -->
    <el-card class="today-queue-card">
      <template #header>
        <span>今日处置队列</span>
      </template>
      <el-tabs v-model="queueTab" class="queue-tabs">
        <el-tab-pane label="Critical" name="critical">
          <template #label>
            <el-badge :value="queueData.critical?.length || 0" :max="99" type="danger">
              <span>Critical</span>
            </el-badge>
          </template>
        </el-tab-pane>
        <el-tab-pane label="High" name="high">
          <template #label>
            <el-badge :value="queueData.high?.length || 0" :max="99" type="warning">
              <span>High</span>
            </el-badge>
          </template>
        </el-tab-pane>
        <el-tab-pane label="Medium" name="medium">
          <template #label>
            <el-badge :value="queueData.medium?.length || 0" :max="99" type="info">
              <span>Medium</span>
            </el-badge>
          </template>
        </el-tab-pane>
        <el-tab-pane label="Low" name="low">
          <template #label>
            <el-badge :value="queueData.low?.length || 0" :max="99">
              <span>Low</span>
            </el-badge>
          </template>
        </el-tab-pane>
      </el-tabs>

      <el-table :data="currentQueue" stripe size="small" max-height="300">
        <el-table-column prop="id" label="ID" width="80" />
        <el-table-column prop="severity" label="严重度" width="100">
          <template #default="{ row }">
            <el-tag :type="getSeverityTagType(row.severity)" size="small">
              {{ row.severity }}
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column prop="ruleId" label="规则ID" width="120" />
        <el-table-column prop="deviceName" label="设备" min-width="150" show-overflow-tooltip />
        <el-table-column prop="description" label="问题描述" min-width="200" show-overflow-tooltip />
        <el-table-column prop="createdAt" label="发现时间" width="160" />
        <el-table-column label="操作" width="100" fixed="right">
          <template #default="{ row }">
            <el-button type="primary" link size="small" @click="viewFindingDetail(row)">
              查看详情
            </el-button>
          </template>
        </el-table-column>
      </el-table>

      <div class="queue-pagination" v-if="queueTotal > 10">
        <el-pagination
          v-model:current-page="queuePage"
          v-model:page-size="queuePageSize"
          :total="queueTotal"
          layout="total, prev, pager, next"
        />
      </div>
    </el-card>
  </div>
</template>

<script setup>
import { ref, reactive, computed, onMounted, nextTick } from 'vue'
import { useRouter } from 'vue-router'
import { ElMessage } from 'element-plus'
import * as echarts from 'echarts'
import {
  Refresh, Download, Monitor, Connection, Share, Plus, Minus
} from '@element-plus/icons-vue'
import { auditApi, scanApi } from '@/api'

const router = useRouter()

// 状态
const loading = ref(false)
const selectedCity = ref('')
const cityOptions = ref(['杭州', '宁波', '温州', '嘉兴', '湖州'])
const queueTab = ref('critical')

// 看板数据
const summary = reactive({
  scanRunId: null,
  totalFindings: 0,
  bySeverity: {},
  byRule: [],
  byDevice: [],
  agingBuckets: {},
  riskOverview: {},
  topRiskDevices: [],
  trendData: [],
  oldestFindings: []
})

// 处置队列
const queueData = reactive({
  critical: [],
  high: [],
  medium: [],
  low: []
})
const queuePage = ref(1)
const queuePageSize = ref(10)

const queueTotal = computed(() => queueData[queueTab.value]?.length || 0)
const currentQueue = computed(() => {
  const list = queueData[queueTab.value] || []
  const start = (queuePage.value - 1) * queuePageSize.value
  return list.slice(start, start + queuePageSize.value)
})

// 图表 ref
const severityChartRef = ref(null)
const ruleChartRef = ref(null)
const trendChartRef = ref(null)
const agingChartRef = ref(null)

// 模拟数据
const topDevices = computed(() => summary.topRiskDevices || summary.byDevice?.slice(0, 6) || [])
const oldestFindings = computed(() => summary.oldestFindings || [])
const batchComparison = ref({
  newCount: 0,
  fixedCount: 0,
  newFindings: [],
  fixedFindings: []
})
const riskSignals = ref([])

// 加载看板数据
const loadSummary = async () => {
  loading.value = true
  try {
    const res = await auditApi.summary({ city: selectedCity.value })
    if (res.code === 0 && res.data) {
      Object.assign(summary, res.data)
    } else {
      // 使用模拟数据演示
      loadMockData()
    }
    await nextTick()
    renderCharts()
  } catch (e) {
    console.error('加载看板数据失败', e)
    loadMockData()
    await nextTick()
    renderCharts()
  } finally {
    loading.value = false
  }
}

// 加载模拟数据（演示用）
const loadMockData = () => {
  summary.scanRunId = 2026053101
  summary.totalFindings = 128
  summary.bySeverity = { critical: 15, high: 42, medium: 50, low: 21 }
  summary.agingBuckets = {
    lessThan1d: 5,
    oneTo7d: 20,
    sevenTo30d: 35,
    thirtyTo90d: 48,
    moreThan90d: 20
  }
  summary.riskOverview = {
    singleAudit: { score: 68, total: 45, bySeverity: { critical: 5, high: 15, medium: 20, low: 5 } },
    linkAudit: { score: 52, total: 38, bySeverity: { critical: 3, high: 12, medium: 18, low: 5 } },
    domainAudit: { score: 75, total: 45, bySeverity: { critical: 7, high: 15, medium: 18, low: 5 } }
  }
  summary.byDevice = [
    { deviceId: 'CORE-01', deviceName: 'CORE-R1.HZ', vendor: 'huawei', riskScore: 95, findingCount: 23, igpProcessCount: 4, interfaceCount: 12, severityCounts: { critical: 3, high: 8, medium: 10, low: 2 } },
    { deviceId: 'CORE-02', deviceName: 'CORE-R2.HZ', vendor: 'huawei', riskScore: 88, findingCount: 18, igpProcessCount: 3, interfaceCount: 10, severityCounts: { critical: 2, high: 6, medium: 8, low: 2 } },
    { deviceId: 'AGG-01', deviceName: 'AGG-R1.NB', vendor: 'zte', riskScore: 82, findingCount: 15, igpProcessCount: 2, interfaceCount: 8, severityCounts: { critical: 1, high: 5, medium: 7, low: 2 } },
    { deviceId: 'AGG-02', deviceName: 'AGG-R2.NB', vendor: 'zte', riskScore: 75, findingCount: 12, igpProcessCount: 2, interfaceCount: 8, severityCounts: { critical: 1, high: 4, medium: 5, low: 2 } },
    { deviceId: 'EDGE-01', deviceName: 'EDGE-R1.WZ', vendor: 'huawei', riskScore: 68, findingCount: 10, igpProcessCount: 1, interfaceCount: 4, severityCounts: { critical: 0, high: 3, medium: 5, low: 2 } },
    { deviceId: 'EDGE-02', deviceName: 'EDGE-R2.JX', vendor: 'huawei', riskScore: 55, findingCount: 8, igpProcessCount: 1, interfaceCount: 4, severityCounts: { critical: 0, high: 2, medium: 4, low: 2 } }
  ]
  summary.byRule = [
    { ruleId: 'LR-PID', rule: '进程号不一致', count: 28, severity: 'critical' },
    { ruleId: 'LR-COST', rule: 'Cost不一致', count: 22, severity: 'high' },
    { ruleId: 'DM-LEVEL', rule: 'ISIS Level不一致', count: 18, severity: 'high' },
    { ruleId: 'LR-BFD', rule: 'BFD状态不一致', count: 15, severity: 'medium' },
    { ruleId: 'DM-AUTH', rule: '认证不一致', count: 12, severity: 'high' },
    { ruleId: 'LR-MTU', rule: 'MTU不一致', count: 10, severity: 'medium' },
    { ruleId: 'DM-COST', rule: 'Cost Style不一致', count: 8, severity: 'medium' },
    { ruleId: 'SR-001', rule: '单设备风险规则', count: 6, severity: 'low' },
    { ruleId: 'SR-002', rule: '路由策略缺失', count: 5, severity: 'low' },
    { ruleId: 'SR-003', rule: '配置不规范', count: 4, severity: 'low' }
  ]
  summary.trendData = [
    { date: '05-25', total: 142, critical: 18, high: 45 },
    { date: '05-26', total: 138, critical: 17, high: 44 },
    { date: '05-27', total: 135, critical: 16, high: 43 },
    { date: '05-28', total: 132, critical: 16, high: 42 },
    { date: '05-29', total: 130, critical: 15, high: 42 },
    { date: '05-30', total: 128, critical: 15, high: 42 },
    { date: '05-31', total: 128, critical: 15, high: 42 }
  ]
  summary.oldestFindings = [
    { id: 1, description: 'ISIS进程31与进程163存在双向重分发，可能导致路由环路', agingDays: 95 },
    { id: 2, description: '设备CORE-01与CORE-02之间Cost值不一致', agingDays: 88 },
    { id: 3, description: 'OSPF Area 0 配置了 passive-interface', agingDays: 75 },
    { id: 4, description: 'ISIS Level-1 设备缺少认证配置', agingDays: 62 },
    { id: 5, description: '设备AGG-01的BFD会话状态异常', agingDays: 45 }
  ]
  queueData.critical = [
    { id: 1001, severity: 'critical', ruleId: 'LR-PID', deviceName: 'CORE-R1.HZ', description: '两端进程号不一致', createdAt: '2026-05-31 09:30' },
    { id: 1002, severity: 'critical', ruleId: 'DM-LEVEL', deviceName: 'CORE-R2.HZ', description: 'ISIS Level配置不一致', createdAt: '2026-05-31 09:25' },
    { id: 1003, severity: 'critical', ruleId: 'LR-COST', deviceName: 'AGG-R1.NB', description: '互联Cost值差异超过50%', createdAt: '2026-05-31 09:20' }
  ]
  queueData.high = [
    { id: 2001, severity: 'high', ruleId: 'LR-BFD', deviceName: 'CORE-R1.HZ', description: 'BFD启用状态不一致', createdAt: '2026-05-31 09:15' },
    { id: 2002, severity: 'high', ruleId: 'DM-AUTH', deviceName: 'AGG-R2.NB', description: 'ISIS认证方式不匹配', createdAt: '2026-05-31 09:10' },
    { id: 2003, severity: 'high', ruleId: 'LR-MTU', deviceName: 'EDGE-R1.WZ', description: '两端MTU值不一致', createdAt: '2026-05-31 09:05' }
  ]
  queueData.medium = [
    { id: 3001, severity: 'medium', ruleId: 'DM-COST', deviceName: 'CORE-R1.HZ', description: 'Cost Style配置不一致', createdAt: '2026-05-31 08:55' }
  ]
  queueData.low = []
  riskSignals.value = [
    { level: 'critical', time: '09:30', content: '检测到高风险双向重分发环路，涉及5台核心设备' },
    { level: 'high', time: '09:15', content: '3台设备 ISIS Level 配置不一致，可能影响路由收敛' },
    { level: 'warning', time: '08:45', content: '批量配置变更已提交，等待分析完成' }
  ]
}

// 渲染图表
const renderCharts = () => {
  // 严重度甜甜圈图
  if (severityChartRef.value) {
    const chart = echarts.init(severityChartRef.value)
    chart.setOption({
      tooltip: { trigger: 'item', formatter: '{b}: {c} ({d}%)' },
      legend: { bottom: 10, left: 'center' },
      series: [{
        type: 'pie',
        radius: ['45%', '70%'],
        center: ['50%', '45%'],
        avoidLabelOverlap: false,
        itemStyle: { borderRadius: 6, borderColor: '#fff', borderWidth: 2 },
        label: { show: false },
        emphasis: {
          label: { show: true, fontSize: 14, fontWeight: 'bold' }
        },
        data: [
          { value: summary.bySeverity?.critical || 0, name: 'Critical', itemStyle: { color: '#f56c6c' } },
          { value: summary.bySeverity?.high || 0, name: 'High', itemStyle: { color: '#e6a23c' } },
          { value: summary.bySeverity?.medium || 0, name: 'Medium', itemStyle: { color: '#409eff' } },
          { value: summary.bySeverity?.low || 0, name: 'Low', itemStyle: { color: '#909399' } }
        ]
      }]
    })
  }

  // 规则柱状图
  if (ruleChartRef.value) {
    const chart = echarts.init(ruleChartRef.value)
    const topRules = (summary.byRule || []).slice(0, 8)
    chart.setOption({
      tooltip: { trigger: 'axis', axisPointer: { type: 'shadow' } },
      grid: { left: '3%', right: '8%', bottom: '3%', top: '3%', containLabel: true },
      xAxis: { type: 'value' },
      yAxis: { type: 'category', data: topRules.map(r => r.rule), axisLabel: { fontSize: 11 } },
      series: [{
        type: 'bar',
        data: topRules.map(r => ({
          value: r.count,
          itemStyle: {
            color: r.severity === 'critical' ? '#f56c6c' : r.severity === 'high' ? '#e6a23c' : '#409eff'
          }
        })),
        label: { show: true, position: 'right', fontSize: 11 },
        barWidth: 16
      }]
    })
  }

  // 风险趋势图
  if (trendChartRef.value) {
    const chart = echarts.init(trendChartRef.value)
    const trendData = summary.trendData || []
    chart.setOption({
      tooltip: { trigger: 'axis' },
      legend: { data: ['Total', 'Critical', 'High'], bottom: 0 },
      grid: { left: '3%', right: '4%', bottom: '20%', top: '10%', containLabel: true },
      xAxis: { type: 'category', data: trendData.map(t => t.date) },
      yAxis: { type: 'value' },
      series: [
        { name: 'Total', type: 'line', data: trendData.map(t => t.total), smooth: true },
        { name: 'Critical', type: 'line', data: trendData.map(t => t.critical), smooth: true, itemStyle: { color: '#f56c6c' } },
        { name: 'High', type: 'line', data: trendData.map(t => t.high), smooth: true, itemStyle: { color: '#e6a23c' } }
      ]
    })
  }

  // 老化分布柱状图
  if (agingChartRef.value) {
    const chart = echarts.init(agingChartRef.value)
    const buckets = summary.agingBuckets || {}
    const colors = ['#67c23a', '#85ce61', '#409eff', '#e6a23c', '#f56c6c']
    chart.setOption({
      tooltip: { trigger: 'axis' },
      grid: { left: '3%', right: '4%', bottom: '10%', top: '10%', containLabel: true },
      xAxis: { type: 'category', data: ['<1天', '1-7天', '7-30天', '30-90天', '>90天'], axisLabel: { fontSize: 11 } },
      yAxis: { type: 'value' },
      series: [{
        type: 'bar',
        data: [
          { value: buckets.lessThan1d || 0, itemStyle: { color: colors[0] } },
          { value: buckets.oneTo7d || 0, itemStyle: { color: colors[1] } },
          { value: buckets.sevenTo30d || 0, itemStyle: { color: colors[2] } },
          { value: buckets.thirtyTo90d || 0, itemStyle: { color: colors[3] } },
          { value: buckets.moreThan90d || 0, itemStyle: { color: colors[4] } }
        ],
        barWidth: 40,
        itemStyle: { borderRadius: [4, 4, 0, 0] }
      }]
    })
  }
}

// 导出报告
const handleExport = () => {
  ElMessage.info('正在生成报告...')
  // TODO: 实现导出功能
}

// 查看问题详情
const viewFindingDetail = (row) => {
  router.push(`/devices/${row.deviceId || row.deviceKey}`)
}

// 风险信号点击
const handleSignalClick = (signal) => {
  ElMessage.info(`查看风险信号详情: ${signal.content}`)
}

// ========== 辅助方法 ==========

const getRiskColor = (score) => {
  if (!score) return '#67c23a'
  if (score >= 80) return '#f56c6c'
  if (score >= 50) return '#e6a23c'
  return '#67c23a'
}

const getVendorType = (vendor) => {
  const map = { huawei: '', zte: 'warning' }
  return map[vendor?.toLowerCase()] || 'info'
}

const getVendorLabel = (vendor) => {
  const map = { huawei: '华为', zte: '中兴' }
  return map[vendor?.toLowerCase()] || vendor || '-'
}

const getDeviceCardClass = (device) => {
  const score = device.riskScore || 0
  if (score >= 80) return 'device-critical'
  if (score >= 50) return 'device-warning'
  return 'device-normal'
}

const getDeviceSeverityType = (device) => {
  if (!device.severityCounts) return 'info'
  if (device.severityCounts.critical > 0) return 'danger'
  if (device.severityCounts.high > 0) return 'warning'
  return 'info'
}

const getDeviceAlertTags = (device) => {
  const tags = []
  if (!device.severityCounts) return tags
  if (device.severityCounts.critical > 0) {
    tags.push({ label: `P0 ${device.severityCounts.critical}`, type: 'danger' })
  }
  if (device.severityCounts.high > 0) {
    tags.push({ label: `P1 ${device.severityCounts.high}`, type: 'warning' })
  }
  return tags
}

const getSeverityTagType = (severity) => {
  const map = { critical: 'danger', high: 'warning', medium: 'info', low: '' }
  return map[severity?.toLowerCase()] || 'info'
}

const getSignalTagType = (level) => {
  const map = { critical: 'danger', high: 'warning', warning: 'warning', info: 'info' }
  return map[level?.toLowerCase()] || 'info'
}

onMounted(() => {
  loadSummary()
})
</script>

<style lang="scss" scoped>
.dashboard {
  // 顶栏
  .header-card {
    margin-bottom: 16px;

    ::v-deep .el-card__body {
      padding: 12px 16px;
    }

    .header-bar {
      display: flex;
      justify-content: space-between;
      align-items: center;

      .header-left {
        display: flex;
        align-items: center;
        gap: 16px;

        .label {
          font-weight: 500;
        }

        .scan-info {
          font-size: 13px;
          color: #909399;
          padding-left: 16px;
          border-left: 1px solid #dcdfe6;
        }
      }
    }
  }

  // 风险态势卡片
  .risk-overview-row {
    margin-bottom: 16px;
  }

  .risk-card {
    background: #fff;
    border-radius: 8px;
    padding: 20px;
    cursor: pointer;
    transition: all 0.3s;
    border: 2px solid transparent;

    &:hover {
      box-shadow: 0 4px 12px rgba(0, 0, 0, 0.1);
      transform: translateY(-2px);
    }

    &.single { border-left: 4px solid #409eff; }
    &.link { border-left: 4px solid #67c23a; }
    &.domain { border-left: 4px solid #e6a23c; }

    .risk-card-header {
      display: flex;
      align-items: center;
      gap: 8px;
      margin-bottom: 16px;

      .risk-icon {
        font-size: 20px;
        color: #409eff;
      }

      .risk-title {
        font-size: 16px;
        font-weight: 500;
      }
    }

    .risk-score-container {
      display: flex;
      justify-content: center;
      margin-bottom: 16px;

      .score-value {
        font-size: 28px;
        font-weight: bold;
      }

      .score-unit {
        font-size: 12px;
        color: #909399;
      }
    }

    .risk-stats {
      display: flex;
      justify-content: center;

      .stat-item {
        text-align: center;

        .stat-value {
          font-size: 20px;
          font-weight: bold;
        }

        .stat-label {
          font-size: 12px;
          color: #909399;
        }
      }
    }

    .risk-severity {
      display: flex;
      justify-content: center;
      gap: 8px;
      margin-top: 12px;
    }
  }

  // 高风险设备
  .top-devices-card {
    margin-bottom: 16px;

    .card-header {
      display: flex;
      justify-content: space-between;
      align-items: center;
    }
  }

  .top-devices-grid {
    display: grid;
    grid-template-columns: repeat(auto-fill, minmax(180px, 1fr));
    gap: 12px;
  }

  .top-device-card {
    background: #fafafa;
    border-radius: 6px;
    padding: 12px;
    cursor: pointer;
    transition: all 0.3s;
    border: 1px solid #ebeef5;

    &:hover {
      box-shadow: 0 2px 8px rgba(0, 0, 0, 0.1);
      transform: translateY(-1px);
    }

    &.device-critical { border-left: 3px solid #f56c6c; }
    &.device-warning { border-left: 3px solid #e6a23c; }
    &.device-normal { border-left: 3px solid #67c23a; }

    .device-header {
      display: flex;
      justify-content: space-between;
      margin-bottom: 8px;
    }

    .device-name {
      font-size: 13px;
      font-weight: 500;
      color: #303133;
      overflow: hidden;
      text-overflow: ellipsis;
      white-space: nowrap;
      margin-bottom: 4px;
    }

    .device-meta {
      font-size: 11px;
      color: #909399;
      margin-bottom: 8px;

      span {
        margin-right: 8px;
      }
    }

    .device-risk {
      display: flex;
      justify-content: center;

      .risk-score {
        font-size: 14px;
        font-weight: bold;
      }
    }

    .device-alerts {
      display: flex;
      gap: 4px;
      flex-wrap: wrap;
      margin-top: 8px;
    }
  }

  .empty-devices {
    grid-column: 1 / -1;
    padding: 40px 0;
  }

  // 图表行
  .chart-row {
    margin-bottom: 16px;
  }

  // 老化分布
  .oldest-findings {
    .section-title {
      font-size: 13px;
      font-weight: 500;
      color: #303133;
      margin-bottom: 12px;
    }

    .oldest-item {
      display: flex;
      align-items: center;
      gap: 8px;
      padding: 8px 0;
      border-bottom: 1px dashed #ebeef5;

      &:last-child {
        border-bottom: none;
      }

      .finding-rank {
        width: 20px;
        height: 20px;
        background: #f56c6c;
        color: #fff;
        border-radius: 50%;
        display: flex;
        align-items: center;
        justify-content: center;
        font-size: 11px;
        flex-shrink: 0;
      }

      .finding-desc {
        flex: 1;
        font-size: 12px;
        color: #606266;
        overflow: hidden;
        text-overflow: ellipsis;
        white-space: nowrap;
      }

      .finding-days {
        font-size: 12px;
        color: #f56c6c;
        font-weight: 500;
      }
    }
  }

  // 批次对比
  .batch-comparison {
    .comparison-stats {
      display: flex;
      gap: 24px;

      .stat-box {
        flex: 1;
        display: flex;
        align-items: center;
        gap: 12px;
        padding: 16px;
        border-radius: 6px;

        &.new {
          background: #fef0f0;
          color: #f56c6c;
        }

        &.fixed {
          background: #f0f9eb;
          color: #67c23a;
        }

        .stat-number {
          font-size: 24px;
          font-weight: bold;
        }

        .stat-text {
          font-size: 14px;
        }
      }
    }

    .comparison-list {
      .list-title {
        font-size: 13px;
        font-weight: 500;
        margin-bottom: 8px;
      }

      .list-item {
        display: flex;
        align-items: center;
        gap: 8px;
        padding: 6px 0;
        font-size: 12px;

        .item-severity {
          padding: 2px 6px;
          border-radius: 3px;
          font-size: 10px;

          &.critical { background: #f56c6c; color: #fff; }
          &.high { background: #e6a23c; color: #fff; }
          &.medium { background: #409eff; color: #fff; }
        }

        .item-desc {
          flex: 1;
          overflow: hidden;
          text-overflow: ellipsis;
          white-space: nowrap;
        }
      }
    }
  }

  // 关键风险信号
  .risk-signals {
    .signal-item {
      padding: 12px;
      background: #fafafa;
      border-radius: 6px;
      margin-bottom: 12px;

      &:last-child {
        margin-bottom: 0;
      }

      .signal-header {
        display: flex;
        justify-content: space-between;
        align-items: center;
        margin-bottom: 8px;

        .signal-time {
          font-size: 12px;
          color: #909399;
        }
      }

      .signal-content {
        font-size: 13px;
        color: #303133;
        margin-bottom: 8px;
      }
    }
  }

  // 今日处置队列
  .today-queue-card {
    .queue-tabs {
      margin-bottom: 16px;
    }

    .queue-pagination {
      margin-top: 16px;
      display: flex;
      justify-content: flex-end;
    }
  }
}
</style>