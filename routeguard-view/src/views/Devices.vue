<template>
  <div class="devices-page">
    <el-card class="filter-card">
      <el-form inline>
        <el-form-item label="关键字">
          <el-input v-model="queryForm.keyword" placeholder="设备名称/标识" clearable style="width: 180px;" />
        </el-form-item>
        <el-form-item label="厂商">
          <el-select v-model="queryForm.vendor" placeholder="全部" clearable style="width: 120px;">
            <el-option label="华为" value="huawei" />
            <el-option label="中兴" value="zte" />
          </el-select>
        </el-form-item>
        <el-form-item label="地市">
          <el-input v-model="queryForm.city" placeholder="地市" clearable style="width: 120px;" />
        </el-form-item>
        <el-form-item label="告警级别">
          <el-select v-model="queryForm.severity" placeholder="全部" clearable style="width: 120px;">
            <el-option label="严重" value="critical" />
            <el-option label="高" value="high" />
            <el-option label="中" value="medium" />
            <el-option label="低" value="low" />
          </el-select>
        </el-form-item>
        <el-form-item>
          <el-button type="primary" @click="loadDevices">
            <el-icon><Search /></el-icon>
            查询
          </el-button>
          <el-button @click="resetQuery">重置</el-button>
        </el-form-item>
      </el-form>
      <div class="filter-actions">
        <el-radio-group v-model="viewMode" size="small">
          <el-radio-button value="card">
            <el-icon><Grid /></el-icon> 卡片
          </el-radio-button>
          <el-radio-button value="table">
            <el-icon><List /></el-icon> 表格
          </el-radio-button>
        </el-radio-group>
        <el-upload
          :action="uploadUrl"
          :show-file-list="false"
          :on-success="handleUploadSuccess"
          :on-error="handleUploadError"
          accept=".txt,.cfg,.conf"
          multiple
        >
          <el-button type="primary" plain>
            <el-icon><Upload /></el-icon>
            上传配置
          </el-button>
        </el-upload>
        <el-button type="success" @click="triggerScan">
          <el-icon><VideoPlay /></el-icon>
          开始分析
        </el-button>
      </div>
    </el-card>

    <el-tabs v-model="activeTab" class="main-tabs">
      <!-- 标签页1：稽核结果 -->
      <el-tab-pane label="稽核结果" name="findings">
        <!-- 卡片视图 -->
        <div v-if="viewMode === 'card'" class="device-cards">
          <div v-if="loading" class="loading-container">
            <el-icon class="is-loading" style="font-size: 32px;"><Loading /></el-icon>
          </div>
          <div v-else-if="!deviceList.length" class="empty-container">
            <el-empty description="暂无设备数据" />
          </div>
          <div v-else class="cards-grid">
            <div
              v-for="device in deviceList"
              :key="device.deviceKey"
              class="device-card"
              :class="getCardClass(device)"
              @click="viewDetail(device)"
            >
              <div class="card-header">
                <el-tag :type="getVendorType(device.vendor)" size="small">
                  {{ getVendorLabel(device.vendor) }}
                </el-tag>
                <el-tag v-if="device.findingCount > 0" :type="getSeverityType(device)" size="small">
                  {{ device.findingCount }} 问题
                </el-tag>
              </div>
              <div class="card-body">
                <h3 class="device-name" :title="device.deviceName">
                  {{ device.deviceName || device.deviceKey }}
                </h3>
                <p class="device-key">{{ device.deviceKey }}</p>
              </div>
              <div class="card-stats">
                <div class="stat-item">
                  <span class="stat-label">进程</span>
                  <span class="stat-value">
                    <el-tag v-if="device.isisCount > 0" size="small" type="success">ISIS {{ device.isisCount }}</el-tag>
                    <el-tag v-if="device.ospfCount > 0" size="small" type="primary">OSPF {{ device.ospfCount }}</el-tag>
                    <span v-if="!device.isisCount && !device.ospfCount">-</span>
                  </span>
                </div>
                <div class="stat-item">
                  <span class="stat-label">配置行数</span>
                  <span class="stat-value">{{ device.lineCount || '-' }}</span>
                </div>
              </div>
              <div class="card-footer">
                <div class="risk-score" :class="getRiskClass(device)">
                  <el-progress
                    type="circle"
                    :percentage="device.riskScore || 0"
                    :width="50"
                    :stroke-width="6"
                    :color="getRiskColor(device)"
                  >
                    <template #default="{ percentage }">
                      <span class="score-value">{{ percentage }}</span>
                    </template>
                  </el-progress>
                  <span class="score-label">风险评分</span>
                </div>
              </div>
              <div class="card-alerts" v-if="getAlertTags(device).length">
                <el-tag
                  v-for="(tag, idx) in getAlertTags(device)"
                  :key="idx"
                  :type="tag.type"
                  size="small"
                >
                  {{ tag.label }}
                </el-tag>
              </div>
              <div class="card-actions" @click.stop>
                <el-button type="primary" link size="small" @click="viewDetail(device)">详情</el-button>
                <el-button type="danger" link size="small" @click="deleteDevice(device)">删除</el-button>
              </div>
            </div>
          </div>
        </div>

        <!-- 表格视图 -->
        <el-table v-else :data="deviceList" v-loading="loading" stripe>
          <el-table-column prop="deviceName" label="设备名称" min-width="200" show-overflow-tooltip />
          <el-table-column prop="deviceKey" label="设备标识" width="180" show-overflow-tooltip />
          <el-table-column prop="vendor" label="厂商" width="80">
            <template #default="{ row }">
              <el-tag :type="getVendorType(row.vendor)" size="small">
                {{ getVendorLabel(row.vendor) }}
              </el-tag>
            </template>
          </el-table-column>
          <el-table-column prop="city" label="地市" width="100" />
          <el-table-column prop="lineCount" label="配置行数" width="100" align="right" />
          <el-table-column label="进程数" width="120">
            <template #default="{ row }">
              <span v-if="row.isisCount > 0" class="process-tag isis">ISIS {{ row.isisCount }}</span>
              <span v-if="row.ospfCount > 0" class="process-tag ospf">OSPF {{ row.ospfCount }}</span>
            </template>
          </el-table-column>
          <el-table-column prop="riskScore" label="风险评分" width="100" align="center">
            <template #default="{ row }">
              <el-tag :type="getRiskTagType(row)" size="small">
                {{ row.riskScore || 0 }}
              </el-tag>
            </template>
          </el-table-column>
          <el-table-column prop="findingCount" label="问题数" width="80" align="center">
            <template #default="{ row }">
              <el-link type="danger" :underline="false" v-if="row.findingCount > 0">
                {{ row.findingCount }}
              </el-link>
              <span v-else class="no-finding">0</span>
            </template>
          </el-table-column>
          <el-table-column label="操作" width="120" fixed="right">
            <template #default="{ row }">
              <el-button type="primary" link @click="viewDetail(row)">详情</el-button>
              <el-button type="danger" link @click="deleteDevice(row)">删除</el-button>
            </template>
          </el-table-column>
        </el-table>

        <!-- 分页 -->
        <div class="pagination">
          <el-pagination
            v-model:current-page="pagination.pageNum"
            v-model:page-size="pagination.pageSize"
            :total="pagination.total"
            :page-sizes="[12, 24, 48, 96]"
            layout="total, sizes, prev, pager, next"
            @size-change="loadDevices"
            @current-change="loadDevices"
          />
        </div>
      </el-tab-pane>

      <!-- 标签页2：路由对象管理 -->
      <el-tab-pane label="路由对象管理" name="route-objects">
        <el-card class="route-objects-card">
          <el-form inline class="route-filter">
            <el-form-item label="类型">
              <el-select v-model="routeFilter.type" placeholder="全部" clearable style="width: 140px;">
                <el-option label="路由策略" value="route-policy" />
                <el-option label="前缀列表" value="prefix-list" />
                <el-option label="ACL" value="acl" />
              </el-select>
            </el-form-item>
            <el-form-item label="关键字">
              <el-input v-model="routeFilter.keyword" placeholder="名称搜索" clearable style="width: 150px;" />
            </el-form-item>
            <el-form-item>
              <el-button type="primary" @click="loadRouteObjects">查询</el-button>
              <el-button @click="routeFilter.keyword = ''; routeFilter.type = ''; loadRouteObjects()">重置</el-button>
            </el-form-item>
          </el-form>

          <el-table :data="routeObjectList" v-loading="routeLoading" stripe>
            <el-table-column prop="id" label="ID" width="120" />
            <el-table-column prop="deviceName" label="设备名" min-width="150" show-overflow-tooltip />
            <el-table-column prop="type" label="类型" width="120">
              <template #default="{ row }">
                <el-tag :type="getRouteTypeTag(row.type)" size="small">
                  {{ getRouteTypeLabel(row.type) }}
                </el-tag>
              </template>
            </el-table-column>
            <el-table-column prop="name" label="名称" min-width="180">
              <template #default="{ row }">
                <code>{{ row.name }}</code>
              </template>
            </el-table-column>
            <el-table-column v-if="routeFilter.type === 'route-policy'" prop="clauseCount" label="Clause数" width="100" align="center" />
            <el-table-column v-if="routeFilter.type === 'route-policy' || routeFilter.type === 'prefix-list'" prop="ipPrefix" label="IP前缀" width="150">
              <template #default="{ row }">
                <code v-if="row.ipPrefix">{{ row.ipPrefix }}</code>
                <span v-else>-</span>
              </template>
            </el-table-column>
            <el-table-column prop="referenceCount" label="引用次数" width="100" align="center">
              <template #default="{ row }">
                <el-tag v-if="row.referenceCount > 0" type="info" size="small">
                  {{ row.referenceCount }}
                </el-tag>
                <span v-else class="no-finding">0</span>
              </template>
            </el-table-column>
            <el-table-column label="操作" width="100" fixed="right">
              <template #default="{ row }">
                <el-button type="primary" link @click="viewRouteObject(row)">详情</el-button>
              </template>
            </el-table-column>
          </el-table>

          <!-- 路由对象详情抽屉 -->
          <el-drawer v-model="routeDetailDrawer" title="路由对象详情" size="500px" direction="rtl">
            <div v-if="selectedRouteObject" class="route-detail">
              <el-descriptions :column="1" border size="small">
                <el-descriptions-item label="设备">
                  {{ selectedRouteObject.deviceName }}
                </el-descriptions-item>
                <el-descriptions-item label="类型">
                  <el-tag :type="getRouteTypeTag(selectedRouteObject.type)" size="small">
                    {{ getRouteTypeLabel(selectedRouteObject.type) }}
                  </el-tag>
                </el-descriptions-item>
                <el-descriptions-item label="名称">
                  <code>{{ selectedRouteObject.name }}</code>
                </el-descriptions-item>
                <el-descriptions-item label="引用次数">
                  {{ selectedRouteObject.referenceCount }}
                </el-descriptions-item>
              </el-descriptions>

              <el-divider>引用关系</el-divider>

              <div v-if="selectedRouteObject.references?.length" class="references">
                <div v-for="(ref, idx) in selectedRouteObject.references" :key="idx" class="reference-item">
                  <el-tag size="small">{{ ref.type }}</el-tag>
                  <span>{{ ref.processId }}</span>
                </div>
              </div>
              <el-empty v-else description="暂无引用关系" :image-size="60" />
            </div>
          </el-drawer>

          <!-- 分页 -->
          <div class="pagination">
            <el-pagination
              v-model:current-page="routePagination.pageNum"
              v-model:page-size="routePagination.pageSize"
              :total="routePagination.total"
              :page-sizes="[10, 20, 50]"
              layout="total, sizes, prev, pager, next"
              @size-change="loadRouteObjects"
              @current-change="loadRouteObjects"
            />
          </div>
        </el-card>
      </el-tab-pane>
    </el-tabs>
  </div>
</template>

<script setup>
import { ref, reactive, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import { ElMessage, ElMessageBox } from 'element-plus'
import {
  Search, Grid, List, Upload, VideoPlay, Loading
} from '@element-plus/icons-vue'
import { deviceApi, scanApi } from '@/api'

const router = useRouter()

// 状态
const loading = ref(false)
const routeLoading = ref(false)
const activeTab = ref('findings')
const viewMode = ref('card')
const uploadUrl = '/api/rg/audit/devices/upload'

// 设备列表
const deviceList = ref([])

// 路由对象列表
const routeObjectList = ref([])
const routeDetailDrawer = ref(false)
const selectedRouteObject = ref(null)

// 查询表单
const queryForm = reactive({
  keyword: '',
  vendor: '',
  city: '',
  severity: ''
})

const pagination = reactive({
  pageNum: 1,
  pageSize: 24,
  total: 0
})

const routeFilter = reactive({
  type: '',
  keyword: ''
})

const routePagination = reactive({
  pageNum: 1,
  pageSize: 10,
  total: 0
})

// 加载设备列表
const loadDevices = async () => {
  loading.value = true
  try {
    const res = await deviceApi.list({
      ...queryForm,
      page: { pageNum: pagination.pageNum, pageSize: pagination.pageSize }
    })

    const data = res?.data || res || {}
    const list = Array.isArray(data.list) ? data.list : []
    const total = data.total || list.length

    deviceList.value = list
    pagination.total = total
  } catch (e) {
    console.error('加载设备列表失败', e)
    ElMessage.error('加载设备列表失败')
  } finally {
    loading.value = false
  }
}

// 加载路由对象列表
const loadRouteObjects = async () => {
  routeLoading.value = true
  try {
    const res = await deviceApi.listRouteObjects({
      ...routeFilter,
      page: { pageNum: routePagination.pageNum, pageSize: routePagination.pageSize }
    })

    const data = res?.data || res || {}
    const list = Array.isArray(data.list) ? data.list : []
    const total = data.total || list.length

    routeObjectList.value = list
    routePagination.total = total
  } catch (e) {
    console.error('加载路由对象失败', e)
  } finally {
    routeLoading.value = false
  }
}

// 重置查询
const resetQuery = () => {
  queryForm.keyword = ''
  queryForm.vendor = ''
  queryForm.city = ''
  queryForm.severity = ''
  pagination.pageNum = 1
  loadDevices()
}

// 上传成功
const handleUploadSuccess = () => {
  ElMessage.success('上传成功')
  loadDevices()
}

// 上传失败
const handleUploadError = () => {
  ElMessage.error('上传失败')
}

// 查看设备详情
const viewDetail = (device) => {
  router.push(`/devices/${device.deviceKey}`)
}

// 查看路由对象详情
const viewRouteObject = async (row) => {
  try {
    const res = await deviceApi.getRouteObject(row.id)
    selectedRouteObject.value = res?.data || row
    routeDetailDrawer.value = true
  } catch (e) {
    selectedRouteObject.value = row
    routeDetailDrawer.value = true
  }
}

// 删除设备
const deleteDevice = async (row) => {
  try {
    await ElMessageBox.confirm(`确定删除设备 ${row.deviceName || row.deviceKey}？`, '提示', {
      type: 'warning'
    })
    await deviceApi.delete(row.deviceKey)
    ElMessage.success('删除成功')
    loadDevices()
  } catch (e) {
    if (e !== 'cancel') {
      ElMessage.error('删除失败')
    }
  }
}

// 触发扫描
const triggerScan = async () => {
  try {
    await ElMessageBox.confirm('是否开始配置分析？', '提示', { type: 'info' })
    const res = await scanApi.trigger()
    if (res.code === 0 || res.data) {
      ElMessage.success('扫描任务已启动')
      loadDevices()
    }
  } catch (e) {
    if (e !== 'cancel') {
      ElMessage.error('启动扫描失败')
    }
  }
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

const getSeverityType = (device) => {
  if (!device.severityCounts) return 'info'
  if (device.severityCounts.critical > 0) return 'danger'
  if (device.severityCounts.high > 0) return 'warning'
  if (device.severityCounts.medium > 0) return 'info'
  return 'success'
}

const getRiskClass = (device) => {
  const score = device.riskScore || 0
  if (score >= 80) return 'risk-high'
  if (score >= 50) return 'risk-medium'
  return 'risk-low'
}

const getRiskColor = (device) => {
  const score = device.riskScore || 0
  if (score >= 80) return '#f56c6c'
  if (score >= 50) return '#e6a23c'
  return '#67c23a'
}

const getRiskTagType = (device) => {
  const score = device.riskScore || 0
  if (score >= 80) return 'danger'
  if (score >= 50) return 'warning'
  return 'success'
}

const getCardClass = (device) => {
  const score = device.riskScore || 0
  if (score >= 80) return 'card-critical'
  if (score >= 50) return 'card-warning'
  if (device.findingCount > 0) return 'card-danger'
  return 'card-normal'
}

const getAlertTags = (device) => {
  const tags = []
  if (!device.severityCounts) return tags
  if (device.severityCounts.critical > 0) {
    tags.push({ label: `P0 ${device.severityCounts.critical}`, type: 'danger' })
  }
  if (device.severityCounts.high > 0) {
    tags.push({ label: `P1 ${device.severityCounts.high}`, type: 'warning' })
  }
  if (device.severityCounts.medium > 0) {
    tags.push({ label: `P2 ${device.severityCounts.medium}`, type: 'info' })
  }
  return tags
}

const getRouteTypeTag = (type) => {
  const map = { 'route-policy': '', 'prefix-list': 'success', 'acl': 'warning' }
  return map[type] || 'info'
}

const getRouteTypeLabel = (type) => {
  const map = { 'route-policy': '路由策略', 'prefix-list': '前缀列表', 'acl': 'ACL' }
  return map[type] || type
}

onMounted(() => {
  loadDevices()
})
</script>

<style lang="scss" scoped>
.devices-page {
  .filter-card {
    margin-bottom: 16px;

    ::v-deep .el-card__body {
      padding: 16px;
    }

    .filter-actions {
      display: flex;
      justify-content: space-between;
      align-items: center;
      margin-top: 12px;
      padding-top: 12px;
      border-top: 1px solid #ebeef5;
    }
  }

  .main-tabs {
    ::v-deep .el-tabs__header {
      margin-bottom: 16px;
    }
  }

  // 卡片网格
  .device-cards {
    min-height: 300px;
  }

  .loading-container,
  .empty-container {
    display: flex;
    justify-content: center;
    align-items: center;
    min-height: 300px;
  }

  .cards-grid {
    display: grid;
    grid-template-columns: repeat(auto-fill, minmax(280px, 1fr));
    gap: 16px;
  }

  .device-card {
    background: #fff;
    border: 1px solid #ebeef5;
    border-radius: 8px;
    padding: 16px;
    cursor: pointer;
    transition: all 0.3s;
    position: relative;

    &:hover {
      box-shadow: 0 4px 12px rgba(0, 0, 0, 0.1);
      transform: translateY(-2px);
    }

    &.card-critical {
      border-left: 4px solid #f56c6c;
    }

    &.card-warning {
      border-left: 4px solid #e6a23c;
    }

    &.card-danger {
      border-left: 4px solid #f56c6c;
    }

    &.card-normal {
      border-left: 4px solid #67c23a;
    }

    .card-header {
      display: flex;
      justify-content: space-between;
      align-items: center;
      margin-bottom: 12px;
    }

    .card-body {
      margin-bottom: 12px;

      .device-name {
        margin: 0 0 4px 0;
        font-size: 16px;
        font-weight: 500;
        color: #303133;
        overflow: hidden;
        text-overflow: ellipsis;
        white-space: nowrap;
      }

      .device-key {
        margin: 0;
        font-size: 12px;
        color: #909399;
      }
    }

    .card-stats {
      display: flex;
      gap: 16px;
      margin-bottom: 12px;

      .stat-item {
        display: flex;
        flex-direction: column;

        .stat-label {
          font-size: 12px;
          color: #909399;
        }

        .stat-value {
          display: flex;
          gap: 4px;
          flex-wrap: wrap;
        }
      }
    }

    .card-footer {
      display: flex;
      justify-content: center;
      margin-bottom: 12px;

      .risk-score {
        display: flex;
        flex-direction: column;
        align-items: center;

        .score-value {
          font-size: 14px;
          font-weight: bold;
        }

        .score-label {
          font-size: 12px;
          color: #909399;
          margin-top: 4px;
        }
      }
    }

    .card-alerts {
      display: flex;
      gap: 4px;
      flex-wrap: wrap;
      margin-bottom: 12px;
    }

    .card-actions {
      display: flex;
      justify-content: flex-end;
      gap: 8px;
      border-top: 1px solid #f0f0f0;
      padding-top: 12px;
      margin-top: 8px;
    }
  }

  // 表格样式
  .process-tag {
    display: inline-block;
    padding: 2px 6px;
    border-radius: 3px;
    font-size: 12px;
    margin-right: 4px;

    &.isis {
      background: #f0f9eb;
      color: #67c23a;
    }

    &.ospf {
      background: #ecf5ff;
      color: #409eff;
    }
  }

  .no-finding {
    color: #67c23a;
  }

  // 路由对象
  .route-objects-card {
    ::v-deep .el-card__body {
      padding: 16px;
    }
  }

  .route-filter {
    margin-bottom: 16px;
  }

  .route-detail {
    padding: 16px;

    .references {
      display: flex;
      flex-wrap: wrap;
      gap: 8px;

      .reference-item {
        display: flex;
        align-items: center;
        gap: 8px;
        padding: 8px 12px;
        background: #f5f7fa;
        border-radius: 4px;
      }
    }
  }

  .pagination {
    margin-top: 16px;
    display: flex;
    justify-content: flex-end;
  }
}
</style>