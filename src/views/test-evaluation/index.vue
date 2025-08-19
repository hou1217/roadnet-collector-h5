<template>
  <div class="test-evaluation">
    <!-- 测试任务信息 -->
    <mz-basic-card class="header-card" :show-operation="false">
      <template #desc>
        <div class="task-title">潍坊—无锡班车线路测试任务</div>
        <div class="task-details">
          <div class="detail-item">
            <span class="label">采集时间：</span>
            <span class="value">2024-12-31 03:50:25</span>
          </div>
          <div class="detail-item">
            <span class="label">测试路段：</span>
            <span class="value">长深高速整体路段/京沪高速江苏段</span>
          </div>
          <div class="detail-item">
            <span class="label">测试里程：</span>
            <span class="value">655.5km</span>
            <span style="width: 1rem"></span>
            <span class="label">整体用时：</span>
            <span class="value">09:30</span>
          </div>
        </div>
      </template>
    </mz-basic-card>

    <!-- 总测试数量 -->
    <mz-basic-card class="stats-card" :show-operation="false">
      <template #desc>
        <div class="card-title">总测试数量</div>
        <div class="total-stats">
          <div class="total-count">
            <span class="label">总测试数</span>
            <span class="number">56</span>
          </div>

          <div class="chart-container">
            <!-- 环形统计图 -->
            <div ref="donutChart" class="donut-chart"></div>
          </div>
        </div>
        <div class="performance-metrics">
          <div class="metric">
            <span class="metric-value green">93%</span>
            <span class="metric-label">正确率</span>
          </div>
          <div class="metric">
            <span class="metric-value">98%</span>
            <span class="metric-label">完成率</span>
          </div>
          <div class="metric">
            <span class="metric-value">96%</span>
            <span class="metric-label">准确率</span>
          </div>
        </div>
      </template>
    </mz-basic-card>

    <!-- 要素测试评估统计 -->
    <mz-basic-card class="evaluation-card" :show-operation="false">
      <template #desc>
        <div class="evaluation-title">
          <div class="card-title">要素测试评估统计</div>
          <mz-button type="text" size="small" class="detail-button" @click="viewDetails">查看详情</mz-button>
        </div>
        <div class="evaluation-list">
          <div v-for="item in evaluationItems" :key="item.id" class="evaluation-item">
            <!-- <div class="item-icon"> -->
            <mz-image width="0.5rem" height="0.5rem" :src="item.icon" fit="contain" />
            <!-- </div> -->
            <div class="item-name">{{ item.name }}</div>
            <div class="item-stats">
              正确/总数：<span class="correct-total" :class="{ error: item.error }">
                {{ item.correct }}/{{ item.total }}
              </span>
              正确率：<span class="accuracy-rate">{{ item.accuracy }}%</span>
            </div>
          </div>
        </div>
      </template>
    </mz-basic-card>

    <!-- 测试评估评分 -->
    <mz-basic-card class="rating-card" :show-operation="false">
      <template #desc>
        <div class="card-title">测试评估评分</div>
        <div class="rating-section">
          <div class="stars">
            <mz-icon
              v-for="star in 5"
              :key="star"
              :name="star <= rating ? 'star' : 'star-o'"
              :color="star <= rating ? '#ff9500' : '#ddd'"
              size="24"
              class="star-icon"
              @click="setRating(star)"
            />
          </div>
          <div class="rating-prompt">觉的好用就夸夸,点击这里输入评价</div>
        </div>
      </template>
    </mz-basic-card>

    <!-- 提交评价按钮 -->
    <div class="submit-section">
      <mz-button type="primary" size="large" block @click="submitReview"> 提交评价 </mz-button>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, onMounted, nextTick, onUnmounted } from 'vue'
// import { RingChart } from '@zto/mzui-echarts'
import * as echarts from 'echarts'

// 响应式数据
const rating = ref(0)
const donutChart = ref<HTMLElement>()
let chartInstance: echarts.ECharts | null = null

// 要素测试评估数据
import doorIcon from '@/assets/door.png'
import stopIcon from '@/assets/stop.png'
import speedIcon from '@/assets/speed.png'
import cameraIcon from '@/assets/camera.png'

const evaluationItems = ref([
  {
    id: 1,
    name: '限速标牌',
    icon: speedIcon,
    iconColor: '#1989fa',
    correct: 22,
    total: 24,
    accuracy: 92,
    error: false,
  },
  {
    id: 2,
    name: '测速点位',
    icon: cameraIcon,
    iconColor: '#07c160',
    correct: 15,
    total: 16,
    accuracy: 94,
    error: false,
  },
  {
    id: 3,
    name: '限高标志',
    icon: doorIcon,
    iconColor: '#ff976a',
    correct: 11,
    total: 12,
    accuracy: 92,
    error: false,
  },
  {
    id: 4,
    name: '禁止标志',
    icon: stopIcon,
    iconColor: '#ee0a24',
    correct: 3,
    total: 4,
    accuracy: 75,
    error: true,
  },
])

// 设置评分
const setRating = (value: number) => {
  rating.value = value
}

// 查看详情
const viewDetails = () => {
  console.log('查看详情功能')
}

// 提交评价
const submitReview = () => {
  if (rating.value === 0) {
    alert('请先选择评分')
    return
  }
  alert(`提交成功！评分：${rating.value}星`)
}

// 初始化环形图
const initDonutChart = () => {
  if (!donutChart.value) return

  chartInstance = echarts.init(donutChart.value)

  // 定义数据
  const chartData = [
    { value: 52, name: '正确标记', itemStyle: { color: '#07c160' } },
    { value: 4, name: '错误', itemStyle: { color: '#1989fa' } },
  ]

  const option = {
    tooltip: {
      trigger: 'item',
      formatter: '{b}: {c} ({d}%)',
    },
    series: [
      {
        type: 'pie',
        radius: ['60%', '80%'],
        center: ['30%', '50%'], // 从50%改为40%，向左移动10%
        data: chartData,
        label: {
          show: false,
        },
        emphasis: {
          itemStyle: {
            shadowBlur: 10,
            shadowOffsetX: 0,
            shadowColor: 'rgba(0, 0, 0, 0.5)',
          },
        },
      },
    ],
    legend: {
      show: true,
      right: 0, // 环右边
      top: 'center', // 垂直居中
      orient: 'vertical', // 垂直排列
      data: chartData.map((item) => item.name),
      icon: 'circle', // 设置图例图标为圆点
      textStyle: {
        color: '#646566',
        fontSize: 14,
      },
      formatter: (name) => {
        const dataItem = chartData.find((item) => item.name === name)
        return `${name} ${dataItem ? dataItem.value : 0}`
      },
    },
  }

  chartInstance.setOption(option)
}

// 监听窗口大小变化
const handleResize = () => {
  if (chartInstance) {
    chartInstance.resize()
  }
}

// 生命周期
onMounted(async () => {
  await nextTick()
  initDonutChart()
  window.addEventListener('resize', handleResize)
})

// 组件卸载时清理
onUnmounted(() => {
  if (chartInstance) {
    chartInstance.dispose()
  }
  window.removeEventListener('resize', handleResize)
})
</script>

<style lang="scss" scoped>
.test-evaluation {
  background: #f7f8fa;
  min-height: 100vh;
  padding: 16px;
}

.header-card {
  border-radius: 12px;
  margin-bottom: 16px;

  .task-title {
    color: #323233;
    font-size: 18px;
    font-weight: 600;
    margin-bottom: 12px;
  }

  .task-details {
    .detail-item {
      display: flex;
      margin-bottom: 8px;

      .label {
        color: #646566;
        font-size: 14px;
        min-width: 70px;
      }

      .value {
        color: #323233;
        font-size: 14px;
        font-weight: 500;
      }
    }
  }
}

.stats-card {
  border-radius: 12px;
  margin-bottom: 16px;

  .card-title {
    color: #323233;
    font-size: 16px;
    font-weight: 600;
  }

  .total-stats {
    align-items: center;
    display: flex;
    justify-content: space-between;
    .total-count {
      margin-bottom: 20px;
      text-align: center;
      .label {
        color: #646566;
        display: block;
        font-size: 14px;
        margin-bottom: 8px;
      }

      .number {
        color: #323233;
        font-size: 32px;
        font-weight: 700;
      }
    }

    .chart-container {
      width: 70%;
      .donut-chart {
        height: 120px;
        width: 100%;
      }
    }
  }
  .performance-metrics {
    display: flex;
    justify-content: space-around;

    .metric {
      text-align: center;

      .metric-value {
        color: #1042df;
        display: block;
        font-size: 20px;
        font-weight: 700;
        margin-bottom: 4px;
      }
      .green {
        color: #00b88a;
      }

      .metric-label {
        color: #646566;
        font-size: 12px;
      }
    }
  }
}

.evaluation-card {
  border-radius: 12px;
  margin-bottom: 16px;
  .evaluation-title {
    align-items: center;
    display: flex;
    justify-content: space-between;
    margin-bottom: 12px;
  }
  .card-title {
    color: #293f66;
    font-size: 16px;
    font-weight: 500;
  }
  .detail-button {
    color: rgba(0, 0, 0, 0.88);
  }

  .evaluation-list {
    .evaluation-item {
      align-items: center;
      border-bottom: 1px solid #f2f3f5;
      display: flex;
      gap: 5px;
      justify-content: flex-start;
      padding: 12px 0;

      &:last-child {
        border-bottom: none;
      }

      .item-content {
        flex: 1;

        .item-name {
          color: #323233;
          font-size: 14px;
          font-weight: 500;
          margin-bottom: 4px;
        }

        .item-stats {
          align-items: center;
          display: flex;

          .correct-total {
            color: #07c160;
            font-size: 12px;
            margin-right: 12px;
          }
          .error {
            color: #ee0a24;
          }

          .accuracy-rate {
            color: #1989fa;
            font-size: 12px;
            font-weight: 600;
          }
        }
      }
    }
  }
}

.rating-card {
  border-radius: 12px;
  margin-bottom: 16px;

  .card-title {
    color: #323233;
    font-size: 16px;
    font-weight: 600;
    margin-bottom: 16px;
  }

  .rating-section {
    text-align: center;

    .stars {
      margin-bottom: 16px;

      .star-icon {
        cursor: pointer;
        margin: 0 4px;
        transition: all 0.2s;

        &:hover {
          transform: scale(1.1);
        }
      }
    }

    .rating-prompt {
      color: #969799;
      font-size: 14px;
      line-height: 1.5;
    }
  }
}

.submit-section {
  padding: 20px 0;
}
</style>
