<template>
  <div class="vpn-inference">
    <!-- 推断规则说明 -->
    <el-alert
      title="VPN 承载推断说明"
      type="info"
      :closable="false"
      style="margin-bottom: 16px"
    >
      <template #default>
        <p>VPN 承载关系通过分析配置文件中的以下特征进行推断：</p>
        <ul>
          <li>三层口子口配置（sub-interfaces）</li>
          <li>VLANIF 接口配置</li>
          <li>VPN 实例（vpn-instance）配置</li>
        </ul>
        <p style="color: #909399; font-size: 12px; margin-top: 8px;">
          推断结果仅供参考，实际拓扑请以配置为准。
        </p>
      </template>
    </el-alert>

    <!-- VPN 实例列表 -->
    <el-card header="检测到的 VPN 实例" class="vpn-card">
      <el-table :data="data.vpnInstances || []" border stripe size="small">
        <el-table-column prop="vpnName" label="VPN名称" width="150">
          <template #default="{ row }">
            <el-tag type="success" size="small">{{ row.vpnName }}</el-tag>
          </template>
        </el-table-column>
        <el-table-column prop="rd" label="RD" width="180" />
        <el-table-column prop="deviceCount" label="设备数" width="100" />
        <el-table-column prop="processCount" label="进程数" width="100" />
      </el-table>
    </el-card>

    <!-- 承载关系 -->
    <el-card header="承载链路" class="bearing-card" style="margin-top: 16px">
      <el-table :data="data.bearings || []" border stripe size="small">
        <el-table-column prop="vpnName" label="VPN" width="120">
          <template #default="{ row }">
            <el-tag type="success" size="small">{{ row.vpnName }}</el-tag>
          </template>
        </el-table-column>
        <el-table-column prop="sourceDevice" label="源设备" min-width="150" />
        <el-table-column prop="sourceProcess" label="源进程" width="100" />
        <el-table-column prop="targetProcess" label="目标进程" width="100" />
        <el-table-column prop="interface" label="接口" min-width="150" />
        <el-table-column prop="subnet" label="子网" min-width="150" />
      </el-table>
    </el-card>

    <!-- 推断规则 -->
    <el-card header="推断规则" class="rules-card" style="margin-top: 16px">
      <el-table :data="data.inferenceRules || []" border stripe size="small">
        <el-table-column prop="rule" label="规则名称" width="200" />
        <el-table-column prop="description" label="规则说明" min-width="300" />
        <el-table-column prop="confidence" label="置信度" width="100">
          <template #default="{ row }">
            <el-tag :type="row.confidence === 'high' ? 'success' : 'warning'" size="small">
              {{ row.confidence === 'high' ? '高' : '中' }}
            </el-tag>
          </template>
        </el-table-column>
      </el-table>
    </el-card>

    <!-- 空状态 -->
    <el-empty
      v-if="!data.vpnInstances?.length && !data.bearings?.length"
      description="未检测到 VPN 承载关系"
    >
      <template #extra>
        <p style="color: #909399;">
          当前网络配置中可能未启用 VPN 或 VPN 实例名称不符合检测规则
        </p>
      </template>
    </el-empty>
  </div>
</template>

<script setup>
defineProps({
  data: {
    type: Object,
    default: () => ({})
  }
})
</script>

<style lang="scss" scoped>
.vpn-inference {
  .vpn-card, .bearing-card, .rules-card {
    ::v-deep .el-card__header {
      padding: 12px 16px;
      font-weight: 500;
    }
  }

  ul {
    margin: 8px 0;
    padding-left: 20px;

    li {
      margin: 4px 0;
      color: #606266;
    }
  }
}
</style>