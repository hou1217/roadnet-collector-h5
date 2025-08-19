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
        <div class="filter-item" :class="{ active: activeFilter === 'speed' }" @click="setActiveFilter('speed')">
          <img src="@/assets/img/icon01.png" alt="限速" class="filter-icon" />
          <span>限速</span>
        </div>
        <div class="filter-item" :class="{ active: activeFilter === 'weight' }" @click="setActiveFilter('weight')">
          <img src="@/assets/img/icon02.png" alt="限重" class="filter-icon" />
          <span>限重</span>
        </div>
        <div class="filter-item" :class="{ active: activeFilter === 'height' }" @click="setActiveFilter('height')">
          <img src="@/assets/img/icon03.png" alt="限高" class="filter-icon" />
          <span>限高</span>
        </div>
        <div class="filter-item" :class="{ active: activeFilter === 'width' }" @click="setActiveFilter('width')">
          <img src="@/assets/img/icon04.png" alt="限宽" class="filter-icon" />
          <span>限宽</span>
        </div>
        <div class="filter-item" :class="{ active: activeFilter === 'restrict' }" @click="setActiveFilter('restrict')">
          <img src="@/assets/img/icon05.png" alt="限行" class="filter-icon" />
          <span>限行</span>
        </div>
        <div
          class="filter-item"
          :class="{ active: activeFilter === 'construction' }"
          @click="setActiveFilter('construction')"
        >
          <img src="@/assets/img/icon06.png" alt="修路" class="filter-icon" />
          <span>修路</span>
        </div>
      </div>

      <!-- 采集状态 -->
      <div class="status-section">
        <div class="status-header">
          <h3>采集状态</h3>
          <div class="status-indicators">
            <mz-tag type="primary" size="medium">GPS正常</mz-tag>
            <mz-tag type="success" size="medium">进行中</mz-tag>
          </div>
        </div>
        <div class="status-grid">
          <div class="status-item">
            <span class="label">当前速度:</span>
            <span class="value">86km/h</span>
          </div>
          <div class="status-item">
            <span class="label">定位精度:</span>
            <span class="value">± 2m</span>
          </div>
          <div class="status-item">
            <span class="label">测试里程:</span>
            <span class="value">126.5km</span>
          </div>
          <div class="status-item">
            <span class="label">剩余里程:</span>
            <span class="value">100km</span>
          </div>
          <div class="status-item">
            <span class="label">采集点位:</span>
            <span class="value">32个</span>
          </div>
          <div class="status-item">
            <span class="label">预计完成:</span>
            <span class="value">16:30</span>
          </div>
        </div>

        <!-- 当前任务信息 -->
        <div class="task-section">
          <h3>当前任务信息【潍坊-无锡】-5241230083721001</h3>
          <div class="task-info">
            <div class="task-item">
              <span class="label">起始站点:</span>
              <span class="value">潍坊</span>
            </div>
            <div class="task-item">
              <span class="label">终点站点:</span>
              <span class="value">无锡</span>
            </div>
            <div class="task-item">
              <span class="label">道路等级:</span>
              <span class="value">高速公路</span>
            </div>
            <div class="task-item">
              <span class="label">车道数:</span>
              <span class="value">2;6</span>
            </div>
          </div>
        </div>
      </div>

      <!-- 采集记录 -->
      <div class="record-section">
        <div class="record-header">
          <h3>采集记录</h3>
          <mz-dropdown-menu>
            <mz-dropdown-item v-model="recordFilter" :options="recordOptions" />
          </mz-dropdown-menu>
        </div>
        <div class="record-list">
          <div v-for="record in filteredRecords" :key="record.id" class="record-item">
            <div class="record-icon">
              <img :src="record.iconSrc" :alt="record.title" class="record-icon-img" />
            </div>
            <div class="record-content">
              <div class="record-title">
                {{ record.title
                }}<span class="record-status"
                  ><mz-tag :type="record.statusType" size="small">{{ record.status }}</mz-tag></span
                >
              </div>
              <div class="record-location">{{ record.location }}</div>
            </div>
            <div class="record-status"></div>
            <div class="record-time">{{ record.time }}</div>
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
import { ref, computed, onMounted, nextTick } from 'vue'
import { getRouter } from '@zto/zmi'
import { Toast } from '@zto/mzui'
import ZMap from '@zto-maps/ZMap-X/dist/ZMap'

// 定义组件名称
defineOptions({
  name: 'TestCollection',
})

const mapIsLoad = ref(false)

// 响应式数据
const activeFilter = ref('speed')
const recordFilter = ref('all')

// 记录筛选选项
const recordOptions = [
  { text: '全部', value: 'all' },
  { text: '限速标牌', value: 'speed' },
  { text: '测速点位', value: 'speed-point' },
  { text: '施工警示', value: 'construction' },
]

// 采集记录数据
const records = ref([
  {
    id: 1,
    title: '限速标牌 80km/h',
    location: 'K268+500',
    status: '已验证',
    statusType: 'success' as const,
    time: '14:28',
    iconSrc: '/src/assets/img/icon07.png',
    type: 'speed',
  },
  {
    id: 2,
    title: '测速点位',
    location: 'K268+800',
    status: '待复核',
    statusType: 'warning' as const,
    time: '14:25',
    iconSrc: '/src/assets/img/icon08.png',
    type: 'speed-point',
  },
  {
    id: 3,
    title: '施工警示牌',
    location: 'K266+200',
    status: '已验证',
    statusType: 'success' as const,
    time: '14:20',
    iconSrc: '/src/assets/img/icon09.png',
    type: 'construction',
  },
])

// 计算属性：筛选后的记录
const filteredRecords = computed(() => {
  if (recordFilter.value === 'all') {
    return records.value
  }
  return records.value.filter((record) => record.type === recordFilter.value)
})

// 地图初始化方法需先定义，避免“initMap was used before it was defined”问题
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

// 生命周期钩子
onMounted(() => {
  // 延迟初始化地图，确保DOM已经渲染
  nextTick(() => {
    initMap()
  })
})

// 方法
const onClickLeft = () => {
  const router = getRouter()
  router.back()
}

const onClickClose = () => {
  Toast('关闭页面')
}

const setActiveFilter = (filter: string) => {
  activeFilter.value = filter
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

onMounted(() => {
  initMap()
})
</script>

<style lang="scss" scoped>
.test-collection {
  background-color: #f7f8fa;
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
  border-radius: 8px;
  padding: 10px 8px 8px;
}

// 功能筛选
.filter-section {
  display: flex;
  gap: 8px;
  justify-content: space-between;
}

.filter-item {
  align-items: center;
  background: #fff;
  border-radius: 8px;
  cursor: pointer;
  display: flex;
  flex: 1;
  flex-direction: column;
  gap: 4px;
  height: 48px;
  justify-content: center;
  transition: all 0.3s;

  .filter-icon {
    height: 20px;
    object-fit: contain;
    width: 20px;
  }

  span {
    color: #303133;
    font-size: 12px;
  }

  &.active {
    background: #fafafa;
    span {
      color: #000;
    }
  }
}

// 采集状态
.status-section {
  background: #fff;
  border-radius: 8px;
  margin: 8px 0 10px;
  padding: 16px 10px;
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
  gap: 10px 40px;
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
    font-size: 15px;
    margin: 0 0 16px;
  }
}

.task-info {
  background-color: #f5f6fa;
  border-radius: 8px;
  display: grid;
  gap: 12px 40px;
  grid-template-columns: 1fr 1fr;
  padding: 16px;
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
  border-radius: 8px;
  margin: 8px 0 10px;
  padding: 10px 16px 16px;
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
  gap: 12px;
}

.record-item {
  align-items: center;
  background: #fff;
  border-bottom: 1px solid #f0f0f0;
  display: flex;
  gap: 12px;
  padding: 16px 0;

  &:last-child {
    border-bottom: none;
  }
}

.record-icon {
  align-items: center;
  background: #e8f4fd;
  border-radius: 6px;
  display: flex;
  flex-shrink: 0;
  height: 32px;
  justify-content: center;
  width: 32px;

  .record-icon-img {
    height: 16px;
    object-fit: contain;
    width: 16px;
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
