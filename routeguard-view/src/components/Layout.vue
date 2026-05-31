<template>
  <el-container class="layout-container">
    <el-aside width="200px" class="sidebar">
      <div class="logo">
        <h3>RouteGuard</h3>
        <span>企业版</span>
      </div>
      <el-menu
        :default-active="activeMenu"
        router
        class="sidebar-menu"
      >
        <el-menu-item index="/dashboard">
          <el-icon><DataAnalysis /></el-icon>
          <span>稽核看板</span>
        </el-menu-item>
        <el-menu-item index="/devices">
          <el-icon><Monitor /></el-icon>
          <span>单机稽核</span>
        </el-menu-item>
        <el-menu-item index="/links">
          <el-icon><Connection /></el-icon>
          <span>互联稽核</span>
        </el-menu-item>
        <el-menu-item index="/domain">
          <el-icon><Share /></el-icon>
          <span>域内稽核</span>
        </el-menu-item>
        <el-menu-item index="/topology">
          <el-icon><Grid /></el-icon>
          <span>路由拓扑</span>
        </el-menu-item>
        <el-menu-item index="/rules">
          <el-icon><Setting /></el-icon>
          <span>稽核规则</span>
        </el-menu-item>
      </el-menu>
    </el-aside>
    <el-container>
      <el-header class="header">
        <div class="header-title">{{ currentTitle }}</div>
        <div class="header-actions">
          <el-button type="primary" @click="handleScan">
            <el-icon><VideoPlay /></el-icon>
            开始分析
          </el-button>
        </div>
      </el-header>
      <el-main class="main-content">
        <router-view />
      </el-main>
    </el-container>
  </el-container>
</template>

<script setup>
import { computed } from 'vue'
import { useRoute } from 'vue-router'
import { ElMessage, ElMessageBox } from 'element-plus'
import { Share } from '@element-plus/icons-vue'

const route = useRoute()

const activeMenu = computed(() => route.path)
const currentTitle = computed(() => route.meta.title || 'RouteGuard')

const handleScan = async () => {
  try {
    await ElMessageBox.confirm('是否开始配置分析？', '提示', {
      confirmButtonText: '确定',
      cancelButtonText: '取消',
      type: 'info'
    })
    ElMessage.info('开始扫描分析...')
  } catch {
    // 用户取消
  }
}
</script>

<style lang="scss" scoped>
.layout-container {
  height: 100vh;
}

.sidebar {
  background: #001529;
  .logo {
    height: 60px;
    display: flex;
    flex-direction: column;
    align-items: center;
    justify-content: center;
    color: #fff;
    h3 {
      margin: 0;
      font-size: 18px;
    }
    span {
      font-size: 12px;
      color: rgba(255,255,255,0.65);
    }
  }
  .sidebar-menu {
    border-right: none;
    background: transparent;
    ::v-deep .el-menu-item {
      color: rgba(255,255,255,0.65);
      &.is-active {
        color: #409eff;
        background: rgba(64,158,255,0.1);
      }
      &:hover {
        background: rgba(255,255,255,0.08);
      }
    }
  }
}

.header {
  background: #fff;
  border-bottom: 1px solid #e8e8e8;
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 0 24px;
  .header-title {
    font-size: 16px;
    font-weight: 500;
  }
}

.main-content {
  background: #f0f2f5;
  padding: 16px;
}
</style>
