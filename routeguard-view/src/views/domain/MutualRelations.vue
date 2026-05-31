<template>
  <div class="mutual-relations">
    <!-- 统计概览 -->
    <el-row :gutter="16" class="stats-row">
      <el-col :span="6">
        <el-statistic title="进程节点" :value="data.nodes?.length || 0" />
      </el-col>
      <el-col :span="6">
        <el-statistic title="重分发边" :value="data.edges?.length || 0" />
      </el-col>
      <el-col :span="6">
        <el-statistic title="双向环路对" :value="data.bidirectionalPairs?.length || 0">
          <template #suffix>
            <el-tag v-if="data.bidirectionalPairs?.length > 0" type="danger" size="small">风险</el-tag>
          </template>
        </el-statistic>
      </el-col>
      <el-col :span="6">
        <el-statistic title="有防环保护" :value="protectedCount" />
      </el-col>
    </el-row>

    <!-- 双向环路对警告 -->
    <el-alert
      v-if="data.bidirectionalPairs?.length > 0"
      title="检测到双向重分发环路"
      type="error"
      show-icon
      :closable="false"
      style="margin: 16px 0"
    >
      <template #default>
        <div class="bidirectional-pairs">
          <div v-for="(pair, idx) in data.bidirectionalPairs" :key="idx" class="pair-item">
            <span>{{ pair.nodeA }}</span>
            <el-icon class="bidirectional-icon"><--></el-icon>
            <span>{{ pair.nodeB }}</span>
            <el-tag :type="pair.hasProtection ? 'success' : 'danger'" size="small" style="margin-left: 8px">
              {{ pair.hasProtection ? '有保护' : '无保护' }}
            </el-tag>
            <el-tag :type="pair.riskLevel === 'high' ? 'danger' : 'warning'" size="small">
              {{ pair.riskLevel }}
            </el-tag>
          </div>
        </div>
      </template>
    </el-alert>

    <!-- 进程节点列表 -->
    <el-card header="进程节点" class="node-card">
      <el-table :data="data.nodes || []" border stripe size="small">
        <el-table-column prop="id" label="节点ID" min-width="200" show-overflow-tooltip />
        <el-table-column prop="deviceName" label="设备名" width="150" />
        <el-table-column prop="processId" label="进程ID" width="100" />
        <el-table-column prop="protocol" label="协议" width="80">
          <template #default="{ row }">
            <el-tag :type="row.protocol === 'isis' ? 'success' : 'primary'" size="small">
              {{ row.protocol?.toUpperCase() }}
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column prop="importCount" label="引入数" width="80" />
        <el-table-column prop="exportCount" label="引出数" width="80" />
      </el-table>
    </el-card>

    <!-- 重分发边列表 -->
    <el-card header="重分发关系" class="edge-card">
      <el-table :data="data.edges || []" border stripe size="small">
        <el-table-column prop="id" label="边ID" width="100" />
        <el-table-column prop="from" label="源节点" min-width="180" show-overflow-tooltip />
        <el-table-column prop="to" label="目标节点" min-width="180" show-overflow-tooltip />
        <el-table-column prop="type" label="类型" width="80">
          <template #default="{ row }">
            <el-tag size="small">{{ row.type === 'import' ? '引入' : '引出' }}</el-tag>
          </template>
        </el-table-column>
        <el-table-column prop="direction" label="方向" width="100">
          <template #default="{ row }">
            <el-tag :type="row.direction === 'bidirectional' ? 'warning' : 'info'" size="small">
              {{ row.direction === 'bidirectional' ? '双向' : '单向' }}
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column prop="hasLoopProtection" label="防环保护" width="100">
          <template #default="{ row }">
            <el-tag :type="row.hasLoopProtection ? 'success' : 'danger'" size="small">
              {{ row.hasLoopProtection ? '有' : '无' }}
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column prop="policies" label="策略" min-width="150" show-overflow-tooltip>
          <template #default="{ row }">
            {{ row.policies?.join(', ') || '-' }}
          </template>
        </el-table-column>
      </el-table>
    </el-card>

    <!-- 空状态 -->
    <el-empty v-if="!data.nodes?.length" description="暂无进程互引数据" />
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

const protectedCount = computed(() => {
  const edges = props.data.edges || []
  return edges.filter(e => e.hasLoopProtection).length
})
</script>

<style lang="scss" scoped>
.mutual-relations {
  .stats-row {
    margin-bottom: 16px;
    ::v-deep .el-statistic__content {
      font-size: 24px;
      font-weight: bold;
    }
  }

  .bidirectional-pairs {
    .pair-item {
      display: flex;
      align-items: center;
      gap: 8px;
      margin-top: 8px;
      padding: 8px;
      background: rgba(245, 108, 108, 0.1);
      border-radius: 4px;

      &:first-child {
        margin-top: 0;
      }
    }
  }

  .node-card, .edge-card {
    margin-bottom: 16px;
  }
}
</style>