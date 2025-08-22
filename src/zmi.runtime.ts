import { defineRuntimeHooks } from '@zto/zmi'
import Mzui, { Toast } from '@zto/mzui'
import { createWebHistory } from 'vue-router'
import { globalRouteGuard } from './router/guard'

export default defineRuntimeHooks({
  onAppBeforeCreate({ Vue }) {
    Vue.use(Mzui)
  },
  // 修改路由模式为history模式并添加全局守卫
  patchRoutes(routeConfig) {
    routeConfig.history = createWebHistory()

    // 为每个路由添加前置守卫
    routeConfig.routes?.forEach((route: any) => {
      const originalBeforeEnter = route.beforeEnter
      route.beforeEnter = async (to: any, from: any, next: any) => {
        try {
          const canProceed = await globalRouteGuard(to)
          if (canProceed) {
            if (originalBeforeEnter) {
              originalBeforeEnter(to, from, next)
            } else {
              next()
            }
          } else {
            next(false)
          }
        } catch (error) {
          Toast('路由守卫执行失败')
          next(false)
        }
      }
    })

    return routeConfig
  },
  // 响应拦截器
  onResponseInterceptor(response) {
    return response
  },
  // 请求拦截器
  onRequestInterceptor(config) {
    return config
  },
  // 获取用户信息
  // eslint-disable-next-line @typescript-eslint/ban-ts-comment
  // @ts-ignore
  ssoGetUserInfo() {
    // 注意事项 ！！！！！
    // 1. 检查接口返回的数据是否符合网关标准格式，参见 https://framework.dev.ztosys.com/zmi/#/zh-cn/request?id=_1-%E6%88%91%E4%BB%AC%E6%9C%8D%E5%8A%A1%E7%AB%AF%E8%BF%94%E5%9B%9E%E7%9A%84%E6%95%B0%E6%8D%AE%E7%BB%93%E6%9E%84%E4%B8%8D%E6%98%AF%E7%BD%91%E5%85%B3%E7%9A%84%E6%A0%87%E5%87%86%E6%95%B0%E6%8D%AE%E7%BB%93%E6%9E%84%E6%80%8E%E4%B9%88%E5%8A%9E%EF%BC%9F
    // 2. 和服务端确认 user_id、username以及user_code字段是否一定返回其中之一
    // return getUserInfo()
    return {
      code: '02100.xxxxx',
      user_id: 4984949,
      permissions: [],
    }
  },
})
