<template>
  <div class="history-page">
    <div class="page-container">
      <!-- 趋势图 -->
      <div class="trend-chart" ref="chartRef"></div>

      <!-- 批次列表 -->
      <el-table :data="scanList" v-loading="loading" stripe style="margin-top: 16px;">
        <el-table-column prop="tsCompact" label="批次号" width="160" />
        <el-table-column prop="generatedAt" label="扫描时间" width="180">
          <template #default="{ row }">
            {{ formatDate(row.generatedAt) }}
          </template>
        </el-table-column>
        <el-table-column prop="configCount" label="配置数" width="100" align="center" />
        <el-table-column label="问题统计" min-width="200">
          <template #default="{ row }">
            <span v-if="row.bySeverity">
              <el-tag size="small" type="danger" style="margin-right: 4px;">
                {{ row.bySeverity.critical || 0 }}
              </el-tag>
              <el-tag size="small" type="warning" style="margin-right: 4px;">
                {{ row.bySeverity.high || 0 }}
              </el-tag>
              <el-tag size="small" type="info">
                {{ (row.bySeverity.medium || 0) + (row.bySeverity.low || 0) }}
              </el-tag>
            </span>
            <span v-else>-</span>
          </template>
        </el-table-column>
        <el-table-column prop="totalFindings" label="总计" width="100" align="center">
          <template #default="{ row }">
            <el-link type="primary">{{ row.totalFindings || 0 }}</el-link>
          </template>
        </el-table-column>
        <el-table-column label="操作" width="120" fixed="right">
          <template #default="{ row }">
            <el-button type="primary" link @click="viewDetail(row)">查看</el-button>
            <el-button type="primary" link @click="compare(row)">对比</el-button>
          </template>
        </el-table-column>
      </el-table>

      <div class="pagination">
        <el-pagination
          v-model:current-page="pagination.pageNum"
          v-model:page-size="pagination.pageSize"
          :total="pagination.total"
          :page-sizes="[10, 20, 50]"
          layout="total, sizes, prev, pager, next"
          @size-change="loadHistory"
          @current-change="loadHistory"
        />
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, reactive, onMounted } from 'vue'
import { scanApi } from '@/api'
import * as echarts from 'echarts'

const chartRef = ref(null)
const loading = ref(false)
const scanList = ref([])

const pagination = reactive({
  pageNum: 1,
  pageSize: 10,
  total: 0
})

// 加载历史数据
const loadHistory = async () => {
  loading.value = true
  try {
    const res = await scanApi.list({
      page: { pageNum: pagination.pageNum, pageSize: pagination.pageSize }
    })
    if (res.code === 0) {
      scanList.value = res.data.list || []
      pagination.total = res.data.total || 0
      renderTrendChart()
    }
  } catch (e) {
    console.error('加载历史数据失败', e)
  } finally {
    loading.value = false
  }
}

// 渲染趋势图
const renderTrendChart = () => {
  if (!chartRef.value || scanList.value.length === 0) return

  const chart = echarts.init(chartRef.value)
  const data = scanList.value.slice().reverse()

  chart.setOption({
    tooltip: { trigger: 'axis' },
    legend: { data: ['Critical', 'High', 'Medium+Low'], bottom: 0 },
    grid: { left: '3%', right: '4%', containLabel: true },
    xAxis: {
      type: 'category',
      data: data.map(d => d.tsCompact)
    },
    yAxis: { type: 'value' },
    series: [
      {
        name: 'Critical',
        type: 'line',
        data: data.map(d => d.bySeverity?.critical || 0),
        itemStyle: { color: '#f56c6c' }
      },
      {
        name: 'High',
        type: 'line',
        data: data.map(d => d.bySeverity?.high || 0),
        itemStyle: { color: '#e6a23c' }
      },
      {
        name: 'Medium+Low',
        type: 'line',
        data: data.map(d => (d.bySeverity?.medium || 0) + (d.bySeverity?.low || 0)),
        itemStyle: { color: '#409eff' }
      }
    ]
  })
}

// 格式化日期
const formatDate = (dateStr) => {
  if (!dateStr) return '-'
  return new Date(dateStr).toLocaleString('zh-CN')
}

// 查看详情
const viewDetail = (row) => {
  console.log('View detail:', row)
}

// 对比
const compare = (row) => {
  console.log('Compare:', row)
}

onMounted(() => {
  loadHistory()
})
</script>

<style lang="scss" scoped>
.history-page {
  .trend-chart {
    height: 250px;
    background: #fff;
    border-radius: 4px;
  }
  .pagination {
    margin-top: 16px;
    display: flex;
    justify-content: flex-end;
  }
}
</style>