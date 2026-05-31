<template>
  <div class="domain-page">
    <el-card class="filter-card">
      <el-form inline>
        <el-form-item label="扫描批次">
          <el-select v-model="scanRunId" placeholder="请选择批次" clearable>
            <el-option
              v-for="scan in scanList"
              :key="scan.id"
              :label="`${scan.tsCompact} (${scan.configCount}台)`"
              :value="scan.id"
            />
          </el-select>
        </el-form-item>
        <el-form-item label="协议">
          <el-select v-model="protocol" placeholder="请选择" clearable style="width: 120px">
            <el-option label="全部" value="all" />
            <el-option label="ISIS" value="isis" />
            <el-option label="OSPF" value="ospf" />
          </el-select>
        </el-form-item>
        <el-form-item>
          <el-button type="primary" @click="loadData" :loading="loading">
            <el-icon><Refresh /></el-icon>
            刷新
          </el-button>
        </el-form-item>
      </el-form>
    </el-card>

    <el-card class="main-card">
      <el-tabs v-model="activeTab" class="domain-tabs">
        <el-tab-pane label="全域对比" name="comparison">
          <ProcessComparison :data="comparisonData" />
        </el-tab-pane>
        <el-tab-pane label="进程互引" name="mutual">
          <MutualRelations :data="mutualData" />
        </el-tab-pane>
        <el-tab-pane label="重分发流向" name="redistribution">
          <RedistributionFlow :data="flowData" />
        </el-tab-pane>
        <el-tab-pane label="总览" name="overview">
          <DomainOverview :data="overviewData" />
        </el-tab-pane>
        <el-tab-pane label="OSPF架构" name="ospf">
          <OspfArchitecture :data="ospfData" />
        </el-tab-pane>
        <el-tab-pane label="VPN承载" name="vpn">
          <VpnInference :data="vpnData" />
        </el-tab-pane>
      </el-tabs>
    </el-card>
  </div>
</template>

<script setup>
import { ref, onMounted, watch } from 'vue'
import { domainApi, scanApi } from '@/api'
import { ElMessage } from 'element-plus'
import { Refresh } from '@element-plus/icons-vue'

import ProcessComparison from './domain/ProcessComparison.vue'
import MutualRelations from './domain/MutualRelations.vue'
import RedistributionFlow from './domain/RedistributionFlow.vue'
import DomainOverview from './domain/DomainOverview.vue'
import OspfArchitecture from './domain/OspfArchitecture.vue'
import VpnInference from './domain/VpnInference.vue'

const activeTab = ref('comparison')
const loading = ref(false)
const scanRunId = ref(null)
const protocol = ref('all')
const scanList = ref([])

// 各标签页数据
const comparisonData = ref({})
const mutualData = ref({})
const flowData = ref({})
const overviewData = ref({})
const ospfData = ref({})
const vpnData = ref({})

// 加载扫描批次列表
const loadScanList = async () => {
  try {
    const res = await scanApi.list({ page: { pageNum: 1, pageSize: 10 } })
    if (res.data) {
      scanList.value = res.data.list || []
      // 默认选择最新批次
      if (scanList.value.length > 0 && !scanRunId.value) {
        scanRunId.value = scanList.value[0].id
      }
    }
  } catch (e) {
    console.error('加载扫描列表失败', e)
  }
}

// 加载数据
const loadData = async () => {
  loading.value = true
  const params = {
    scanRunId: scanRunId.value,
    protocol: protocol.value
  }

  try {
    const promises = [
      domainApi.processComparison(params),
      domainApi.mutualRelations(params),
      domainApi.redistributionFlow({ ...params, statusFilter: 'all', groupBy: 'none' }),
      domainApi.overview({ scanRunId: scanRunId.value }),
      domainApi.ospfArchitecture({ scanRunId: scanRunId.value }),
      domainApi.vpnInference({ scanRunId: scanRunId.value })
    ]

    const [comparison, mutual, flow, overview, ospf, vpn] = await Promise.all(promises)

    comparisonData.value = comparison.data || {}
    mutualData.value = mutual.data || {}
    flowData.value = flow.data || {}
    overviewData.value = overview.data || {}
    ospfData.value = ospf.data || {}
    vpnData.value = vpn.data || {}

    ElMessage.success('加载完成')
  } catch (e) {
    console.error('加载域内数据失败', e)
    ElMessage.error('加载失败')
  } finally {
    loading.value = false
  }
}

onMounted(() => {
  loadScanList().then(() => {
    loadData()
  })
})

watch([scanRunId, protocol], () => {
  if (scanRunId.value) {
    loadData()
  }
})
</script>

<style lang="scss" scoped>
.domain-page {
  .filter-card {
    margin-bottom: 16px;
  }

  .main-card {
    .domain-tabs {
      ::v-deep .el-tabs__header {
        margin-bottom: 16px;
      }
    }
  }
}
</style>