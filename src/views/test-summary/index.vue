<template>
  <div class="test-summary">
    <!-- 导航栏 -->
    <mz-nav-bar title="测试总结" left-arrow @click-left="onClickLeft">
      <template #right>
        <mz-icon name="cross" size="18" @click="onClickClose" />
      </template>
    </mz-nav-bar>

    <!-- 测试总览 -->
    <div class="overview-section">
      <div class="overview-header">
        <h3>{{ taskInfo.taskName || '测试任务' }}测试总览</h3>
        <mz-icon name="arrow" size="16" color="#969799" />
      </div>
      <div class="overview-grid">
        <div v-for="item in overviewItems" :key="item.key" class="overview-item">
          <div class="overview-label">{{ item.label }}</div>
          <div class="overview-value">{{ item.value }}</div>
          <div class="overview-trend">
            较上月
            <span :class="item.trend.type">{{ item.trend.icon }}</span>
            {{ item.trend.value }}
          </div>
        </div>
      </div>
    </div>

    <!-- 违规趋势 -->
    <div class="trend-section">
      <div class="card-header">
        <div class="stat-title">违规趋势</div>
        <mz-radio-group v-model="trendActive" direction="horizontal">
          <mz-radio name="2">周</mz-radio>
          <mz-radio name="3">月</mz-radio>
        </mz-radio-group>
      </div>
      <div ref="lineChartRef" class="chart-container"></div>
    </div>

    <!-- 限制测试类型分布 -->
    <div class="distribution-section">
      <h3>限制测试类型分布</h3>
      <div ref="donutChartRef" class="chart-container"></div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { nextTick, onMounted, ref, watch, computed } from 'vue'
import { getRoute } from '@zto/zmi'
import { Toast } from '@zto/mzui'
import { getCollectTrend, getTaskById } from '@/api/roadnet'
import { TaskInfo } from '../test-collection/types'
import { initDonutChart, initTrendChart, validateRouteParams, goBack } from './index'
import { handleTokenFetch } from '@/utils/auth'
import { redirectLogin } from '@/utils/fetch'

const id = ref('')

// 定义组件名称
defineOptions({
  name: 'TestSummary',
})

// 响应式数据
const donutChartRef = ref<HTMLElement | null>(null)
const lineChartRef = ref<HTMLElement | null>(null)

const taskInfo = ref<TaskInfo>({})

const code = ref('')

// 违规趋势切换
const trendActive = ref<'1' | '2' | '3'>('2') // 默认选中周

// 分布数据
const distributionData = ref<any[]>([])

// 总览项配置
const overviewItems = computed(() => [
  {
    key: 'totalSection',
    label: '采集总路段数',
    value: taskInfo.value.totalSection || '0',
    trend: { type: 'down', icon: '↓', value: '1.23' },
  },
  {
    key: 'mileage',
    label: '总里程数',
    value: taskInfo.value.mileage || '0km',
    trend: { type: 'up', icon: '↑', value: '1.23' },
  },
  {
    key: 'errorNum',
    label: '异常点位数量',
    value: taskInfo.value.errorNum || '0',
    trend: { type: 'down', icon: '↓', value: '1.23' },
  },
  {
    key: 'reviewNum',
    label: '待复核数据',
    value: taskInfo.value.reviewNum || '0',
    trend: { type: 'up', icon: '↑', value: '1.23' },
  },
])

// 分布数据配置
const distributionConfig = [
  { key: 'collectLimitSpeed', name: '限速区域', color: '#3B7CFF' },
  { key: 'collectLimitWeight', name: '限重区域', color: '#4DC3FF' },
  { key: 'collectLimitHeight', name: '限高区域', color: '#7B8B9C' },
  { key: 'collectLimitWide', name: '限宽区域', color: '#3AC6A8' },
  { key: 'collectLimitNoPass', name: '禁止货车通行', color: '#FF5B7F' },
  { key: 'collectLimitConstruction', name: '施工区域', color: '#FFB44D' },
]

const getTaskInfo = async () => {
  try {
    const res = await getTaskById({ id: id.value })
    taskInfo.value = res || taskInfo.value

    // 生成分布数据，使用默认值
    distributionData.value = distributionConfig.map((item) => ({
      value: taskInfo.value[item.key as keyof TaskInfo] || 0,
      name: item.name,
      itemStyle: { color: item.color },
    }))

    const total: number = (taskInfo.value.testPoint as unknown as number) || 0

    nextTick(() => {
      if (donutChartRef.value) {
        initDonutChart(donutChartRef.value as HTMLDivElement, distributionData.value, total)
      }
    })
  } catch (error) {
    Toast('获取任务信息失败，请稍后重试')
  }
}

// 请求数据采集趋势
const fetchTrendData = async () => {
  try {
    // type: 1=日, 2=周, 3=月
    const res = await getCollectTrend({ type: trendActive.value })

    // 处理数据，确保字段名称正确
    const trendData = res?.map((item: any) => ({
      time: item.time,
      normalNum: item.normal_num || item.normalNum || 0,
      errorNum: item.error_num || item.errorNum || 0,
    })) || [
      { time: '2024-01-01', normalNum: 100, errorNum: 20 },
      { time: '2024-01-02', normalNum: 120, errorNum: 25 },
      { time: '2024-01-03', normalNum: 110, errorNum: 30 },
      { time: '2024-01-04', normalNum: 130, errorNum: 35 },
      { time: '2024-01-05', normalNum: 140, errorNum: 40 },
    ]

    nextTick(() => {
      if (lineChartRef.value) {
        initTrendChart(lineChartRef.value as HTMLDivElement, trendData)
      }
    })
  } catch (error) {
    Toast('获取趋势数据失败，请稍后重试')
  }
}

/**
 * 初始化页面数据
 * 处理路由参数、获取访问令牌、加载任务信息和记录列表
 */
const init = async () => {
  try {
    const route = getRoute()

    if (!route?.query) {
      return
    }

    // 验证路由参数
    if (!validateRouteParams(route.query)) {
      return
    }

    // 提取路由参数
    const { code: routeCode, id: routeId } = route.query
    code.value = (routeCode as string) || ''
    id.value = (routeId as string) || ''

    // 处理访问令牌获取
    if (code.value) {
      const tokenSuccess = await handleTokenFetch(code.value)
      if (!tokenSuccess) {
        Toast('获取访问令牌失败，code码失效')
        redirectLogin()
        return
      }
    }

    // 并行获取任务信息和记录列表
    await Promise.all([getTaskInfo(), fetchTrendData()])
  } catch (error) {
    Toast('页面初始化失败，请刷新重试')
  }
}

// 方法
const onClickLeft = () => goBack()
const onClickClose = () => Toast('关闭页面')

// 监听趋势切换
watch(trendActive, () => {
  nextTick(() => {
    if (lineChartRef.value) {
      fetchTrendData()
    }
  })
})

onMounted(() => {
  init()
})
</script>

<style lang="scss" scoped>
.test-summary {
  background-color: #f7f8fa;
  min-height: 100vh;
  padding-bottom: 20px;
}

// 限制测试类型分布
.distribution-section {
  background: #fff;
  border-radius: 8px;
  margin: 16px;
  padding: 16px;

  h3 {
    color: #323233;
    font-size: 16px;
    font-weight: 600;
    margin: 0 0 16px;
  }
}
// 测试总览
.overview-section {
  background: #fff;
  border-radius: 8px;
  margin: 16px;
  padding: 16px;
  .overview-header {
    align-items: center;
    display: flex;
    justify-content: space-between;
    margin-bottom: 16px;

    h3 {
      color: #323233;
      font-size: 16px;
      font-weight: 600;
      margin: 0;
    }
  }

  .overview-grid {
    display: grid;
    gap: 16px;
    grid-template-columns: 1fr 1fr;
  }

  .overview-item {
    background: #f7f8fa;
    border-radius: 6px;
    padding: 12px;
    text-align: left;
  }

  .overview-label {
    color: #646566;
    font-size: 14px;
  }

  .overview-value {
    color: #323233;
    font-size: 20px;
    font-weight: 600;
    margin-bottom: 4px;
  }

  .overview-trend {
    align-items: center;
    display: flex;
    font-size: 12px;
    gap: 4px;
    justify-content: left;

    span {
      border-radius: 2px; // 圆角背景
      display: inline-block;
      padding: 0 4px; // 添加内边距
    }

    .up {
      background-color: rgba(238, 10, 36, 0.1); // 背景色
      color: #ee0a24;
    }

    .down {
      background-color: rgba(7, 193, 96, 0.1); // 背景色
      color: #07c160;
    }
  }
}

.chart-container {
  height: 200px;
  width: 100%;
}

// 违规趋势
.trend-section {
  background: #fff;
  border-radius: 8px;
  margin: 16px;
  padding: 16px;

  .card-header {
    align-items: center;
    display: flex;
    justify-content: space-between;
    margin-bottom: 16px;

    .stat-title {
      color: #323233;
      font-size: 16px;
      font-weight: 600;
    }
  }

  // 自定义 mz-radio-group 样式
  :deep(.mz-radio-group) {
    background-color: #f5f7fa;
    border-radius: 6px;
    display: flex;
    gap: 0;
    overflow: hidden;
    padding: 2px;

    .mz-radio {
      background-color: transparent;
      border: none;
      border-radius: 0;
      color: #606266;
      font-size: 12px;
      margin: 0;
      padding: 6px 16px;
      position: relative;
      transition: all 0.2s ease;

      // 选中状态
      &[aria-checked='true'] {
        background-color: #fff;
        border-radius: 4px;
        box-shadow: 0 2px 8px rgba(0, 0, 0, 0.15);
        color: #323233;
        font-weight: 500;
        height: calc(100% - 4px);
      }

      &:first-child {
        border-bottom-left-radius: 4px;
        border-top-left-radius: 4px;
      }

      &:last-child {
        border-bottom-right-radius: 4px;
        border-top-right-radius: 4px;
      }

      .mz-radio__label {
        font-weight: inherit;
        margin-left: 0;
      }

      .mz-radio__icon {
        display: none;
      }
    }
  }
}
</style>
