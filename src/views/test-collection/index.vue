<template>
  <div class="test-collection">
    <!-- 导航栏 -->
    <mz-nav-bar title="测试采集" left-arrow @click-left="onClickLeft">
      <template #right>
        <mz-icon name="cross" size="18" @click="onClickClose" />
      </template>
    </mz-nav-bar>

    <!-- 地图区域 -->
    <div class="map-container">
      <div id="map" ref="CenterMap" class="mapContainer"></div>
    </div>

    <div class="content">
      <!-- 功能筛选 -->
      <div class="filter-section">
        <div
          v-for="filter in filterOptions"
          :key="filter.value"
          class="filter-item"
          :class="{ active: activeFilter === filter.value }"
          @click="setActiveFilter(filter.value)"
        >
          <img :src="filter.icon" :alt="filter.text" class="filter-icon" />
          <span>{{ filter.text }}</span>
        </div>
      </div>

      <!-- 采集状态 -->
      <div class="status-section">
        <div class="status-header">
          <h3>采集状态</h3>
          <div class="status-indicators">
            <mz-tag type="primary" size="medium">GPS正常</mz-tag>
            <mz-tag type="success" size="medium">已完成</mz-tag>
          </div>
        </div>
        <div class="status-grid">
          <div v-for="item in statusItems" :key="item.key" class="status-item">
            <span class="label">{{ item.label }}:</span>
            <span class="value">{{ item.value }}</span>
          </div>
        </div>

        <!-- 当前任务信息 -->
        <div class="task-section">
          <h3>当前任务信息【{{ taskInfo.taskName }}】-{{ taskInfo.id }}</h3>
          <div class="task-info">
            <div v-for="item in taskItems" :key="item.key" class="task-item">
              <span class="label">{{ item.label }}:</span>
              <span class="value">{{ item.value }}</span>
            </div>
          </div>
        </div>
      </div>

      <!-- 采集记录 -->
      <div class="record-section">
        <div class="record-header">
          <h3>采集记录</h3>
        </div>
        <div class="record-list">
          <div v-for="record in paginatedRecords" :key="record.id" class="record-item">
            <div class="record-icon">
              <img
                :src="getRecordIcon(record.type, filterOptions, DEFAULT_ICON)"
                :alt="getTypeText(record.type)"
                class="record-icon-img"
              />
            </div>
            <div class="record-content">
              <div class="record-title">
                {{ getTypeText(record.type) }}
                <span class="record-status"
                  ><mz-tag :type="getResultTagType(record.collectResult)" size="small">{{
                    getResultText(record.collectResult)
                  }}</mz-tag></span
                >
              </div>
            </div>
            <div class="record-status"></div>
            <div class="record-time">{{ formatTime(record.collectTime) }}</div>
          </div>
        </div>

        <!-- 分页组件 -->
        <div v-if="total > 1" class="pagination-wrapper">
          <div class="pagination">
            <mz-button size="small" :disabled="currentPage === 1" @click="handlePageChange(currentPage - 1)">
              上一页
            </mz-button>
            <span class="page-info">{{ currentPage }} / {{ total }}</span>
            <mz-button size="small" :disabled="currentPage === total" @click="handlePageChange(currentPage + 1)">
              下一页
            </mz-button>
          </div>
        </div>
      </div>

      <!-- 底部按钮 -->
      <div class="bottom-actions">
        <mz-button plain type="primary" @click="exportRecord">导出记录</mz-button>
        <mz-button plain type="primary" @click="goToSummary">测试总结</mz-button>
        <mz-button type="primary" @click="goToEvaluation">测试评价</mz-button>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, onMounted } from 'vue'
import { getRouter, getRoute } from '@zto/zmi'
import { Toast } from '@zto/mzui'
import ZMap from '@zto-maps/ZMap-X/dist/ZMap'
import { getCollectRecord, getTaskById } from '@/api/roadnet'
import { fetchAccessToken } from '@/utils/auth'
import { getTypeText, getResultText, getResultTagType, formatTime, getRecordIcon } from './index'
import { FILTER_OPTIONS, PAGE_SIZE, DEFAULT_ICON, STATUS_ITEMS_CONFIG, TASK_ITEMS_CONFIG } from './constants'
import type { TaskInfo, RecordItem, StatusItem, TaskItem } from './types'

// 定义组件名称
defineOptions({
  name: 'TestCollection',
})

const mapIsLoad = ref(false)

const id = ref('')

const code = ref('')

const taskInfo = ref<TaskInfo>({})

// 采集记录数据
const records = ref<RecordItem[]>([])
const totalRecords = ref<number>(0)

// 筛选选项配置
const filterOptions = FILTER_OPTIONS

// 筛选相关状态
const activeFilter = ref('限速')

const pageSize = ref(PAGE_SIZE)

const currentPage = ref(1)

// 获取状态值的辅助函数
const getStatusValue = (key: string, taskInfo: TaskInfo): string => {
  switch (key) {
    case 'speed':
      return taskInfo.avgSpeed || ''
    case 'accuracy':
      return '± 2m'
    case 'mileage':
      return taskInfo.mileage || ''
    case 'remaining':
      return '0'
    case 'points':
      return taskInfo.testPoint || ''
    case 'completion':
      return '已完成'
    default:
      return ''
  }
}

// 计算属性：状态项数据
const statusItems = computed<StatusItem[]>(() =>
  STATUS_ITEMS_CONFIG.map((item) => ({
    key: item.key,
    label: item.label,
    value: getStatusValue(item.key, taskInfo.value) || '',
  })),
)

// 计算属性：任务项数据
const taskItems = computed<TaskItem[]>(() =>
  TASK_ITEMS_CONFIG.map((item) => ({
    key: item.key,
    label: item.label,
    value: taskInfo.value[item.key as keyof TaskInfo] || '',
  })),
)

// 计算属性：分页后的记录
const paginatedRecords = computed(() => {
  return records.value
})

// 计算属性：总页数
const total = computed(() => {
  return Math.ceil(totalRecords.value / pageSize.value)
})

const initMap = () => {
  const map = new ZMap.Map({
    container: 'map',
    center: [103.7830633610281, 39.025726960645954],
    zoom: 3,
  })
  map.on('load', () => {
    mapIsLoad.value = true
  })
}

// 采集状态
const getTaskInfo = async () => {
  try {
    const res = await getTaskById({ id: id.value })
    taskInfo.value = res || taskInfo.value
  } catch (error) {
    console.error('获取任务信息失败:', error)
    Toast('获取任务信息失败，请稍后重试')
  }
}

// 请求数据采集记录
const getRecordList = async (page = 1) => {
  try {
    const res = await getCollectRecord({
      pageSize: pageSize.value,
      currentPage: page,
      collectCode: id.value,
    })
    const list = res.list || []
    records.value = list
    totalRecords.value = res.total || 0
  } catch (error) {
    console.error('获取采集记录失败:', error)
    Toast('获取采集记录失败，请稍后重试')
  }
}

const onClickLeft = () => {
  const router = getRouter()
  router.back()
}

const onClickClose = () => {
  Toast('关闭页面')
}

// 设置筛选条件
const setActiveFilter = (filter: string) => {
  activeFilter.value = filter
}

// 处理分页变化
const handlePageChange = async (page: number) => {
  currentPage.value = page
  await getRecordList(page)
}

const exportRecord = () => {
  Toast('导出记录功能')
}

const goToSummary = () => {
  const router = getRouter()
  router.push('/test-summary')
}

const goToEvaluation = () => {
  const router = getRouter()
  router.push('/test-evaluation')
}

// 验证路由参数
const validateRouteParams = (query: any): boolean => {
  const { id: routeId } = query

  if (!routeId) {
    Toast('缺少必要的任务ID参数')
    return false
  }

  return true
}

/**
 * 初始化页面数据
 * 1. 验证路由参数
 * 2. 获取访问令牌（如果需要）
 * 3. 获取任务信息和采集记录
 */
const init = async () => {
  const route = getRoute()

  if (route && route.query) {
    // 验证路由参数
    if (!validateRouteParams(route.query)) {
      return
    }

    code.value = (route.query.code as string) || ''
    id.value = (route.query.id as string) || ''

    // 如果有 code 参数，先获取访问令牌
    if (typeof code.value === 'string' && code.value) {
      try {
        await fetchAccessToken(code.value)
      } catch (error) {
        console.error('获取访问令牌失败:', error)
        Toast('获取访问令牌失败，请重新登录')
        return
      }
    }

    // 获取任务信息和采集记录
    await getTaskInfo()
    await getRecordList()
  }
}

onMounted(() => {
  init()
  initMap()
})
</script>

<style lang="scss" scoped>
// CSS 变量定义
:root {
  --icon-filter-blue: brightness(0) saturate(100%) invert(15%) sepia(100%) saturate(2000%) hue-rotate(220deg)
    brightness(0.8) contrast(1.2);
  --primary-color: #1042df;
  --background-color: #f7f8fa;
  --border-color: #f0f0f0;
  --text-primary: #323233;
  --text-secondary: #646566;
  --text-muted: #969799;
}

.test-collection {
  background-color: var(--background-color);
  min-height: 100vh;
  padding-bottom: 80px;
}

// 地图区域
.map-container {
  height: 300px;
  position: relative;
  width: 100%;
  .mapContainer {
    height: 100%;
    width: 100%;
  }
}

.content {
  background-color: #f5f9ff;
  padding: 16px 12px 12px;
}

// 功能筛选
.filter-section {
  display: grid;
  gap: 6px;
  grid-template-columns: repeat(6, 1fr);
}

.filter-item {
  align-items: center;
  background: #fff;
  border-radius: 4px;
  cursor: pointer;
  display: flex;
  flex: 1;
  flex-direction: column;
  gap: 3px;
  height: 48px;
  justify-content: center;
  overflow: hidden;
  position: relative;
  transition: all 0.2s ease;

  &:hover {
    border-color: var(--primary-color);
    box-shadow: 0 4px 12px rgba(16, 66, 223, 0.15);
    transform: translateY(-1px);
  }

  .filter-icon {
    filter: var(--icon-filter-blue);
    height: 18px;
    object-fit: contain;
    transition: all 0.2s ease;
    width: 18px;

    // 禁行图标（第5个）保持原色
    &[alt*='禁行'] {
      filter: none;
    }
  }

  span {
    color: var(--text-secondary);
    font-size: 12px;
    font-weight: 500;
    transition: all 0.2s ease;
  }

  &.active {
    background: #fafafa;
    .filter-icon {
      transform: scale(1.1);
    }

    span {
      color: var(--primary-color);
      font-weight: 600;
    }

    &::before {
      background: var(--primary-color);
      border-radius: 10px 10px 0 0;
      content: '';
      height: 2px;
      left: 0;
      position: absolute;
      right: 0;
      top: 0;
    }
  }
}

// 采集状态
.status-section {
  background: #fff;
  border-radius: 12px;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.06);
  margin: 8px 0 20px;
  padding: 20px 16px;
}

.status-header {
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

  .status-indicators {
    display: flex;
    gap: 8px;
  }
}

.status-grid {
  display: grid;
  gap: 12px 24px;
  grid-template-columns: 1fr 1fr;
}

.status-item {
  align-items: center;
  display: flex;
  justify-content: space-between;

  .label {
    color: #646566;
    font-size: 14px;
  }

  .value {
    color: #323233;
    font-size: 14px;
    font-weight: 500;
  }
}

// 任务信息
.task-section {
  margin: 8px 0 10px;
  h3 {
    color: #323233;
    font-size: 14px;
    margin: 0 0 16px;
  }
}

.task-info {
  background: linear-gradient(135deg, #f8faff 0%, #f0f4ff 100%);
  border-radius: 12px;
  display: grid;
  gap: 16px 10px;
  grid-template-columns: 1fr 1fr;
  padding: 20px 10px;
}

.task-item {
  align-items: center;
  display: flex;

  .label {
    color: #9aa5b8;
    font-size: 14px;
  }

  .value {
    color: #323233;
    font-size: 14px;
    font-weight: 500;
    margin-left: 10px;
  }
}

// 采集记录
.record-section {
  background: #fff;
  border-radius: 12px;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.06);
  margin: 20px 0 24px;
  padding: 20px 16px;
}

.record-header {
  align-items: center;
  display: flex;
  justify-content: space-between;
  h3 {
    color: #323233;
    font-size: 16px;
    font-weight: 600;
    margin: 0;
  }
}

.record-list {
  display: flex;
  flex-direction: column;
}

.record-item {
  align-items: center;
  background: #fff;
  border-bottom: 1px solid #f0f0f0;
  display: flex;
  gap: 12px;
  padding: 12px 0;

  &:last-child {
    border-bottom: none;
  }
}

.record-icon {
  align-items: center;
  background: #f5f9ff;
  border-radius: 6px;
  display: flex;
  flex-shrink: 0;
  height: 32px;
  justify-content: center;
  width: 32px;

  .record-icon-img {
    filter: brightness(0) saturate(100%) invert(15%) sepia(100%) saturate(2000%) hue-rotate(220deg) brightness(0.8)
      contrast(1.2);
    height: 16px;
    object-fit: contain;
    width: 16px;

    // 限行图标（第5个）保持原色
    &[alt*='限行'] {
      filter: none;
    }
  }
}

.record-content {
  flex: 1;
  min-width: 0;
}

.record-title {
  color: #323233;
  font-size: 14px;
  font-weight: 500;
  margin-bottom: 4px;
}

.record-location {
  color: #969799;
  font-size: 12px;
}

.record-status {
  margin-left: 8px;
}

.record-time {
  color: #969799;
  flex-shrink: 0;
  font-size: 12px;
}

// 分页组件
.pagination-wrapper {
  border-top: 1px solid #f0f0f0;
  display: flex;
  justify-content: center;
  margin-top: 16px;
  padding-top: 16px;

  .pagination {
    align-items: center;
    display: flex;
    gap: 12px;

    .page-info {
      color: #646566;
      font-size: 14px;
      min-width: 60px;
      text-align: center;
    }
  }
}

// 底部按钮
.bottom-actions {
  background: #fff;
  border-top: 1px solid #ebedf0;
  bottom: 0;
  display: flex;
  gap: 12px;
  left: 0;
  padding: 16px;
  position: fixed;
  right: 0;

  .mz-button {
    flex: 1;
  }
}
</style>
