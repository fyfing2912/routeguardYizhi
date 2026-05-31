<template>
  <div class="redistribution-flow">
    <!-- 筛选控制 -->
    <div class="filter-controls">
      <el-radio-group v-model="statusFilter" @change="filterChanged">
        <el-radio-button label="all">全部</el-radio-button>
        <el-radio-button label="normal">正常</el-radio-button>
        <el-radio-button label="abnormal">异常</el-radio-button>
      </el-radio-group>
      <el-radio-group v-model="groupBy" @change="filterChanged" style="margin-left: 16px">
        <el-radio-button label="none">不分组</el-radio-button>
        <el-radio-button label="device">按设备</el-radio-button>
        <el-radio-button label="area">按区域</el-radio-button>
      </el-radio-group>
    </div>

    <!-- 统计概览 -->
    <el-row :gutter="16" class="stats-row">
      <el-col :span="6">
        <el-statistic title="总流数" :value="data.statistics?.total || 0" />
      </el-col>
      <el-col :span="6">
        <el-statistic title="正常" :value="data.statistics?.normal || 0">
          <template #suffix>
            <span class="stat-ratio">/ {{ data.statistics?.total || 0 }}</span>
          </template>
        </el-statistic>
      </el-col>
      <el-col :span="6">
        <el-statistic title="异常" :value="data.statistics?.abnormal || 0">
          <template #suffix>
            <el-tag v-if="data.statistics?.abnormal > 0" type="danger" size="small">需关注</el-tag>
          </template>
        </el-statistic>
      </el-col>
      <el-col :span="6">
        <el-statistic title="双向环路" :value="data.statistics?.bidirectional || 0">
          <template #suffix>
            <el-tag v-if="data.statistics?.bidirectional > 0" type="warning" size="small">环路</el-tag>
          </template>
        </el-statistic>
      </el-col>
    </el-row>

    <!-- 重分发流向列表 -->
    <el-card class="flow-card">
      <el-table :data="filteredFlows" border stripe size="small" max-height="450">
        <el-table-column prop="id" label="ID" width="80" />
        <el-table-column label="源" min-width="180">
          <template #default="{ row }">
            <div class="flow-endpoint">
              <span class="device-name">{{ row.from?.deviceName }}</span>
              <span class="process-info">
                {{ row.from?.protocol?.toUpperCase() }} {{ row.from?.processId }}
              </span>
            </div>
          </template>
        </el-table-column>
        <el-table-column label="目标" min-width="180">
          <template #default="{ row }">
            <div class="flow-endpoint">
              <span class="device-name">{{ row.to?.deviceName }}</span>
              <span class="process-info">
                {{ row.to?.protocol?.toUpperCase() }} {{ row.to?.processId }}
              </span>
            </div>
          </template>
        </el-table-column>
        <el-table-column prop="type" label="类型" width="80">
          <template #default="{ row }">
            <el-tag size="small">{{ getTypeLabel(row.type) }}</el-tag>
          </template>
        </el-table-column>
        <el-table-column prop="status" label="状态" width="80">
          <template #default="{ row }">
            <el-tag :type="row.status === 'normal' ? 'success' : 'danger'" size="small">
              {{ row.status === 'normal' ? '正常' : '异常' }}
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column prop="hasLoopProtection" label="防环" width="70">
          <template #default="{ row }">
            <el-tag :type="row.hasLoopProtection ? 'success' : 'danger'" size="small">
              {{ row.hasLoopProtection ? '有' : '无' }}
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column prop="policies" label="策略" min-width="120" show-overflow-tooltip>
          <template #default="{ row }">
            <span v-if="row.policies?.length">
              <span v-for="(p, idx) in row.policies" :key="idx" class="policy-tag">
                {{ p.name }}
              </span>
            </span>
            <span v-else>-</span>
          </template>
        </el-table-column>
      </el-table>
    </el-card>

    <!-- 空状态 -->
    <el-empty v-if="!filteredFlows.length" description="暂无重分发数据" />
  </div>
</template>

<script setup>
import { ref, computed } from 'vue'

const props = defineProps({
  data: {
    type: Object,
    default: () => ({})
  }
})

const statusFilter = ref('all')
const groupBy = ref('none')

const filteredFlows = computed(() => {
  const flows = props.data.flows || []
  if (statusFilter.value === 'all') return flows
  return flows.filter(f => f.status === statusFilter.value)
})

const filterChanged = () => {
  // 触发重新过滤
}

const getTypeLabel = (type) => {
  const map = { 'import': '引入', 'export': '引出', 'mutual': '双向' }
  return map[type] || type
}
</script>

<style lang="scss" scoped>
.redistribution-flow {
  .filter-controls {
    margin-bottom: 16px;
    display: flex;
    align-items: center;
  }

  .stats-row {
    margin-bottom: 16px;
    ::v-deep .el-statistic__content {
      font-size: 24px;
      font-weight: bold;
    }
    .stat-ratio {
      font-size: 14px;
      color: #909399;
      font-weight: normal;
    }
  }

  .flow-card {
    ::v-deep .el-table {
      .flow-endpoint {
        display: flex;
        flex-direction: column;

        .device-name {
          font-weight: 500;
        }

        .process-info {
          font-size: 12px;
          color: #909399;
        }
      }

      .policy-tag {
        display: inline-block;
        padding: 2px 6px;
        margin-right: 4px;
        background: #ecf5ff;
        color: #409eff;
        border-radius: 3px;
        font-size: 12px;
      }
    }
  }
}
</style>