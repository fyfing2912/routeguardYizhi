<template>
  <div class="links-page">
    <!-- 筛选条件 -->
    <el-card class="filter-card">
      <el-form inline>
        <el-form-item label="风险等级">
          <el-select v-model="queryForm.riskLevel" placeholder="全部" clearable style="width: 120px;">
            <el-option label="Critical" value="critical" />
            <el-option label="High" value="high" />
            <el-option label="Medium" value="medium" />
            <el-option label="Low" value="low" />
          </el-select>
        </el-form-item>
        <el-form-item label="跨进程">
          <el-select v-model="queryForm.crossProcess" placeholder="全部" clearable style="width: 100px;">
            <el-option label="是" :value="true" />
            <el-option label="否" :value="false" />
          </el-select>
        </el-form-item>
        <el-form-item label="状态">
          <el-select v-model="queryForm.status" placeholder="全部" clearable style="width: 120px;">
            <el-option label="已建邻居" value="ok" />
            <el-option label="邻居异常" value="abnormal" />
            <el-option label="跨进程" value="cross" />
            <el-option label="单端" value="single" />
          </el-select>
        </el-form-item>
        <el-form-item>
          <el-button type="primary" @click="loadLinks">
            <el-icon><Search /></el-icon>
            查询
          </el-button>
          <el-button @click="resetQuery">重置</el-button>
        </el-form-item>
      </el-form>
      <div class="filter-stats">
        <span class="stat-item">
          <span class="stat-value">{{ stats.total }}</span>
          <span class="stat-label">总链路</span>
        </span>
        <span class="stat-item success">
          <span class="stat-value">{{ stats.normal }}</span>
          <span class="stat-label">正常</span>
        </span>
        <span class="stat-item warning">
          <span class="stat-value">{{ stats.warning }}</span>
          <span class="stat-label">警告</span>
        </span>
        <span class="stat-item danger">
          <span class="stat-value">{{ stats.critical }}</span>
          <span class="stat-label">严重</span>
        </span>
      </div>
    </el-card>

    <el-tabs v-model="activeTab" class="main-tabs">
      <!-- 标签页1：邻居列表 -->
      <el-tab-pane label="邻居列表" name="neighbors">
        <el-table :data="linkList" v-loading="loading" stripe>
          <el-table-column label="A端设备" min-width="200">
            <template #default="{ row }">
              <div class="device-cell">
                <el-tag :type="getVendorType(row.vendorA)" size="small">
                  {{ getVendorLabel(row.vendorA) }}
                </el-tag>
                <span class="device-name" :title="row.deviceNameA">{{ row.deviceNameA || row.aDevice }}</span>
              </div>
              <div class="interface-cell">{{ row.portA }}</div>
              <div class="ip-cell">{{ row.ipA }}</div>
            </template>
          </el-table-column>

          <el-table-column label="Z端设备" min-width="200">
            <template #default="{ row }">
              <div class="device-cell">
                <el-tag :type="getVendorType(row.vendorZ)" size="small">
                  {{ getVendorLabel(row.vendorZ) }}
                </el-tag>
                <span class="device-name" :title="row.deviceNameZ">{{ row.deviceNameZ || row.zDevice }}</span>
              </div>
              <div class="interface-cell">{{ row.portZ }}</div>
              <div class="ip-cell">{{ row.ipZ }}</div>
            </template>
          </el-table-column>

          <el-table-column prop="subnet" label="网段" width="130">
            <template #default="{ row }">
              <code class="subnet-code">{{ row.subnet || '-' }}</code>
            </template>
          </el-table-column>

          <el-table-column label="状态" width="100" align="center">
            <template #default="{ row }">
              <el-tag :type="getStatusTagType(row.status)" size="small">
                {{ getStatusLabel(row.status) }}
              </el-tag>
            </template>
          </el-table-column>

          <el-table-column label="IGP类型" width="80" align="center">
            <template #default="{ row }">
              <span v-if="row.igpTypeA === row.igpTypeZ" class="igp-match">
                {{ row.igpTypeA?.toUpperCase() }}
              </span>
              <span v-else class="igp-mismatch">
                {{ row.igpTypeA?.toUpperCase() }}/{{ row.igpTypeZ?.toUpperCase() }}
              </span>
            </template>
          </el-table-column>

          <el-table-column label="一致性检查" min-width="320">
            <template #default="{ row }">
              <div class="consistency-items">
                <!-- 进程号 -->
                <div class="consistency-item" :class="getInconsistencyClass(row, 'processId')">
                  <span class="item-label">PID:</span>
                  <span class="item-value">{{ row.processIdA || '-' }}/{{ row.processIdZ || '-' }}</span>
                  <el-icon v-if="row.processIdA !== row.processIdZ" class="item-icon"><Warning /></el-icon>
                </div>
                <!-- Cost -->
                <div class="consistency-item" :class="getInconsistencyClass(row, 'cost')">
                  <span class="item-label">Cost:</span>
                  <span class="item-value">{{ row.costA ?? '-' }}/{{ row.costZ ?? '-' }}</span>
                  <el-icon v-if="isCostMismatch(row)" class="item-icon warn"><Warning /></el-icon>
                </div>
                <!-- BFD -->
                <div class="consistency-item" :class="getBfdClass(row)">
                  <span class="item-label">BFD:</span>
                  <span class="item-value">{{ row.bfdA ? 'Y' : 'N' }}/{{ row.bfdZ ? 'Y' : 'N' }}</span>
                </div>
                <!-- MTU -->
                <div class="consistency-item" :class="getMtuClass(row)">
                  <span class="item-label">MTU:</span>
                  <span class="item-value">{{ row.mtuA || '-' }}/{{ row.mtuZ || '-' }}</span>
                </div>
              </div>
            </template>
          </el-table-column>

          <el-table-column prop="riskLevel" label="风险" width="90" align="center">
            <template #default="{ row }">
              <el-tag :type="getRiskType(row.riskLevel)" size="small">
                {{ row.riskLevel || '-' }}
              </el-tag>
            </template>
          </el-table-column>

          <el-table-column label="操作" width="100" fixed="right">
            <template #default="{ row }">
              <el-button type="primary" link @click="viewDetail(row)">详情</el-button>
            </template>
          </el-table-column>
        </el-table>

        <!-- 链路详情抽屉 -->
        <el-drawer v-model="detailDrawer" title="链路详情" size="550px" direction="rtl">
          <div v-if="selectedLink" class="link-detail">
            <el-descriptions :column="1" border size="small">
              <el-descriptions-item label="链路ID">{{ selectedLink.linkId }}</el-descriptions-item>
              <el-descriptions-item label="网段">{{ selectedLink.subnet }}</el-descriptions-item>
              <el-descriptions-item label="状态">
                <el-tag :type="getStatusTagType(selectedLink.status)" size="small">
                  {{ getStatusLabel(selectedLink.status) }}
                </el-tag>
              </el-descriptions-item>
              <el-descriptions-item label="跨进程">
                <el-tag :type="selectedLink.crossProcess ? 'danger' : 'success'" size="small">
                  {{ selectedLink.crossProcess ? '是' : '否' }}
                </el-tag>
              </el-descriptions-item>
            </el-descriptions>

            <el-divider content-position="left">A端设备</el-divider>
            <el-descriptions :column="1" border size="small">
              <el-descriptions-item label="设备名">{{ selectedLink.deviceNameA || selectedLink.aDevice }}</el-descriptions-item>
              <el-descriptions-item label="接口">{{ selectedLink.portA }}</el-descriptions-item>
              <el-descriptions-item label="IP地址">{{ selectedLink.ipA }}</el-descriptions-item>
              <el-descriptions-item label="IGP类型">{{ selectedLink.igpTypeA?.toUpperCase() }}</el-descriptions-item>
              <el-descriptions-item label="进程号">{{ selectedLink.processIdA }}</el-descriptions-item>
              <el-descriptions-item label="Cost">{{ selectedLink.costA }}</el-descriptions-item>
              <el-descriptions-item label="BFD">{{ selectedLink.bfdA ? '启用' : '未启用' }}</el-descriptions-item>
              <el-descriptions-item label="MTU">{{ selectedLink.mtuA }}</el-descriptions-item>
            </el-descriptions>

            <el-divider content-position="left">Z端设备</el-divider>
            <el-descriptions :column="1" border size="small">
              <el-descriptions-item label="设备名">{{ selectedLink.deviceNameZ || selectedLink.zDevice }}</el-descriptions-item>
              <el-descriptions-item label="接口">{{ selectedLink.portZ }}</el-descriptions-item>
              <el-descriptions-item label="IP地址">{{ selectedLink.ipZ }}</el-descriptions-item>
              <el-descriptions-item label="IGP类型">{{ selectedLink.igpTypeZ?.toUpperCase() }}</el-descriptions-item>
              <el-descriptions-item label="进程号">{{ selectedLink.processIdZ }}</el-descriptions-item>
              <el-descriptions-item label="Cost">{{ selectedLink.costZ }}</el-descriptions-item>
              <el-descriptions-item label="BFD">{{ selectedLink.bfdZ ? '启用' : '未启用' }}</el-descriptions-item>
              <el-descriptions-item label="MTU">{{ selectedLink.mtuZ }}</el-descriptions-item>
            </el-descriptions>

            <el-divider content-position="left">不一致字段</el-divider>
            <div class="inconsistency-list">
              <div v-for="(item, idx) in getInconsistencies(selectedLink)" :key="idx" class="inconsistency-item">
                <el-tag type="danger" size="small">{{ item.field }}</el-tag>
                <span class="item-desc">{{ item.detail }}</span>
              </div>
              <el-empty v-if="!getInconsistencies(selectedLink).length" description="无不一致字段" :image-size="50" />
            </div>
          </div>
        </el-drawer>

        <!-- 分页 -->
        <div class="pagination">
          <el-pagination
            v-model:current-page="pagination.pageNum"
            v-model:page-size="pagination.pageSize"
            :total="pagination.total"
            :page-sizes="[10, 20, 50, 100]"
            layout="total, sizes, prev, pager, next"
            @size-change="loadLinks"
            @current-change="loadLinks"
          />
        </div>
      </el-tab-pane>

      <!-- 标签页2：设备邻接关系 -->
      <el-tab-pane label="设备邻接关系" name="adjacency">
        <div class="adjacency-container">
          <el-row :gutter="16">
            <!-- 邻接统计 -->
            <el-col :span="6">
              <div class="adjacency-stats">
                <div class="stat-box">
                  <div class="stat-value">{{ adjacencyStats.deviceCount }}</div>
                  <div class="stat-label">设备数</div>
                </div>
                <div class="stat-box">
                  <div class="stat-value">{{ adjacencyStats.linkCount }}</div>
                  <div class="stat-label">链路数</div>
                </div>
                <div class="stat-box">
                  <div class="stat-value">{{ adjacencyStats.crossProcessCount }}</div>
                  <div class="stat-label">跨进程链路</div>
                </div>
              </div>
            </el-col>

            <!-- 邻接关系图 -->
            <el-col :span="18">
              <div class="adjacency-graph" ref="adjacencyGraphRef">
                <!-- 使用简化的卡片展示邻接关系 -->
                <div class="device-nodes">
                  <div
                    v-for="device in adjacencyNodes"
                    :key="device.id"
                    class="device-node"
                    :class="{ 'has-warning': device.warningCount > 0 }"
                  >
                    <div class="node-header">
                      <el-tag :type="getVendorType(device.vendor)" size="small">
                        {{ getVendorLabel(device.vendor) }}
                      </el-tag>
                      <el-tag v-if="device.warningCount > 0" type="warning" size="small">
                        {{ device.warningCount }} 告警
                      </el-tag>
                    </div>
                    <div class="node-name">{{ device.name }}</div>
                    <div class="node-meta">
                      <span>链路: {{ device.linkCount }}</span>
                      <span v-if="device.processCount">进程: {{ device.processCount }}</span>
                    </div>
                    <div class="node-neighbors">
                      <el-tag
                        v-for="(neighbor, idx) in device.neighbors.slice(0, 5)"
                        :key="idx"
                        size="small"
                        :type="neighbor.hasIssue ? 'warning' : 'info'"
                      >
                        {{ neighbor.name }}
                      </el-tag>
                      <span v-if="device.neighbors.length > 5" class="more">+{{ device.neighbors.length - 5 }}</span>
                    </div>
                  </div>
                  <el-empty v-if="!adjacencyNodes.length" description="暂无邻接数据" />
                </div>
              </div>
            </el-col>
          </el-row>

          <!-- 邻接关系列表 -->
          <el-divider content-position="left">邻接关系详情</el-divider>
          <el-table :data="adjacencyList" stripe size="small" max-height="400">
            <el-table-column prop="deviceA" label="设备A" min-width="150" show-overflow-tooltip />
            <el-table-column prop="deviceB" label="设备B" min-width="150" show-overflow-tooltip />
            <el-table-column prop="interfaceA" label="接口A" min-width="120" />
            <el-table-column prop="interfaceB" label="接口B" min-width="120" />
            <el-table-column prop="subnet" label="网段" min-width="120">
              <template #default="{ row }">
                <code>{{ row.subnet || '-' }}</code>
              </template>
            </el-table-column>
            <el-table-column label="状态" width="100">
              <template #default="{ row }">
                <el-tag :type="row.crossProcess ? 'danger' : 'success'" size="small">
                  {{ row.crossProcess ? '跨进程' : '正常' }}
                </el-tag>
              </template>
            </el-table-column>
          </el-table>
        </div>
      </el-tab-pane>
    </el-tabs>
  </div>
</template>

<script setup>
import { ref, reactive, onMounted, computed } from 'vue'
import { useRouter } from 'vue-router'
import { ElMessage } from 'element-plus'
import { Search, Warning } from '@element-plus/icons-vue'
import { linkApi } from '@/api'

const router = useRouter()

// 状态
const loading = ref(false)
const activeTab = ref('neighbors')
const detailDrawer = ref(false)
const selectedLink = ref(null)
const adjacencyGraphRef = ref(null)

// 筛选条件
const queryForm = reactive({
  riskLevel: '',
  crossProcess: null,
  status: ''
})

// 链路列表
const linkList = ref([])
const pagination = reactive({
  pageNum: 1,
  pageSize: 20,
  total: 0
})

// 统计
const stats = reactive({
  total: 0,
  normal: 0,
  warning: 0,
  critical: 0
})

// 邻接关系数据
const adjacencyNodes = ref([])
const adjacencyList = ref([])
const adjacencyStats = reactive({
  deviceCount: 0,
  linkCount: 0,
  crossProcessCount: 0
})

// 加载链路列表
const loadLinks = async () => {
  loading.value = true
  try {
    const res = await linkApi.list({
      ...queryForm,
      page: { pageNum: pagination.pageNum, pageSize: pagination.pageSize }
    })

    if (res.code === 0 && res.data) {
      linkList.value = res.data.list || []
      pagination.total = res.data.total || 0
      // 更新统计
      stats.total = res.data.total || 0
      stats.normal = linkList.value.filter(l => l.riskLevel === 'ok' || !l.riskLevel).length
      stats.warning = linkList.value.filter(l => l.riskLevel === 'warning' || l.riskLevel === 'medium').length
      stats.critical = linkList.value.filter(l => l.riskLevel === 'critical' || l.riskLevel === 'high').length
    } else {
      // 使用模拟数据
      loadMockLinks()
    }
  } catch (e) {
    console.error('加载链路列表失败', e)
    loadMockLinks()
  } finally {
    loading.value = false
  }
}

// 加载模拟数据
const loadMockLinks = () => {
  linkList.value = [
    { linkId: 'L-001', aDevice: 'CORE-01', deviceNameA: 'CORE-R1.HZ', vendorA: 'huawei', portA: 'GigabitEthernet0/0/1', ipA: '10.1.1.1/30', zDevice: 'CORE-02', deviceNameZ: 'CORE-R2.HZ', vendorZ: 'huawei', portZ: 'GigabitEthernet0/0/1', ipZ: '10.1.1.2/30', subnet: '10.1.1.0/30', igpTypeA: 'isis', igpTypeZ: 'isis', processIdA: '31', processIdZ: '31', costA: 10, costZ: 10, bfdA: true, bfdZ: true, mtuA: 1500, mtuZ: 1500, status: 'ok', crossProcess: false, riskLevel: '' },
    { linkId: 'L-002', aDevice: 'CORE-01', deviceNameA: 'CORE-R1.HZ', vendorA: 'huawei', portA: 'GigabitEthernet0/0/2', ipA: '10.1.2.1/30', zDevice: 'AGG-01', deviceNameZ: 'AGG-R1.NB', vendorZ: 'zte', portZ: 'GigabitEthernet0/0/1', ipZ: '10.1.2.2/30', subnet: '10.1.2.0/30', igpTypeA: 'isis', igpTypeZ: 'isis', processIdA: '31', processIdZ: '16', costA: 10, costZ: 15, bfdA: true, bfdZ: false, mtuA: 1500, mtuZ: 1500, status: 'cross', crossProcess: true, riskLevel: 'high' },
    { linkId: 'L-003', aDevice: 'AGG-01', deviceNameA: 'AGG-R1.NB', vendorA: 'zte', portA: 'GigabitEthernet0/0/2', ipA: '10.1.3.1/30', zDevice: 'AGG-02', deviceNameZ: 'AGG-R2.NB', vendorZ: 'zte', portZ: 'GigabitEthernet0/0/2', ipZ: '10.1.3.2/30', subnet: '10.1.3.0/30', igpTypeA: 'ospf', igpTypeZ: 'ospf', processIdA: '1', processIdZ: '1', costA: 5, costZ: 5, bfdA: false, bfdZ: false, mtuA: 1500, mtuZ: 1500, status: 'ok', crossProcess: false, riskLevel: '' },
    { linkId: 'L-004', aDevice: 'CORE-02', deviceNameA: 'CORE-R2.HZ', vendorA: 'huawei', portA: 'GigabitEthernet0/0/3', ipA: '10.1.4.1/30', zDevice: 'EDGE-01', deviceNameZ: 'EDGE-R1.WZ', vendorZ: 'huawei', portZ: 'GigabitEthernet0/0/1', ipZ: '10.1.4.2/30', subnet: '10.1.4.0/30', igpTypeA: 'isis', igpTypeZ: 'ospf', processIdA: '31', processIdZ: '2', costA: 20, costZ: 10, bfdA: false, bfdZ: true, mtuA: 1500, mtuZ: 1400, status: 'abnormal', crossProcess: true, riskLevel: 'critical' },
    { linkId: 'L-005', aDevice: 'EDGE-01', deviceNameA: 'EDGE-R1.WZ', vendorA: 'huawei', portA: 'GigabitEthernet0/0/2', ipA: '10.1.5.1/30', zDevice: 'EDGE-02', deviceNameZ: 'EDGE-R2.JX', vendorZ: 'huawei', portZ: 'GigabitEthernet0/0/2', ipZ: '10.1.5.2/30', subnet: '10.1.5.0/30', igpTypeA: 'isis', igpTypeZ: 'isis', processIdA: '31', processIdZ: '31', costA: 10, costZ: 10, bfdA: true, bfdZ: true, mtuA: 1500, mtuZ: 1500, status: 'ok', crossProcess: false, riskLevel: '' },
    { linkId: 'L-006', aDevice: 'CORE-01', deviceNameA: 'CORE-R1.HZ', vendorA: 'huawei', portA: 'GigabitEthernet0/0/4', ipA: '10.1.6.1/30', zDevice: 'CORE-02', deviceNameZ: 'CORE-R2.HZ', vendorZ: 'huawei', portZ: 'GigabitEthernet0/0/4', ipZ: '10.1.6.2/30', subnet: '10.1.6.0/30', igpTypeA: 'isis', igpTypeZ: 'isis', processIdA: '163', processIdZ: '31', costA: 10, costZ: 15, bfdA: true, bfdZ: true, mtuA: 1500, mtuZ: 1500, status: 'cross', crossProcess: true, riskLevel: 'high' }
  ]
  pagination.total = linkList.value.length
  stats.total = linkList.value.length
  stats.normal = 3
  stats.warning = 0
  stats.critical = 3

  // 加载邻接关系数据
  loadAdjacencyData()
}

// 加载邻接关系数据
const loadAdjacencyData = () => {
  adjacencyNodes.value = [
    { id: 'CORE-01', name: 'CORE-R1.HZ', vendor: 'huawei', linkCount: 4, processCount: 2, warningCount: 2, neighbors: [
      { name: 'CORE-R2.HZ', hasIssue: false }, { name: 'AGG-R1.NB', hasIssue: true }, { name: 'CORE-R2.HZ', hasIssue: true }, { name: 'AGG-R1.NB', hasIssue: true }
    ]},
    { id: 'CORE-02', name: 'CORE-R2.HZ', vendor: 'huawei', linkCount: 3, processCount: 2, warningCount: 1, neighbors: [
      { name: 'CORE-R1.HZ', hasIssue: false }, { name: 'EDGE-R1.WZ', hasIssue: true }
    ]},
    { id: 'AGG-01', name: 'AGG-R1.NB', vendor: 'zte', linkCount: 2, processCount: 2, warningCount: 1, neighbors: [
      { name: 'CORE-R1.HZ', hasIssue: true }, { name: 'AGG-R2.NB', hasIssue: false }
    ]},
    { id: 'AGG-02', name: 'AGG-R2.NB', vendor: 'zte', linkCount: 1, processCount: 1, warningCount: 0, neighbors: [
      { name: 'AGG-R1.NB', hasIssue: false }
    ]},
    { id: 'EDGE-01', name: 'EDGE-R1.WZ', vendor: 'huawei', linkCount: 2, processCount: 1, warningCount: 1, neighbors: [
      { name: 'CORE-R2.HZ', hasIssue: true }, { name: 'EDGE-R2.JX', hasIssue: false }
    ]},
    { id: 'EDGE-02', name: 'EDGE-R2.JX', vendor: 'huawei', linkCount: 1, processCount: 1, warningCount: 0, neighbors: [
      { name: 'EDGE-R1.WZ', hasIssue: false }
    ]}
  ]

  adjacencyList.value = [
    { deviceA: 'CORE-R1.HZ', deviceB: 'CORE-R2.HZ', interfaceA: 'GE0/0/1', interfaceB: 'GE0/0/1', subnet: '10.1.1.0/30', crossProcess: false },
    { deviceA: 'CORE-R1.HZ', deviceB: 'AGG-R1.NB', interfaceA: 'GE0/0/2', interfaceB: 'GE0/0/1', subnet: '10.1.2.0/30', crossProcess: true },
    { deviceA: 'AGG-R1.NB', deviceB: 'AGG-R2.NB', interfaceA: 'GE0/0/2', interfaceB: 'GE0/0/2', subnet: '10.1.3.0/30', crossProcess: false },
    { deviceA: 'CORE-R2.HZ', deviceB: 'EDGE-R1.WZ', interfaceA: 'GE0/0/3', interfaceB: 'GE0/0/1', subnet: '10.1.4.0/30', crossProcess: true }
  ]

  adjacencyStats.deviceCount = adjacencyNodes.value.length
  adjacencyStats.linkCount = adjacencyList.value.length
  adjacencyStats.crossProcessCount = adjacencyList.value.filter(l => l.crossProcess).length
}

// 重置查询
const resetQuery = () => {
  queryForm.riskLevel = ''
  queryForm.crossProcess = null
  queryForm.status = ''
  pagination.pageNum = 1
  loadLinks()
}

// 查看详情
const viewDetail = (row) => {
  selectedLink.value = row
  detailDrawer.value = true
}

// ========== 辅助方法 ==========

const getVendorType = (vendor) => {
  const map = { huawei: '', zte: 'warning' }
  return map[vendor?.toLowerCase()] || 'info'
}

const getVendorLabel = (vendor) => {
  const map = { huawei: '华为', zte: '中兴' }
  return map[vendor?.toLowerCase()] || vendor || '-'
}

const getStatusTagType = (status) => {
  const map = { ok: 'success', normal: 'success', abnormal: 'danger', cross: 'warning', single: 'info' }
  return map[status] || 'info'
}

const getStatusLabel = (status) => {
  const map = { ok: '已建邻居', normal: '已建邻居', abnormal: '邻居异常', cross: '跨进程', single: '单端' }
  return map[status] || status || '-'
}

const getRiskType = (level) => {
  const map = { critical: 'danger', high: 'danger', medium: 'warning', low: 'info', '': 'success' }
  return map[level] || 'info'
}

const getInconsistencyClass = (row, field) => {
  if (field === 'processId') {
    return row.processIdA !== row.processIdZ ? 'inconsistent' : ''
  }
  if (field === 'cost') {
    return isCostMismatch(row) ? 'warning' : ''
  }
  return ''
}

const getBfdClass = (row) => {
  return row.bfdA !== row.bfdZ ? 'inconsistent' : ''
}

const getMtuClass = (row) => {
  return row.mtuA !== row.mtuZ ? 'warning' : ''
}

const isCostMismatch = (row) => {
  if (row.costA == null || row.costZ == null) return false
  const diff = Math.abs(row.costA - row.costZ)
  const max = Math.max(row.costA, row.costZ)
  return max > 0 && diff / max > 0.5
}

const getInconsistencies = (link) => {
  const items = []
  if (link.processIdA !== link.processIdZ) {
    items.push({ field: '进程号', detail: `${link.processIdA} vs ${link.processIdZ}` })
  }
  if (isCostMismatch(link)) {
    items.push({ field: 'Cost', detail: `${link.costA} vs ${link.costZ} (差异>50%)` })
  }
  if (link.bfdA !== link.bfdZ) {
    items.push({ field: 'BFD', detail: `${link.bfdA ? '启用' : '禁用'} vs ${link.bfdZ ? '启用' : '禁用'}` })
  }
  if (link.mtuA !== link.mtuZ) {
    items.push({ field: 'MTU', detail: `${link.mtuA} vs ${link.mtuZ}` })
  }
  if (link.igpTypeA !== link.igpTypeZ) {
    items.push({ field: 'IGP类型', detail: `${link.igpTypeA} vs ${link.igpTypeZ}` })
  }
  return items
}

onMounted(() => {
  loadLinks()
})
</script>

<style lang="scss" scoped>
.links-page {
  .filter-card {
    margin-bottom: 16px;

    ::v-deep .el-card__body {
      padding: 16px;
    }

    .filter-stats {
      display: flex;
      gap: 24px;
      margin-top: 12px;
      padding-top: 12px;
      border-top: 1px solid #ebeef5;

      .stat-item {
        display: flex;
        flex-direction: column;
        align-items: center;

        .stat-value {
          font-size: 20px;
          font-weight: bold;
          color: #303133;
        }

        .stat-label {
          font-size: 12px;
          color: #909399;
        }

        &.success .stat-value { color: #67c23a; }
        &.warning .stat-value { color: #e6a23c; }
        &.danger .stat-value { color: #f56c6c; }
      }
    }
  }

  .main-tabs {
    ::v-deep .el-tabs__header {
      margin-bottom: 16px;
    }
  }

  // 邻居列表
  .device-cell {
    display: flex;
    align-items: center;
    gap: 8px;

    .device-name {
      font-weight: 500;
    }
  }

  .interface-cell {
    font-size: 12px;
    color: #606266;
    margin-top: 2px;
  }

  .ip-cell {
    font-size: 11px;
    color: #909399;
  }

  .subnet-code {
    font-size: 12px;
    color: #409eff;
  }

  .igp-match {
    color: #67c23a;
    font-weight: 500;
  }

  .igp-mismatch {
    color: #f56c6c;
    font-weight: 500;
  }

  .consistency-items {
    display: flex;
    flex-wrap: wrap;
    gap: 6px;
  }

  .consistency-item {
    display: flex;
    align-items: center;
    gap: 4px;
    padding: 2px 6px;
    border-radius: 3px;
    font-size: 12px;
    background: #f0f9eb;
    color: #67c23a;

    &.inconsistent, &.warning {
      background: #fef0f0;
      color: #f56c6c;
    }

    .item-label {
      font-weight: 500;
    }

    .item-icon {
      font-size: 12px;

      &.warn {
        color: #e6a23c;
      }
    }
  }

  // 链路详情
  .link-detail {
    padding: 16px;

    .inconsistency-list {
      .inconsistency-item {
        display: flex;
        align-items: center;
        gap: 12px;
        padding: 8px 0;
        border-bottom: 1px dashed #ebeef5;

        &:last-child {
          border-bottom: none;
        }

        .item-desc {
          color: #606266;
        }
      }
    }
  }

  .pagination {
    margin-top: 16px;
    display: flex;
    justify-content: flex-end;
  }

  // 设备邻接关系
  .adjacency-container {
    padding: 0;
  }

  .adjacency-stats {
    display: flex;
    flex-direction: column;
    gap: 12px;

    .stat-box {
      background: #f5f7fa;
      border-radius: 6px;
      padding: 16px;
      text-align: center;

      .stat-value {
        font-size: 28px;
        font-weight: bold;
        color: #303133;
      }

      .stat-label {
        font-size: 12px;
        color: #909399;
        margin-top: 4px;
      }
    }
  }

  .adjacency-graph {
    background: #fafafa;
    border-radius: 8px;
    padding: 16px;
    min-height: 300px;
  }

  .device-nodes {
    display: grid;
    grid-template-columns: repeat(auto-fill, minmax(180px, 1fr));
    gap: 12px;
  }

  .device-node {
    background: #fff;
    border: 1px solid #ebeef5;
    border-radius: 6px;
    padding: 12px;
    transition: all 0.3s;

    &:hover {
      box-shadow: 0 2px 8px rgba(0, 0, 0, 0.1);
    }

    &.has-warning {
      border-left: 3px solid #e6a23c;
    }

    .node-header {
      display: flex;
      justify-content: space-between;
      align-items: center;
      margin-bottom: 8px;
    }

    .node-name {
      font-size: 14px;
      font-weight: 500;
      color: #303133;
      margin-bottom: 4px;
      overflow: hidden;
      text-overflow: ellipsis;
      white-space: nowrap;
    }

    .node-meta {
      font-size: 12px;
      color: #909399;
      margin-bottom: 8px;

      span {
        margin-right: 8px;
      }
    }

    .node-neighbors {
      display: flex;
      flex-wrap: wrap;
      gap: 4px;

      .more {
        font-size: 12px;
        color: #909399;
        padding: 2px 6px;
      }
    }
  }
}
</style>