<template>
  <div class="test-evaluation">
    <!-- 导航栏 -->
    <mz-nav-bar title="测试评价" left-arrow @click-left="onClickLeft">
      <template #right>
        <mz-icon name="cross" size="18" @click="onClickClose" />
      </template>
    </mz-nav-bar>
    <div class="content">
      <!-- 测试任务信息 -->
      <mz-basic-card class="header-card" :show-operation="false">
        <template #desc>
          <div class="task-title">{{ taskInfo.taskName }}</div>
          <div class="task-details">
            <div class="detail-item">
              <span class="label">采集时间：</span>
              <span class="value">{{ taskInfo.collectTime }}</span>
            </div>
            <div class="detail-item">
              <span class="label">测试路段：</span>
              <span class="value">{{ taskInfo.roadSection }}</span>
            </div>
            <div class="detail-item">
              <span class="label">测试里程：</span>
              <span class="value">{{ taskInfo.mileage }}</span>
              <span style="width: 1rem"></span>
              <span class="label">整体用时：</span>
              <span class="value">{{ taskInfo.planHour }}</span>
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
              <span class="number">{{ taskInfo.testPoint || 56 }}</span>
            </div>

            <div class="chart-container">
              <!-- 环形统计图 -->
              <div ref="donutChart" class="donut-chart"></div>
            </div>
          </div>
          <div class="performance-metrics">
            <div class="metric">
              <span class="metric-value green">{{ calculate(taskInfo.rightNum, taskInfo.testPoint) }}%</span>
              <span class="metric-label">正确率</span>
            </div>
            <div class="metric">
              <span class="metric-value">100%</span>
              <span class="metric-label">完成率</span>
            </div>
          </div>
        </template>
      </mz-basic-card>

      <!-- 要素测试评估统计 -->
      <mz-basic-card class="evaluation-card" :show-operation="false">
        <template #desc>
          <div class="evaluation-title">
            <div class="card-title">要素测试评估统计</div>
          </div>
          <div class="evaluation-list">
            <div v-for="item in evaluationItems" :key="item.id" class="evaluation-item">
              <mz-image width="0.5rem" height="0.5rem" :src="item.icon" fit="contain" />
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
            <div class="remark-input">
              <textarea
                v-model="remark"
                placeholder="觉的好用就夸夸,点击这里输入评价..."
                rows="3"
                maxlength="200"
                class="remark-textarea"
              ></textarea>
              <div class="word-count">{{ remark.length }}/200</div>
            </div>
          </div>
        </template>
      </mz-basic-card>
    </div>

    <!-- 提交评价按钮 -->
    <div class="submit-section">
      <mz-button type="primary" size="large" block @click="submitReview"> 提交评价 </mz-button>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, onMounted, nextTick, onUnmounted, computed } from 'vue'
import { Toast } from '@zto/mzui'
import * as echarts from 'echarts'

// 要素测试评估数据
import doorIcon from '@/assets/door.png'
import speedIcon from '@/assets/speed.png'
import icon03 from '@/assets/svg/icon03.svg'
import icon04 from '@/assets/svg/icon04.svg'
import icon05 from '@/assets/svg/icon05.svg'
import icon06 from '@/assets/svg/icon06.svg'
import { goBack } from '../test-collection'
import { getRouteParams } from '@/router/guard'
import { getTaskById, postCollectRemark } from '@/api/roadnet'
import { TaskInfo } from '../test-collection/types'

// 响应式数据
const rating = ref(0)
const remark = ref('')
const donutChart = ref<HTMLElement>()
let chartInstance: echarts.ECharts | null = null

// 计算正确率
const calculate = (rightNum: string | null | undefined, testPoint: string | null | undefined): number => {
  if (!rightNum || !testPoint) return 0

  const right = Number(rightNum)
  const total = Number(testPoint)

  if (Number.isNaN(right) || Number.isNaN(total) || total === 0) return 0

  return Math.round((right / total) * 100)
}

const id = ref('')

const code = ref('')

const taskInfo = ref<TaskInfo>({})

// 要素测试评估数据配置
const evaluationConfig = [
  {
    id: 1,
    name: '限速',
    icon: speedIcon,
    iconColor: '#1989fa',
    field: 'collectLimitSpeed',
  },
  {
    id: 2,
    name: '限重',
    icon: icon03,
    iconColor: '#07c160',
    field: 'collectLimitWeight',
  },
  {
    id: 3,
    name: '限高',
    icon: doorIcon,
    iconColor: '#ff976a',
    field: 'collectLimitHeight',
  },
  {
    id: 4,
    name: '限宽',
    icon: icon04,
    iconColor: '#ee0a24',
    field: 'collectLimitWide',
  },
  {
    id: 5,
    name: '禁行',
    icon: icon05,
    iconColor: '#ee0a24',
    field: 'collectLimitNoPass',
  },
  {
    id: 6,
    name: '施工',
    icon: icon06,
    iconColor: '#ee0a24',
    field: 'collectLimitConstruction',
  },
]

// 计算评估项目数据
const evaluationItems = computed(() => {
  return evaluationConfig.map((config) => {
    const total = Number(taskInfo.value[config.field as keyof TaskInfo] || '0')
    const correct = total // 正确数等于总数，因为正确率是100%

    return {
      id: config.id,
      name: config.name,
      icon: config.icon,
      iconColor: config.iconColor,
      correct,
      total,
      accuracy: 100, // 正确率都是100%
      error: false,
    }
  })
})

// 设置评分
const setRating = (value: number) => {
  rating.value = value
}

// 提交评价
const submitReview = async () => {
  if (rating.value === 0) {
    Toast('请先选择评分')
    return
  }

  if (!remark.value.trim()) {
    Toast('请输入评价内容')
    return
  }

  try {
    const params = {
      id: id.value,
      remark: remark.value.trim(),
      rating: rating.value,
    }

    await postCollectRemark(params)
    Toast('评价提交成功！')

    // 清空表单
    rating.value = 0
    remark.value = ''
  } catch (error) {
    Toast('评价提交失败，请稍后重试')
  }
}

// 初始化环形图
const initDonutChart = () => {
  if (!donutChart.value) return

  chartInstance = echarts.init(donutChart.value)

  // 基于实际任务数据计算
  const rightNum = Number(taskInfo.value.rightNum || '0')
  const testPoint = Number(taskInfo.value.testPoint || '0')
  const errorNum = testPoint - rightNum

  // 定义数据
  const chartData = [
    { value: rightNum, name: '正确标记', itemStyle: { color: '#07c160' } },
    { value: errorNum, name: '错误标记', itemStyle: { color: '#1989fa' } },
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
      itemWidth: 6,
      itemHeight: 6,
      textStyle: {
        color: '#646566',
        fontSize: 14,
      },
      formatter: (name: string) => {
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

// 采集状态
const getTaskInfo = async () => {
  try {
    const res = await getTaskById({ id: id.value })
    taskInfo.value = res || taskInfo.value

    // 重新初始化图表，使用最新的任务数据
    await nextTick()
    initDonutChart()
  } catch (error) {
    Toast('获取任务信息失败，请稍后重试')
  }
}

/**
 * 初始化页面数据
 * 加载任务信息
 */
const init = async () => {
  try {
    // 获取路由参数（路由守卫已处理验证和令牌获取）
    const { code: routeCode, id: routeId } = getRouteParams()
    code.value = routeCode
    id.value = routeId

    await getTaskInfo()
  } catch (error) {
    Toast('页面初始化失败，请刷新重试')
  }
}

// 生命周期
onMounted(() => {
  init()
  window.addEventListener('resize', handleResize)
})

// 组件卸载时清理
onUnmounted(() => {
  if (chartInstance) {
    chartInstance.dispose()
  }
  window.removeEventListener('resize', handleResize)
})

const onClickLeft = () => {
  goBack()
}

const onClickClose = () => {
  Toast('关闭页面')
}
</script>

<style lang="scss" scoped>
.test-evaluation {
  background: #f7f8fa;
  min-height: 100vh;
  .content {
    padding: 8px;
  }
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
    background-color: #e0efff;
    border-radius: 8px;
    display: flex;
    justify-content: space-around;
    padding: 10px 0;
    .metric {
      text-align: center;

      .metric-value {
        color: #1042df;
        display: block;
        font-size: 20px;
        font-weight: 700;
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
      margin-bottom: 16px;
    }

    .remark-input {
      display: block !important;
      margin-top: 16px;
      opacity: 1 !important;
      visibility: visible !important;

      .remark-textarea {
        border: 1px solid #e8e8e8;
        border-radius: 8px;
        box-sizing: border-box;
        display: block !important;
        font-family: inherit;
        font-size: 14px;
        line-height: 1.5;
        min-height: 80px;
        opacity: 1 !important;
        padding: 12px;
        resize: vertical;
        visibility: visible !important;
        width: 100%;
        &:focus {
          border-color: #1042df;
          box-shadow: 0 0 0 2px rgba(16, 66, 223, 0.1);
          outline: none;
        }

        &::placeholder {
          color: #969799;
        }
      }

      .word-count {
        color: #969799;
        display: block !important;
        font-size: 12px;
        margin-top: 4px;
        text-align: right;
        visibility: visible !important;
      }
    }
  }
}

.submit-section {
  padding: 20px 16px;

  :deep(.mz-button) {
    border-radius: 8px;
    font-size: 16px;
    font-weight: 500;
    height: 48px;
  }
}
</style>
