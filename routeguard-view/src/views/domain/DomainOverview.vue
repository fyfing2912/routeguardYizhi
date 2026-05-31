<template>
  <div class="domain-overview">
    <el-row :gutter="16">
      <!-- 设备统计 -->
      <el-col :span="12">
        <el-card header="设备统计" class="stat-card">
          <el-descriptions :column="2" border size="small">
            <el-descriptions-item label="总设备数">
              <el-statistic :value="data.deviceStats?.total || 0" />
            </el-descriptions-item>
            <el-descriptions-item label="ISIS设备">
              <el-statistic :value="data.deviceStats?.isis || 0" />
            </el-descriptions-item>
            <el-descriptions-item label="OSPF设备">
              <el-statistic :value="data.deviceStats?.ospf || 0" />
            </el-descriptions-item>
            <el-descriptions-item label="混合设备">
              <el-statistic :value="data.deviceStats?.mixed || 0" />
            </el-descriptions-item>
          </el-descriptions>
        </el-card>
      </el-col>

      <!-- 进程统计 -->
      <el-col :span="12">
        <el-card header="进程统计" class="stat-card">
          <el-descriptions :column="2" border size="small">
            <el-descriptions-item label="总进程数">
              <el-statistic :value="data.processStats?.total || 0" />
            </el-descriptions-item>
            <el-descriptions-item label="ISIS进程">
              <el-statistic :value="data.processStats?.isis || 0" />
            </el-descriptions-item>
            <el-descriptions-item label="OSPF进程">
              <el-statistic :value="data.processStats?.ospf || 0" />
            </el-descriptions-item>
          </el-descriptions>
        </el-card>
      </el-col>
    </el-row>

    <el-row :gutter="16" style="margin-top: 16px">
      <!-- 链路统计 -->
      <el-col :span="12">
        <el-card header="链路统计" class="stat-card">
          <el-descriptions :column="2" border size="small">
            <el-descriptions-item label="总链路数">
              <el-statistic :value="data.linkStats?.total || 0" />
            </el-descriptions-item>
            <el-descriptions-item label="域内链路">
              <el-statistic :value="data.linkStats?.intraProcess || 0" />
            </el-descriptions-item>
            <el-descriptions-item label="跨进程链路">
              <el-statistic :value="data.linkStats?.crossProcess || 0">
                <template #suffix>
                  <el-tag v-if="data.linkStats?.crossProcess > 0" type="warning" size="small">风险</el-tag>
                </template>
              </el-statistic>
            </el-descriptions-item>
          </el-descriptions>
        </el-card>
      </el-col>

      <!-- 重分发统计 -->
      <el-col :span="12">
        <el-card header="重分发统计" class="stat-card">
          <el-descriptions :column="2" border size="small">
            <el-descriptions-item label="总边数">
              <el-statistic :value="data.redistributionStats?.totalEdges || 0" />
            </el-descriptions-item>
            <el-descriptions-item label="双向环路">
              <el-statistic :value="data.redistributionStats?.bidirectional || 0">
                <template #suffix>
                  <el-tag v-if="data.redistributionStats?.bidirectional > 0" type="danger" size="small">风险</el-tag>
                </template>
              </el-statistic>
            </el-descriptions-item>
            <el-descriptions-item label="有防环保护">
              <el-statistic :value="data.redistributionStats?.withProtection || 0" />
            </el-descriptions-item>
            <el-descriptions-item label="无防环保护">
              <el-statistic :value="data.redistributionStats?.withoutProtection || 0">
                <template #suffix>
                  <el-tag v-if="data.redistributionStats?.withoutProtection > 0" type="warning" size="small">需处理</el-tag>
                </template>
              </el-statistic>
            </el-descriptions-item>
          </el-descriptions>
        </el-card>
      </el-col>
    </el-row>

    <!-- 协议分布 -->
    <el-card header="协议分布" class="protocol-card" style="margin-top: 16px">
      <el-table :data="data.protocolDistribution || []" border stripe size="small">
        <el-table-column prop="protocol" label="协议" width="100">
          <template #default="{ row }">
            <el-tag :type="row.protocol === 'isis' ? 'success' : 'primary'">
              {{ row.protocol?.toUpperCase() }}
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column prop="deviceCount" label="设备数" width="120" />
        <el-table-column prop="processCount" label="进程数" width="120" />
        <el-table-column label="占比">
          <template #default="{ row }">
            <el-progress
              :percentage="getPercentage(row.deviceCount)"
              :color="row.protocol === 'isis' ? '#67c23a' : '#409eff'"
            />
          </template>
        </el-table-column>
      </el-table>
    </el-card>

    <!-- 空状态 -->
    <el-empty v-if="!data.deviceStats" description="暂无总览数据" />
  </div>
</template>

<script setup>
import { computed } from 'vue'

const props = defineProps({
  data: {
    type: Object,
    default: () => ({})
  }
})

const getPercentage = (value) => {
  const total = props.data.deviceStats?.total || 1
  return Math.round((value / total) * 100)
}
</script>

<style lang="scss" scoped>
.domain-overview {
  .stat-card, .protocol-card {
    ::v-deep .el-card__header {
      padding: 12px 16px;
      font-weight: 500;
    }

    ::v-deep .el-statistic__content {
      font-size: 20px;
      font-weight: bold;
    }
  }
}
</style>