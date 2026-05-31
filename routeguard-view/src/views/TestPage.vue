<template>
  <div class="test-page">
    <h1>测试页面</h1>
    <p>这是一个测试页面，用于验证Vue组件是否能正常渲染</p>
    <div>设备数量: {{ deviceList.length }}</div>
    <el-table :data="deviceList" border>
      <el-table-column prop="deviceName" label="设备名称" />
      <el-table-column prop="deviceKey" label="设备标识" />
    </el-table>
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue'
import { deviceApi } from '@/api'

const deviceList = ref([])

const loadDevices = async () => {
  try {
    const res = await deviceApi.list({
      page: { pageNum: 1, pageSize: 10 }
    })
    console.log('API响应:', res)
    const data = res?.data || res || {}
    deviceList.value = Array.isArray(data.list) ? data.list : []
    console.log('设备列表:', deviceList.value.length, '条')
  } catch (e) {
    console.error('加载失败', e)
  }
}

onMounted(() => {
  loadDevices()
})
</script>

<style scoped>
.test-page {
  padding: 20px;
}
</style>
