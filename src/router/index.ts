import { RouteRecordRaw } from '@zto/zmi'

const routes: Array<RouteRecordRaw> = [
  {
    name: '首页',
    path: '/',
    redirect: '/task-management',
  },
  // 测试任务管理相关页面路由
  {
    path: '/task-management',
    name: 'TaskManagement',
    component: () => import('@/views/task-management/index.vue'),
    meta: {
      title: '测试任务管理',
    },
  },
  {
    path: '/test-collection',
    name: 'TestCollection',
    component: () => import('@/views/test-collection/index.vue'),
    meta: {
      title: '测试采集',
    },
  },
  {
    path: '/test-evaluation',
    name: 'TestEvaluation',
    component: () => import('@/views/test-evaluation/index.vue'),
    meta: {
      title: '测试评价',
    },
  },
  {
    path: '/test-summary',
    name: 'TestSummary',
    component: () => import('@/views/test-summary/index.vue'),
    meta: {
      title: '测试总结',
    },
  },
]

export default routes
