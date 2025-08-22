import { getRouter } from '@zto/zmi'
import { Toast } from '@zto/mzui'
import * as echarts from 'echarts'

// 图表初始化相关函数
export const initDonutChart = (chartDom: HTMLDivElement, pieData: any[], total: number) => {
  if (!chartDom) return

  try {
    const chart = echarts.init(chartDom)

    const option = {
      tooltip: { trigger: 'item' },
      legend: {
        orient: 'vertical',
        right: '2%',
        top: 'center',
        itemWidth: 10,
        itemHeight: 10,
        icon: 'circle',
        textStyle: {
          fontSize: 12,
          rich: {
            name: { fontSize: 12, color: '#333', width: 100, align: 'left' },
            value: { fontSize: 12, color: '#666', align: 'right' },
          },
        },
        data: pieData.map((item) => item.name),
        formatter(name: string) {
          const item = pieData.find((d) => d.name === name)
          return `{name|${name}}{value|${item ? item.value : ''}}`
        },
      },
      series: [
        {
          name: '限制测试类型分布',
          type: 'pie',
          radius: ['40%', '60%'],
          center: ['20%', '50%'],
          avoidLabelOverlap: false,
          label: {
            show: true,
            position: 'center',
            formatter: `{b|${total}}\n{c|总量}`,
            rich: {
              b: { fontSize: 24, fontWeight: 600, color: '#222' },
              c: { fontSize: 12, color: '#888', padding: [4, 0, 0, 0] },
            },
          },
          emphasis: { label: { show: true, fontSize: 24, fontWeight: 'bold' } },
          labelLine: { show: false },
          data: pieData.map((item) => ({
            value: item.value,
            name: item.name,
            itemStyle: { color: item.color },
          })),
        },
      ],
    }
    chart.setOption(option)
  } catch (error) {
    console.error('初始化圆环图失败:', error)
  }
}

export const initTrendChart = (chartDom: HTMLDivElement, trendData: any) => {
  if (!chartDom) return

  try {
    if (echarts.getInstanceByDom(chartDom)) {
      echarts.dispose(chartDom)
    }
    const chart = echarts.init(chartDom)

    const xData = (trendData && trendData.map((item: any) => item.time)) || []
    const normalData = (trendData && trendData.map((item: any) => item.normalNum)) || []
    const errorData = (trendData && trendData.map((item: any) => item.errorNum)) || []

    // 计算数据的最大值，用于动态设置Y轴范围
    const allValues = [...(normalData as number[]), ...(errorData as number[])]
    const maxValue = Math.max(...allValues, 0)
    const yAxisMax = Math.ceil(maxValue * 1.2) // 留20%的余量
    const yAxisInterval = Math.ceil(yAxisMax / 4) // 分成4个区间

    const option = {
      tooltip: {
        trigger: 'axis',
        axisPointer: { type: 'shadow' },
      },
      legend: {
        data: ['正常数据', '异常数据'],
        bottom: 5,
        itemWidth: 15,
        itemHeight: 3,
        textStyle: { fontSize: 12, color: '#333' },
        itemGap: 20,
      },
      grid: {
        left: '8%',
        right: '4%',
        bottom: '20%',
        top: '20%',
        containLabel: true,
      },
      xAxis: {
        type: 'category',
        data: xData,
        axisTick: { alignWithLabel: true },
      },
      yAxis: {
        type: 'value',
        name: '违规点数/点',
        nameLocation: 'end',
        nameGap: 15,
        nameTextStyle: {
          fontSize: 12,
          color: '#333',
          padding: [0, 0, 0, 0],
          fontWeight: '500',
        },
        axisLabel: {
          fontSize: 10,
          color: '#666',
        },
        min: 0,
        max: yAxisMax,
        interval: yAxisInterval,
      },
      series: [
        {
          name: '正常数据',
          type: 'line',
          data: normalData,
          smooth: true,
          itemStyle: { color: '#00bcd4' },
          areaStyle: {
            color: new echarts.graphic.LinearGradient(0, 0, 0, 1, [
              { offset: 0, color: 'rgba(0, 188, 212, 0.3)' },
              { offset: 1, color: 'rgba(0, 188, 212, 0)' },
            ]),
          },
        },
        {
          name: '异常数据',
          type: 'line',
          data: errorData,
          smooth: true,
          itemStyle: { color: '#ff6b9d' },
          areaStyle: {
            color: new echarts.graphic.LinearGradient(0, 0, 0, 1, [
              { offset: 0, color: 'rgba(255, 107, 157, 0.3)' },
              { offset: 1, color: 'rgba(255, 107, 157, 0)' },
            ]),
          },
        },
      ],
    }
    chart.setOption(option)
  } catch (error) {
    console.error('初始化趋势图表失败:', error)
  }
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
