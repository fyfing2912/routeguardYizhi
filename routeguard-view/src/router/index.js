import { createRouter, createWebHashHistory } from 'vue-router'

const routes = [
  {
    path: '/',
    component: () => import('@/components/Layout.vue'),
    children: [
      {
        path: '',
        redirect: '/dashboard'
      },
      {
        path: '/dashboard',
        name: 'Dashboard',
        component: () => import('@/views/Dashboard.vue'),
        meta: { title: '稽核看板' }
      },
      {
        path: '/devices',
        name: 'Devices',
        component: () => import('@/views/Devices.vue'),
        meta: { title: '单机稽核' }
      },
      {
        path: '/devices/:id',
        name: 'DeviceDetail',
        component: () => import('@/views/DeviceDetail.vue'),
        meta: { title: '设备详情' }
      },
      {
        path: '/links',
        name: 'Links',
        component: () => import('@/views/Links.vue'),
        meta: { title: '互联稽核' }
      },
      {
        path: '/domain',
        name: 'Domain',
        component: () => import('@/views/Domain.vue'),
        meta: { title: '域内稽核' }
      },
      {
        path: '/topology',
        name: 'Topology',
        component: () => import('@/views/Topology.vue'),
        meta: { title: '路由拓扑' }
      },
      {
        path: '/rules',
        name: 'Rules',
        component: () => import('@/views/Rules.vue'),
        meta: { title: '稽核规则' }
      }
    ]
  }
]

const router = createRouter({
  history: createWebHashHistory(),
  routes
})

export default router
