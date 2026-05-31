<template>
  <div class="ospf-architecture">
    <el-row :gutter="16">
      <!-- Area 列表 -->
      <el-col :span="12">
        <el-card header="OSPF Area" class="area-card">
          <el-table :data="data.areas || []" border stripe size="small">
            <el-table-column prop="areaId" label="Area ID" width="150">
              <template #default="{ row }">
                <el-tag :type="row.type === 'backbone' ? 'primary' : 'success'" size="small">
                  {{ row.areaId }}
                </el-tag>
              </template>
            </el-table-column>
            <el-table-column prop="type" label="类型" width="100">
              <template #default="{ row }">
                {{ row.type === 'backbone' ? '骨干区域' : '标准区域' }}
              </template>
            </el-table-column>
            <el-table-column prop="deviceCount" label="设备数" width="80" />
            <el-table-column prop="interfaceCount" label="接口数" width="80" />
          </el-table>
        </el-card>
      </el-col>

      <!-- 设备角色 -->
      <el-col :span="12">
        <el-card header="ABR/ASBR 设备" class="device-card">
          <el-table :data="data.devices || []" border stripe size="small">
            <el-table-column prop="deviceName" label="设备名" min-width="150" />
            <el-table-column prop="type" label="角色" width="100">
              <template #default="{ row }">
                <el-tag :type="row.type === 'ABR' ? 'primary' : 'warning'" size="small">
                  {{ row.type }}
                </el-tag>
              </template>
            </el-table-column>
            <el-table-column prop="areas" label="所属Area" min-width="150">
              <template #default="{ row }">
                <el-tag
                  v-for="(area, idx) in row.areas"
                  :key="idx"
                  size="small"
                  style="margin-right: 4px"
                >
                  {{ area }}
                </el-tag>
              </template>
            </el-table-column>
            <el-table-column prop="interfaceCount" label="接口数" width="80" />
          </el-table>
        </el-card>
      </el-col>
    </el-row>

    <!-- 连接关系 -->
    <el-card header="区域间连接" class="connection-card" style="margin-top: 16px">
      <el-table :data="data.connections || []" border stripe size="small">
        <el-table-column label="设备A" min-width="150">
          <template #default="{ row }">
            {{ row.from?.deviceId }}
            <el-tag size="small">{{ row.from?.area }}</el-tag>
          </template>
        </el-table-column>
        <el-table-column prop="interface" label="接口" width="150" />
        <el-table-column prop="cost" label="Cost" width="80" />
        <el-table-column label="设备B" min-width="150">
          <template #default="{ row }">
            {{ row.to?.deviceId }}
            <el-tag size="small">{{ row.to?.area }}</el-tag>
          </template>
        </el-table-column>
      </el-table>
    </el-card>

    <!-- 空状态 -->
    <el-empty v-if="!data.areas?.length" description="暂无OSPF架构数据" />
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
.ospf-architecture {
  .area-card, .device-card, .connection-card {
    ::v-deep .el-card__header {
      padding: 12px 16px;
      font-weight: 500;
    }
  }
}
</style>