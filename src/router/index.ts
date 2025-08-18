import { RouteRecordRaw } from '@zto/zmi'

const routes: Array<RouteRecordRaw> = [
  {
    name: '首页',
    path: '/',
    redirect: '/welcome',
  },
  {
    path: '/welcome',
    name: 'Welcome',
    component: () => import('@/views/welcome/index.vue'),
  },
]

export default routes
