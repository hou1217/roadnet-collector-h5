import { getRouter } from '@zto/zmi'
import { Toast } from '@zto/mzui'

// 根据类型获取显示文本 1=限速，2=限重，3=限高，4=限宽，5=禁行，6=施工
export const getTypeText = (type: number): string => {
  const typeMap: Record<number, string> = {
    1: '限速',
    2: '限重',
    3: '限高',
    4: '限宽',
    5: '禁行',
    6: '施工',
  }
  return typeMap[type] || '未知'
}

// 根据结果获取显示文本 1=通过，2=待复核，3=异常
export const getResultText = (result: number): string => {
  const resultMap: Record<number, string> = {
    1: '通过',
    2: '待复核',
    3: '异常',
  }
  return resultMap[result] || '未知'
}

// 根据采集结果获取标签类型
export const getResultTagType = (result: number): string => {
  switch (result) {
    case 1:
      return 'success'
    case 2:
      return 'warning'
    case 3:
      return 'danger'
    default:
      return 'default'
  }
}

// 格式化时间，精确到分钟
export const formatTime = (timeStr: string) => {
  if (!timeStr) return ''
  try {
    const date = new Date(timeStr)
    const year = date.getFullYear()
    const month = String(date.getMonth() + 1).padStart(2, '0')
    const day = String(date.getDate()).padStart(2, '0')
    const hours = String(date.getHours()).padStart(2, '0')
    const minutes = String(date.getMinutes()).padStart(2, '0')
    return `${year}-${month}-${day} ${hours}:${minutes}`
  } catch (error) {
    return timeStr
  }
}

// 根据记录类型获取图标
export const getRecordIcon = (type: number, filterOptions: any[], defaultIcon: any) => {
  const option = filterOptions.find((item) => item.type === type)
  return option ? option.icon : defaultIcon
}

// 路由跳转相关方法
export const goToSummary = (id?: string) => {
  try {
    const router = getRouter()
    const route = router.currentRoute.value

    router.push({
      name: 'TestSummary',
      query: {
        ...route.query,
        id: id || (route.query.id as string),
      },
    })
  } catch (error) {
    Toast('页面跳转失败，请稍后重试')
  }
}

export const goToEvaluation = (id?: string) => {
  try {
    const router = getRouter()
    const route = router.currentRoute.value

    router.push({
      name: 'TestEvaluation',
      query: {
        ...route.query,
        id: id || (route.query.id as string),
      },
    })
  } catch (error) {
    Toast('页面跳转失败，请稍后重试')
  }
}

export const goBack = () => {
  const router = getRouter()
  router.back()
}

// 验证路由参数
export const validateRouteParams = (query: any): boolean => {
  const { id: routeId } = query

  if (!routeId) {
    Toast('缺少必要的任务ID参数')
    return false
  }

  return true
}
