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
        <h3>【潍坊-无锡】测试总览</h3>
        <mz-icon name="arrow" size="16" color="#969799" />
      </div>
      <div class="overview-grid">
        <div class="overview-item">
          <div class="overview-label">采集总路段数</div>
          <div class="overview-value">1,289</div>
          <div class="overview-trend">较上月<span class="down"> ↓</span> 1.23</div>
        </div>
        <div class="overview-item">
          <div class="overview-label">总里程数</div>
          <div class="overview-value">655.4公里</div>
          <div class="overview-trend">较上月<span class="up"> ↑</span> 1.23</div>
        </div>
        <div class="overview-item">
          <div class="overview-label">异常点位数量</div>
          <div class="overview-value">87</div>
          <div class="overview-trend">较上月<span class="down"> ↓</span> 1.23</div>
        </div>
        <div class="overview-item">
          <div class="overview-label">待复核数据</div>
          <div class="overview-value">23</div>
          <div class="overview-trend up">较上月<span class="up"> ↑</span> 1.23</div>
        </div>
      </div>
    </div>

    <!-- 违规趋势 -->
    <div class="trend-section">
      <div class="card-header">
        <div class="stat-title">违规趋势</div>
        <mz-radio-group v-model="trendActive" direction="horizontal">
          <mz-radio name="day">日</mz-radio>
          <mz-radio name="week">周</mz-radio>
          <mz-radio name="month">月</mz-radio>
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
import { nextTick, onMounted, ref, watch } from 'vue'
import { getRouter } from '@zto/zmi'
import { Toast } from '@zto/mzui'
import * as echarts from 'echarts'

// 定义组件名称
defineOptions({
  name: 'TestSummary',
})

// 响应式数据
const donutChartRef = ref<HTMLElement | null>(null)
const lineChartRef = ref<HTMLElement | null>(null)

// 违规趋势切换
const trendActive = ref<'day' | 'week' | 'month'>('week') // 默认选中周

// 分布数据
const distributionData = ref([
  { name: '限制区域', value: 32, color: '#1989fa' },
  { name: '限重区域', value: 18, color: '#00bcd4' },
  { name: '限高区域', value: 12, color: '#9e9e9e' },
  { name: '限宽区域', value: 12, color: '#4caf50' },
  { name: '禁止货车通行', value: 10, color: '#f44336' },
  { name: '施工区域', value: 13, color: '#ff9800' },
])

// 违规趋势图表数据
const getTrendData = (type: 'day' | 'week' | 'month') => {
  if (type === 'day') {
    return {
      xAxis: ['19日', '20日', '21日', '22日', '23日', '24日', '25日'],
      normalData: [60, 65, 50, 80, 82, 84, 110],
      abnormalData: [20, 25, 15, 20, 22, 35, 48],
    }
  }
  if (type === 'week') {
    return {
      xAxis: ['第1周', '第2周', '第3周', '第4周', '第5周', '第6周', '第7周'],
      normalData: [50, 55, 45, 70, 75, 80, 100],
      abnormalData: [15, 20, 10, 18, 20, 30, 40],
    }
  }
  return {
    xAxis: ['1月', '2月', '3月', '4月', '5月', '6月', '7月'],
    normalData: [40, 45, 35, 60, 65, 70, 90],
    abnormalData: [10, 15, 8, 15, 18, 25, 35],
  }
}

// 初始化违规趋势图表
const initTrendChart = () => {
  console.log('initTrendChart called, lineChartRef:', lineChartRef.value)
  if (lineChartRef.value) {
    const chart = echarts.init(lineChartRef.value)
    const data = getTrendData(trendActive.value)
    console.log('trend data:', data)

    const option = {
      tooltip: {
        trigger: 'axis',
        axisPointer: {
          type: 'shadow',
        },
      },
      legend: {
        data: ['正常数据', '异常数据'],
        bottom: 5,
        itemWidth: 15,
        itemHeight: 3,
        textStyle: {
          fontSize: 12,
          color: '#333',
        },
        itemGap: 20,
      },
      grid: {
        left: '8%',
        right: '4%',
        bottom: '20%',
        top: '10%',
        containLabel: true,
      },
      xAxis: {
        type: 'category',
        data: data.xAxis,
        axisTick: {
          alignWithLabel: true,
        },
      },
      yAxis: {
        type: 'value',
        name: '违规点数/点',
        min: 0,
        max: 120,
        interval: 40,
      },
      series: [
        {
          name: '正常数据',
          type: 'line',
          data: data.normalData,
          smooth: true,
          itemStyle: {
            color: '#00bcd4',
          },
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
          data: data.abnormalData,
          smooth: true,
          itemStyle: {
            color: '#ff6b9d',
          },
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
  }
}

const initDonutChart = (pieData: any[], total: number) => {
  if (donutChartRef.value) {
    const chart = echarts.init(donutChartRef.value)
    const option = {
      tooltip: {
        trigger: 'item',
      },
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
            name: {
              fontSize: 12,
              color: '#333',
              width: 100,
              align: 'left',
            },
            value: {
              fontSize: 12,
              color: '#666',
              align: 'right',
            },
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
          emphasis: {
            label: { show: true, fontSize: 24, fontWeight: 'bold' },
          },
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
  }
}

// 方法
const onClickLeft = () => {
  const router = getRouter()
  router.back()
}

const onClickClose = () => {
  Toast('关闭页面')
}

// 监听趋势切换
watch(trendActive, () => {
  nextTick(() => {
    initTrendChart()
  })
})

onMounted(() => {
  nextTick(() => {
    // 延迟初始化确保 DOM 完全渲染
    setTimeout(() => {
      initTrendChart()
      initDonutChart(distributionData.value, 396)
    }, 100)
  })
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
