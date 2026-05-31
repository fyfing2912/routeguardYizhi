<template>
  <div class="process-comparison">
    <!-- 视图切换 -->
    <div class="view-controls">
      <el-radio-group v-model="viewType" @change="changeView">
        <el-radio-button label="horizontal">参数横展</el-radio-button>
        <el-radio-button label="vertical">进程纵列</el-radio-button>
        <el-radio-button label="histogram">取值分布</el-radio-button>
      </el-radio-group>
    </div>

    <!-- 参数不一致警告 -->
    <el-alert
      v-if="data.inconsistencies?.length > 0"
      :title="`检测到 ${data.inconsistencies.length} 项参数不一致`"
      type="warning"
      show-icon
      :closable="false"
      style="margin-bottom: 16px"
    >
      <template #default>
        <div v-for="item in data.inconsistencies" :key="item.parameter" class="inconsistency-item">
          <strong>{{ item.parameter }}</strong>:
          <span v-for="(proc, idx) in item.affectedProcesses" :key="idx">
            {{ proc.processId }} = {{ proc.value }}{{ idx < item.affectedProcesses.length - 1 ? ', ' : '' }}
          </span>
          <el-tag :type="item.severity === 'critical' ? 'danger' : 'warning'" size="small" style="margin-left: 8px">
            {{ item.ruleId }}
          </el-tag>
        </div>
      </template>
    </el-alert>

    <!-- 水平视图：参数横展 -->
    <div v-if="viewType === 'horizontal'" class="horizontal-view">
      <el-table :data="tableData" border stripe size="small" max-height="500">
        <el-table-column prop="processId" label="进程ID" width="120" fixed />
        <el-table-column prop="deviceName" label="设备名" min-width="150" />
        <el-table-column prop="protocol" label="协议" width="80">
          <template #default="{ row }">
            <el-tag :type="row.protocol === 'isis' ? 'success' : 'primary'" size="small">
              {{ row.protocol?.toUpperCase() }}
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column prop="level" label="Level" width="100">
          <template #default="{ row }">
            <span :class="{ 'inconsistent-value': isInconsistent('level', row.level) }">
              {{ row.level || '-' }}
            </span>
          </template>
        </el-table-column>
        <el-table-column prop="cost_style" label="Cost Style" width="120">
          <template #default="{ row }">
            <span :class="{ 'inconsistent-value': isInconsistent('cost_style', row.cost_style) }">
              {{ row.cost_style || '-' }}
            </span>
          </template>
        </el-table-column>
        <el-table-column prop="authentication" label="认证方式" width="100">
          <template #default="{ row }">
            <span :class="{ 'inconsistent-value': isInconsistent('authentication', row.authentication) }">
              {{ row.authentication || '-' }}
            </span>
          </template>
        </el-table-column>
      </el-table>
    </div>

    <!-- 垂直视图：进程纵列 -->
    <div v-else-if="viewType === 'vertical'" class="vertical-view">
      <el-table :data="verticalTableData" border stripe size="small" max-height="500">
        <el-table-column prop="parameter" label="参数" width="150" />
        <el-table-column
          v-for="proc in processList"
          :key="proc.processId"
          :label="`${proc.deviceName} (${proc.processId})`"
          min-width="120"
        >
          <template #default="{ row }">
            <span :class="{ 'inconsistent-value': isValueInconsistent(row.parameter, proc.processId, row[proc.processId]) }">
              {{ row[proc.processId] || '-' }}
            </span>
          </template>
        </el-table-column>
      </el-table>
    </div>

    <!-- 直方图视图 -->
    <div v-else class="histogram-view">
      <div v-for="param in paramList" :key="param.key" class="param-histogram">
        <h4>{{ param.label }}</h4>
        <div class="histogram-bars">
          <div v-for="(count, value) in getHistogramData(param.key)" :key="value" class="histogram-bar">
            <div class="bar-label">{{ value || '(未设置)' }}</div>
            <div class="bar-value" :style="{ height: `${Math.max(count * 20, 10)}px` }">
              {{ count }}
            </div>
          </div>
        </div>
      </div>
    </div>

    <!-- 空状态 -->
    <el-empty v-if="!data.processes?.length" description="暂无进程数据" />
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

const viewType = ref('horizontal')

const changeView = () => {
  // 视图切换逻辑
}

const processList = computed(() => props.data.processes || [])
const valueList = computed(() => props.data.values || [])

const tableData = computed(() => {
  return processList.value.map(proc => {
    const values = valueList.value.find(v => v.processId === proc.processId) || {}
    return {
      ...proc,
      level: values.level,
      cost_style: values.cost_style,
      authentication: values.authentication
    }
  })
})

const paramList = computed(() => props.data.parameters || [])

const verticalTableData = computed(() => {
  if (!processList.value.length) return []

  const params = ['level', 'cost_style', 'authentication']
  return params.map(param => {
    const row = { parameter: param }
    processList.value.forEach(proc => {
      const values = valueList.value.find(v => v.processId === proc.processId) || {}
      row[proc.processId] = values[param] || ''
    })
    return row
  })
})

const inconsistencies = computed(() => props.data.inconsistencies || [])

const isInconsistent = (param, value) => {
  return inconsistencies.value.some(i =>
    i.parameter === param &&
    i.affectedProcesses.some(p => p.value === value && value)
  )
}

const isValueInconsistent = (param, processId, value) => {
  return isInconsistent(param, value)
}

const getHistogramData = (paramKey) => {
  const result = {}
  valueList.value.forEach(v => {
    const val = v[paramKey] || '(未设置)'
    result[val] = (result[val] || 0) + 1
  })
  return result
}
</script>

<style lang="scss" scoped>
.process-comparison {
  .view-controls {
    margin-bottom: 16px;
  }

  .inconsistency-item {
    margin-top: 4px;
  }

  .inconsistent-value {
    color: #f56c6c;
    font-weight: bold;
  }

  .horizontal-view, .vertical-view {
    ::v-deep .el-table {
      .el-table__header th {
        background: #f5f7fa;
      }
    }
  }

  .histogram-view {
    display: flex;
    gap: 32px;
    flex-wrap: wrap;

    .param-histogram {
      min-width: 200px;
      padding: 16px;
      border: 1px solid #ebeef5;
      border-radius: 4px;

      h4 {
        margin: 0 0 16px 0;
        font-size: 14px;
        color: #303133;
      }
    }

    .histogram-bars {
      display: flex;
      gap: 8px;
      align-items: flex-end;
      height: 150px;
    }

    .histogram-bar {
      display: flex;
      flex-direction: column;
      align-items: center;
      min-width: 40px;

      .bar-label {
        font-size: 12px;
        color: #606266;
        margin-bottom: 4px;
        word-break: break-all;
        text-align: center;
      }

      .bar-value {
        width: 100%;
        background: #409eff;
        color: #fff;
        display: flex;
        align-items: center;
        justify-content: center;
        font-size: 12px;
        border-radius: 2px 2px 0 0;
        transition: height 0.3s;
      }
    }
  }
}
</style>