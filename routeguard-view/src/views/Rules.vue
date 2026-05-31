<template>
  <div class="rules-page">
    <!-- 规则统计卡片 -->
    <el-row :gutter="16" class="stat-cards">
      <el-col :span="6">
        <el-card shadow="hover" class="stat-card">
          <div class="stat-content">
            <div class="stat-icon link">
              <el-icon><Connection /></el-icon>
            </div>
            <div class="stat-info">
              <div class="stat-value">{{ stats.linkCount }}</div>
              <div class="stat-label">互联规则</div>
            </div>
          </div>
        </el-card>
      </el-col>
      <el-col :span="6">
        <el-card shadow="hover" class="stat-card">
          <div class="stat-content">
            <div class="stat-icon domain">
              <el-icon><Grid /></el-icon>
            </div>
            <div class="stat-info">
              <div class="stat-value">{{ stats.domainCount }}</div>
              <div class="stat-label">域内规则</div>
            </div>
          </div>
        </el-card>
      </el-col>
      <el-col :span="6">
        <el-card shadow="hover" class="stat-card">
          <div class="stat-content">
            <div class="stat-icon single">
              <el-icon><Monitor /></el-icon>
            </div>
            <div class="stat-info">
              <div class="stat-value">{{ stats.singleCount }}</div>
              <div class="stat-label">单机规则</div>
            </div>
          </div>
        </el-card>
      </el-col>
      <el-col :span="6">
        <el-card shadow="hover" class="stat-card">
          <div class="stat-content">
            <div class="stat-icon alert">
              <el-icon><Warning /></el-icon>
            </div>
            <div class="stat-info">
              <div class="stat-value">{{ stats.criticalCount }}</div>
              <div class="stat-label">严重规则</div>
            </div>
          </div>
        </el-card>
      </el-col>
    </el-row>

    <!-- 工具栏 -->
    <el-card class="filter-card">
      <el-form inline :model="queryForm">
        <el-form-item label="类别">
          <el-select v-model="queryForm.category" placeholder="全部" clearable style="width: 150px;">
            <el-option label="互联规则" value="link_rules" />
            <el-option label="域内规则" value="domain_rules" />
            <el-option label="单机规则" value="single_rules" />
          </el-select>
        </el-form-item>
        <el-form-item label="严重度">
          <el-select v-model="queryForm.severity" placeholder="全部" clearable style="width: 120px;">
            <el-option label="致命" value="critical" />
            <el-option label="严重" value="high" />
            <el-option label="一般" value="medium" />
            <el-option label="提示" value="low" />
          </el-select>
        </el-form-item>
        <el-form-item label="关键字">
          <el-input v-model="queryForm.keyword" placeholder="规则ID/标题" clearable style="width: 150px;" />
        </el-form-item>
        <el-form-item label="状态">
          <el-select v-model="queryForm.enabled" placeholder="全部" clearable style="width: 100px;">
            <el-option label="已启用" :value="true" />
            <el-option label="已停用" :value="false" />
          </el-select>
        </el-form-item>
        <el-form-item>
          <el-button type="primary" @click="loadRules">
            <el-icon><Search /></el-icon>
            查询
          </el-button>
          <el-button @click="resetQuery">重置</el-button>
        </el-form-item>
      </el-form>
    </el-card>

    <!-- 规则列表 -->
    <el-table :data="ruleList" v-loading="loading" stripe class="rules-table">
      <el-table-column prop="ruleId" label="规则ID" width="140">
        <template #default="{ row }">
          <el-link type="primary" @click="showDetail(row)" :underline="false">
            <code>{{ row.ruleId }}</code>
          </el-link>
        </template>
      </el-table-column>
      <el-table-column prop="title" label="规则标题" min-width="220" show-overflow-tooltip />
      <el-table-column prop="severity" label="严重度" width="100" align="center">
        <template #default="{ row }">
          <el-tag :type="getSeverityType(row.severity)" size="small">
            {{ getSeverityLabel(row.severity) }}
          </el-tag>
        </template>
      </el-table-column>
      <el-table-column prop="category" label="类别" width="110">
        <template #default="{ row }">
          <el-tag :type="getCategoryTagType(row.category)" size="small">
            {{ getCategoryName(row.category) }}
          </el-tag>
        </template>
      </el-table-column>
      <el-table-column prop="appliesTo" label="适用范围" width="130">
        <template #default="{ row }">
          <div class="applies-tags">
            <el-tag v-for="item in parseAppliesTo(row.appliesTo)" :key="item" size="small" type="info">
              {{ item.toUpperCase() }}
            </el-tag>
          </div>
        </template>
      </el-table-column>
      <el-table-column prop="description" label="描述" min-width="200" show-overflow-tooltip />
      <el-table-column label="状态" width="90" align="center">
        <template #default="{ row }">
          <el-switch
            v-model="row.enabled"
            @change="toggleRule(row)"
            :loading="row._loading"
            :disabled="row._loading"
          />
        </template>
      </el-table-column>
      <el-table-column label="操作" width="120" fixed="right">
        <template #default="{ row }">
          <el-button type="primary" link @click="showDetail(row)">详情</el-button>
          <el-button type="primary" link @click="showExamples(row)">示例</el-button>
        </template>
      </el-table-column>
    </el-table>

    <div class="pagination">
      <el-pagination
        v-model:current-page="pagination.pageNum"
        v-model:page-size="pagination.pageSize"
        :total="pagination.total"
        :page-sizes="[10, 20, 50, 100]"
        layout="total, sizes, prev, pager, next"
        @size-change="loadRules"
        @current-change="loadRules"
      />
    </div>

    <!-- 规则详情弹窗 -->
    <el-dialog
      v-model="detailDialogVisible"
      :title="'规则详情: ' + (currentRule?.ruleId || '')"
      width="700px"
      :destroy-on-close="true"
    >
      <div v-if="currentRule" class="rule-detail">
        <el-descriptions :column="2" border size="small">
          <el-descriptions-item label="规则ID" :span="2">
            <code style="font-size: 14px; font-weight: 600;">{{ currentRule.ruleId }}</code>
          </el-descriptions-item>
          <el-descriptions-item label="规则标题" :span="2">
            {{ currentRule.title }}
          </el-descriptions-item>
          <el-descriptions-item label="严重度">
            <el-tag :type="getSeverityType(currentRule.severity)" size="small">
              {{ getSeverityLabel(currentRule.severity) }}
            </el-tag>
          </el-descriptions-item>
          <el-descriptions-item label="类别">
            <el-tag :type="getCategoryTagType(currentRule.category)" size="small">
              {{ getCategoryName(currentRule.category) }}
            </el-tag>
          </el-descriptions-item>
          <el-descriptions-item label="适用范围" :span="2">
            <div class="applies-tags">
              <el-tag v-for="item in parseAppliesTo(currentRule.appliesTo)" :key="item" size="small" type="info">
                {{ item.toUpperCase() }}
              </el-tag>
            </div>
          </el-descriptions-item>
          <el-descriptions-item label="当前状态">
            <el-tag :type="currentRule.enabled ? 'success' : 'danger'" size="small">
              {{ currentRule.enabled ? '已启用' : '已停用' }}
            </el-tag>
          </el-descriptions-item>
          <el-descriptions-item label="规则数量">
            {{ currentRule.ruleCount || 0 }}
          </el-descriptions-item>
          <el-descriptions-item label="描述" :span="2">
            {{ currentRule.description }}
          </el-descriptions-item>
        </el-descriptions>

        <el-divider>规则内容</el-divider>

        <div class="rule-content">
          <pre><code>{{ formatContent(currentRule.content) }}</code></pre>
        </div>

        <div class="detail-actions">
          <el-button type="primary" @click="showExamples(currentRule)">
            <el-icon><Document /></el-icon>
            查看配置示例
          </el-button>
          <el-button @click="detailDialogVisible = false">关闭</el-button>
        </div>
      </div>
    </el-dialog>

    <!-- 规则示例弹窗 -->
    <el-dialog
      v-model="examplesDialogVisible"
      :title="'配置示例: ' + (currentRule?.ruleId || '')"
      width="900px"
      :destroy-on-close="true"
    >
      <div v-if="currentRule" class="rule-examples">
        <el-alert
          :title="currentRule.title"
          type="info"
          :description="currentRule.description"
          show-icon
          :closable="false"
          style="margin-bottom: 16px;"
        />

        <el-tabs v-model="examplesTab">
          <el-tab-pane label="正确示例" name="correct">
            <div class="example-content">
              <div class="example-section">
                <div class="example-title">正确配置</div>
                <pre class="config-block correct"><code>{{ examples.correct || '# 无正确示例' }}</code></pre>
              </div>
              <div class="example-explain">
                <el-icon color="#67c23a"><SuccessFilled /></el-icon>
                <span>此配置符合规则要求，校验通过</span>
              </div>
            </div>
          </el-tab-pane>

          <el-tab-pane label="错误示例" name="incorrect">
            <div class="example-content">
              <div class="example-section">
                <div class="example-title">错误配置</div>
                <pre class="config-block incorrect"><code>{{ examples.incorrect || '# 无错误示例' }}</code></pre>
              </div>
              <div class="example-explain">
                <el-icon color="#f56c6c"><CircleCloseFilled /></el-icon>
                <span>{{ examples.incorrectReason || '此配置违反规则要求' }}</span>
              </div>
            </div>
          </el-tab-pane>

          <el-tab-pane label="修复建议" name="fix">
            <div class="example-content">
              <div class="fix-steps">
                <el-steps direction="vertical" :space="60" :active="fixSteps.length">
                  <el-step
                    v-for="(step, idx) in fixSteps"
                    :key="idx"
                    :title="step.title"
                    :description="step.description"
                  />
                </el-steps>
              </div>
              <div v-if="examples.fixConfig" class="example-section">
                <div class="example-title">修复后配置</div>
                <pre class="config-block correct"><code>{{ examples.fixConfig }}</code></pre>
              </div>
            </div>
          </el-tab-pane>
        </el-tabs>

        <div class="examples-footer">
          <el-button @click="examplesDialogVisible = false">关闭</el-button>
        </div>
      </div>
    </el-dialog>
  </div>
</template>

<script setup>
import { ref, reactive, computed, onMounted } from 'vue'
import { ElMessage } from 'element-plus'
import {
  Search, Connection, Grid, Monitor, Warning,
  Document, SuccessFilled, CircleCloseFilled
} from '@element-plus/icons-vue'
import { ruleApi } from '@/api'

const loading = ref(false)
const ruleList = ref([])
const detailDialogVisible = ref(false)
const examplesDialogVisible = ref(false)
const currentRule = ref(null)
const examplesTab = ref('correct')
const examples = ref({})
const fixSteps = ref([])

const queryForm = reactive({
  category: '',
  severity: '',
  keyword: '',
  enabled: null
})

const pagination = reactive({
  pageNum: 1,
  pageSize: 20,
  total: 0
})

// 统计
const stats = computed(() => {
  const all = ruleList.value
  const counts = {
    linkCount: all.filter(r => r.category === 'link_rules').length,
    domainCount: all.filter(r => r.category === 'domain_rules').length,
    singleCount: all.filter(r => r.category === 'single_rules').length,
    criticalCount: all.filter(r => r.severity === 'critical' || r.severity === 'high').length
  }
  // 从所有规则中统计（未加载完整时用当前页）
  return counts
})

// 加载规则列表
const loadRules = async () => {
  loading.value = true
  try {
    const res = await ruleApi.list({
      ...queryForm,
      keyword: queryForm.keyword || undefined,
      page: { pageNum: pagination.pageNum, pageSize: pagination.pageSize }
    })

    if (res.code === 0 || res.data) {
      const data = res.data || {}
      const items = Array.isArray(data.items) ? data.items : []
      ruleList.value = items.map(r => ({
        ...r,
        _loading: false,
        enabled: r.enabled !== false // 默认启用
      }))
      pagination.total = data.total || items.length
    }
  } catch (e) {
    console.error('加载规则列表失败', e)
    // 使用mock数据
    loadMockData()
  } finally {
    loading.value = false
  }
}

// Mock数据
const loadMockData = () => {
  ruleList.value = [
    {
      ruleId: 'LR-KIND',
      title: '两端口 IGP 协议类型一致性检查',
      severity: 'critical',
      category: 'link_rules',
      appliesTo: '["isis", "ospf"]',
      description: '检查互联链路两端设备的 IGP 协议类型是否一致',
      enabled: true,
      content: 'check link两端protocol类型是否一致'
    },
    {
      ruleId: 'LR-PID',
      title: '两端口进程号一致性检查',
      severity: 'critical',
      category: 'link_rules',
      appliesTo: '["isis", "ospf"]',
      description: '检查互联链路两端 IGP 进程号是否一致',
      enabled: true,
      content: '检查link两端process id是否一致'
    },
    {
      ruleId: 'LR-COST',
      title: '互联接口 cost 值一致性检查',
      severity: 'medium',
      category: 'link_rules',
      appliesTo: '["isis", "ospf"]',
      description: '检查互联链路两端接口 cost 值是否一致',
      enabled: true,
      content: '检查link两端interface cost是否一致'
    },
    {
      ruleId: 'LR-BFD',
      title: 'BFD 启用状态一致性检查',
      severity: 'high',
      category: 'link_rules',
      appliesTo: '["isis", "ospf"]',
      description: '检查互联链路两端 BFD 启用状态是否一致',
      enabled: true,
      content: '检查link两端BFD enable状态是否一致'
    },
    {
      ruleId: 'LR-MTU',
      title: '接口 MTU 值一致性检查',
      severity: 'medium',
      category: 'link_rules',
      appliesTo: '["isis", "ospf"]',
      description: '检查互联链路两端接口 MTU 值是否一致',
      enabled: false,
      content: '检查link两端interface MTU是否一致'
    },
    {
      ruleId: 'DM-LEVEL',
      title: 'ISIS Level 配置一致性检查',
      severity: 'high',
      category: 'domain_rules',
      appliesTo: '["isis"]',
      description: '检查同一区域内 ISIS 设备的 Level 配置是否一致',
      enabled: true,
      content: '检查同一domain内ISIS level是否一致'
    },
    {
      ruleId: 'DM-COST-STYLE',
      title: 'Cost-Style 配置一致性检查',
      severity: 'medium',
      category: 'domain_rules',
      appliesTo: '["isis", "ospf"]',
      description: '检查同一 IGP 域内 cost-style 配置是否一致',
      enabled: true,
      content: '检查domain内cost-style配置是否一致'
    },
    {
      ruleId: 'DM-AUTH',
      title: 'IGP 认证配置检查',
      severity: 'high',
      category: 'domain_rules',
      appliesTo: '["isis", "ospf"]',
      description: '检查 IGP 进程是否配置了认证',
      enabled: true,
      content: '检查IGP进程是否配置认证'
    },
    {
      ruleId: 'R1',
      title: 'Tag 标记完整性检查',
      severity: 'critical',
      category: 'single_rules',
      appliesTo: '["isis", "ospf"]',
      description: '检查重分发时是否正确打 Tag 标记',
      enabled: true,
      content: '检查import时是否打tag'
    },
    {
      ruleId: 'R2',
      title: '反向防环检查',
      severity: 'critical',
      category: 'single_rules',
      appliesTo: '["isis", "ospf"]',
      description: '检查是否存在双向重分发导致的路由环路风险',
      enabled: true,
      content: '检查双向import是否存在环路风险'
    }
  ]
  pagination.total = ruleList.value.length
}

// 重置查询
const resetQuery = () => {
  queryForm.category = ''
  queryForm.severity = ''
  queryForm.keyword = ''
  queryForm.enabled = null
  pagination.pageNum = 1
  loadRules()
}

// 切换规则状态
const toggleRule = async (rule) => {
  rule._loading = true
  try {
    await ruleApi.config(rule.ruleId, rule.enabled)
    ElMessage.success(`规则 ${rule.ruleId} 已${rule.enabled ? '启用' : '停用'}`)
  } catch (e) {
    // 回滚
    rule.enabled = !rule.enabled
    ElMessage.error('操作失败，请重试')
  } finally {
    rule._loading = false
  }
}

// 显示规则详情
const showDetail = (rule) => {
  currentRule.value = rule
  detailDialogVisible.value = true
}

// 显示配置示例
const showExamples = async (rule) => {
  currentRule.value = rule
  examplesDialogVisible.value = true
  examplesTab.value = 'correct'

  try {
    const res = await ruleApi.getExamples(rule.ruleId)
    if (res.code === 0 && res.data) {
      examples.value = res.data
    } else {
      // 使用mock示例
      loadMockExamples(rule)
    }
  } catch (e) {
    console.error('加载规则示例失败', e)
    loadMockExamples(rule)
  }
}

// Mock示例
const loadMockExamples = (rule) => {
  if (rule.category === 'link_rules') {
    examples.value = {
      correct: `# 正确的接口配置
interface GigabitEthernet0/0/1
 description To-Core-01
 ip address 10.1.1.1 255.255.255.252
 isis enable 100
 isis cost 10
 isis bfd enable`,
      incorrect: `# 错误的接口配置 - 两端cost不一致
interface GigabitEthernet0/0/1
 description To-Core-01
 ip address 10.1.1.1 255.255.255.252
 isis enable 100
 isis cost 10   # 本端设置为10

# 对端配置:
# isis cost 20  # 对端设置为20，不一致！`,
      incorrectReason: '两端接口 cost 值不一致，可能导致路由选路异常',
      fixConfig: `# 修复后配置
# 确保两端 cost 值一致
# 本端:
interface GigabitEthernet0/0/1
 isis cost 10

# 对端:
interface GigabitEthernet0/0/1
 isis cost 10`
    }
    fixSteps.value = [
      { title: '检查对端设备配置', description: '登录对端设备查看接口 cost 配置' },
      { title: '统一 cost 值', description: '将两端口 cost 值设置为相同' },
      { title: '验证配置', description: '执行 isis cost 验证配置一致性' }
    ]
  } else if (rule.ruleId === 'R1') {
    examples.value = {
      correct: `# 正确配置 - import时打tag
isis 100
 import-route direct route-policy EXPORT-TO-OSPF

route-policy EXPORT-TO-OSPF permit node 10
 apply tag 100`,
      incorrect: `# 错误配置 - 未打tag
isis 100
 import-route direct
 # 未配置route-policy，未打tag！`,
      incorrectReason: '重分发时未打 Tag 标记，无法识别路由来源',
      fixConfig: `# 修复后配置
isis 100
 import-route direct route-policy EXPORT-TO-OSPF

route-policy EXPORT-TO-OSPF permit node 10
 apply tag 100`
    }
    fixSteps.value = [
      { title: '创建路由策略', description: '创建 route-policy 用于打 tag' },
      { title: '配置 tag 值', description: '使用 apply tag 命令设置唯一标识' },
      { title: '关联策略', description: '在 import-route 中引用该策略' }
    ]
  } else {
    examples.value = {
      correct: `# 正确配置
isis 100
 is-level level-2
 cost-style wide
 network-entity-name 49.0001.0010.0001.0001.00`,
      incorrect: `# 错误配置 - level不一致
# 设备A配置:
isis 100
 is-level level-2

# 设备B配置:
isis 100
 is-level level-1
 # 同一区域内level不一致！`,
      incorrectReason: '同一区域内 ISIS Level 配置不一致，可能导致邻居关系异常',
      fixConfig: `# 修复后配置 - 统一为Level-2
isis 100
 is-level level-2`
    }
    fixSteps.value = [
      { title: '确认网络设计', description: '确定网络使用的 ISIS Level' },
      { title: '统一配置', description: '将所有设备配置为相同的 Level' },
      { title: '验证邻居', description: '检查邻居关系是否正常建立' }
    ]
  }
}

// 解析适用范围
const parseAppliesTo = (appliesTo) => {
  if (!appliesTo) return []
  try {
    const arr = typeof appliesTo === 'string' ? JSON.parse(appliesTo) : appliesTo
    return arr
  } catch {
    return []
  }
}

// 格式化内容
const formatContent = (content) => {
  if (!content) return '无'
  return content
}

// 严重度类型
const getSeverityType = (severity) => {
  const map = { critical: 'danger', high: 'warning', medium: 'info', low: '' }
  return map[severity] || ''
}

// 严重度标签
const getSeverityLabel = (severity) => {
  const map = { critical: '致命', high: '严重', medium: '一般', low: '提示' }
  return map[severity] || severity
}

// 类别名称
const getCategoryName = (category) => {
  const map = {
    link_rules: '互联规则',
    domain_rules: '域内规则',
    single_rules: '单机规则'
  }
  return map[category] || category
}

// 类别标签类型
const getCategoryTagType = (category) => {
  const map = { link_rules: 'primary', domain_rules: 'success', single_rules: 'warning' }
  return map[category] || ''
}

onMounted(() => {
  loadRules()
})
</script>

<style lang="scss" scoped>
.rules-page {
  .stat-cards {
    margin-bottom: 16px;

    .stat-card {
      .stat-content {
        display: flex;
        align-items: center;
        gap: 16px;

        .stat-icon {
          width: 48px;
          height: 48px;
          border-radius: 8px;
          display: flex;
          align-items: center;
          justify-content: center;
          font-size: 24px;
          color: #fff;

          &.link { background: linear-gradient(135deg, #667eea 0%, #764ba2 100%); }
          &.domain { background: linear-gradient(135deg, #11998e 0%, #38ef7d 100%); }
          &.single { background: linear-gradient(135deg, #f093fb 0%, #f5576c 100%); }
          &.alert { background: linear-gradient(135deg, #fa709a 0%, #fee140 100%); }
        }

        .stat-info {
          .stat-value {
            font-size: 28px;
            font-weight: 700;
            color: #303133;
            line-height: 1.2;
          }

          .stat-label {
            font-size: 13px;
            color: #909399;
          }
        }
      }
    }
  }

  .filter-card {
    margin-bottom: 16px;

    ::v-deep .el-card__body {
      padding: 16px;
    }
  }

  .rules-table {
    .applies-tags {
      display: flex;
      gap: 4px;
      flex-wrap: wrap;
    }

    code {
      font-family: ui-monospace, Consolas, monospace;
    }
  }

  .pagination {
    margin-top: 16px;
    display: flex;
    justify-content: flex-end;
  }

  // 规则详情
  .rule-detail {
    .applies-tags {
      display: flex;
      gap: 4px;
      flex-wrap: wrap;
    }

    .rule-content {
      background: #f5f7fa;
      border-radius: 6px;
      padding: 16px;
      max-height: 300px;
      overflow-y: auto;

      pre {
        margin: 0;
        font-family: ui-monospace, Consolas, monospace;
        font-size: 13px;
        line-height: 1.6;
        white-space: pre-wrap;
      }
    }

    .detail-actions {
      margin-top: 20px;
      display: flex;
      justify-content: flex-end;
      gap: 8px;
    }
  }

  // 规则示例
  .rule-examples {
    .example-content {
      .example-section {
        margin-bottom: 16px;

        .example-title {
          font-size: 13px;
          font-weight: 600;
          color: #606266;
          margin-bottom: 8px;
        }

        .config-block {
          background: #1e1e1e;
          color: #d4d4d4;
          border-radius: 6px;
          padding: 16px;
          overflow-x: auto;
          font-family: ui-monospace, Consolas, monospace;
          font-size: 13px;
          line-height: 1.6;
          margin: 0;

          &.correct { border-left: 4px solid #67c23a; }
          &.incorrect { border-left: 4px solid #f56c6c; }
        }
      }

      .example-explain {
        display: flex;
        align-items: center;
        gap: 8px;
        padding: 12px;
        background: #f5f7fa;
        border-radius: 6px;
        font-size: 13px;
        color: #606266;
      }

      .fix-steps {
        margin-bottom: 20px;
      }
    }

    .examples-footer {
      margin-top: 20px;
      display: flex;
      justify-content: flex-end;
    }
  }
}
</style>