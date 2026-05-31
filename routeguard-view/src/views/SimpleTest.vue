<template>
  <div style="padding: 20px;">
    <h1>简单测试页面</h1>
    <p>这是一个不使用Element Plus的简单测试页面</p>
    <div>当前时间: {{ currentTime }}</div>
    <div>设备数量: {{ deviceCount }}</div>
    <ul>
      <li v-for="device in devices" :key="device.id">{{ device.deviceName }}</li>
    </ul>
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue'
import { deviceApi } from '@/api'

const currentTime = ref(new Date().toLocaleString())
const deviceCount = ref(0)
const devices = ref([])

const loadDevices = async () => {
  try {
    const res = await deviceApi.list({
      page: { pageNum: 1, pageSize: 5 }
    })
    const data = res?.data || res || {}
    devices.value = Array.isArray(data.list) ? data.list : []
    deviceCount.value = devices.value.length
    console.log('设备列表加载成功:', deviceCount.value, '条')
  } catch (e) {
    console.error('加载失败', e)
  }
}

onMounted(() => {
  loadDevices()
  setInterval(() => {
    currentTime.value = new Date().toLocaleString()
  }, 1000)
})
</script>
