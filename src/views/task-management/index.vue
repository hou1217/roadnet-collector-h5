<template>
  <div class="task-management">
    <!-- 导航栏 -->
    <mz-nav-bar title="测试任务管理" left-arrow @click-left="onClickLeft"> </mz-nav-bar>

    <!-- 顶部搜索 + 标签页 + 筛选 -->
    <div class="top-bar">
      <div class="search-wrap">
        <mz-search v-model="searchForm.keyword" placeholder="搜索" clearable />
      </div>
      <div class="tabs-wrap">
        <div
          v-for="tab in tabs"
          :key="tab.value"
          class="tab-item"
          :class="{ active: activeTab === tab.value }"
          @click="changeTab(tab.value)"
        >
          {{ tab.label }}
        </div>
      </div>
      <div class="filters-wrap">
        <div class="filter-chip" @click="showDatePicker = true">
          <span>时间筛选</span>
          <mz-icon name="arrow-down" />
        </div>
        <div class="filter-chip" @click="showStatusPicker = true">
          <span>类型</span>
          <mz-icon name="arrow-down" />
        </div>
      </div>
    </div>

    <!-- 任务统计（精简为顶部标签数字） -->

    <!-- 任务列表 -->
    <mz-card class="task-list-card">
      <template #desc>
        <div class="task-list">
          <mz-list v-model:loading="loading" :finished="finished" finished-text="没有更多了" @load="loadMore">
            <div v-for="task in filteredTasks" :key="task.id" class="task-item">
              <div class="task-title-row">
                <div class="task-title">{{ task.taskName }}</div>
                <mz-tag :type="getStatusType(task.status)" size="medium">{{ getStatusText(task.status) }}</mz-tag>
              </div>
              <div class="task-row">
                <span class="label">采集时间：</span><span class="value">{{ task.collectTime }}</span>
              </div>
              <div class="task-row">
                <span class="label">测试路段：</span><span class="value">{{ task.roadSection }}</span>
              </div>
              <div class="task-row numbers">
                <div>
                  <span class="label">测试里程：</span><span class="value">{{ task.mileage }}</span>
                </div>
                <div>
                  <span class="label">整体用时：</span><span class="value">{{ task.duration }}</span>
                </div>
              </div>
              <div class="footer-left">
                <span class="task-id">{{ task.taskNo }}</span>
                <span class="task-date">{{ task.createTime }}</span>
              </div>
              <div class="task-footer">
                <mz-button type="danger" size="small" plain @click.stop="deleteTask(task)">删除</mz-button>
                <mz-button
                  v-if="task.status === 'completed'"
                  type="primary"
                  size="small"
                  @click.stop="viewReport(task)"
                >
                  评价
                </mz-button>
                <mz-button v-else type="primary" size="small" @click.stop="viewTask(task)">查看</mz-button>
              </div>
            </div>
          </mz-list>
        </div>
      </template>
    </mz-card>

    <!-- 浮动新增按钮 -->
    <div class="fab" @click="createTask">
      <mz-icon name="plus" />
    </div>

    <!-- 状态选择器 -->
    <mz-popup v-model:show="showStatusPicker" position="bottom">
      <mz-picker :columns="statusOptions" @confirm="onStatusConfirm" @cancel="showStatusPicker = false" />
    </mz-popup>

    <!-- 日期选择器 -->
    <mz-popup v-model:show="showDatePicker" position="bottom">
      <mz-datetime-picker
        type="date"
        :min-date="minDate"
        :max-date="maxDate"
        @confirm="onDateConfirm"
        @cancel="showDatePicker = false"
      />
    </mz-popup>

    <!-- 新建任务弹窗 -->
    <mz-dialog v-model:show="showCreateDialog" title="新建任务" :show-cancel-button="true" @confirm="confirmCreateTask">
      <div class="create-form">
        <mz-field v-model="createForm.taskName" label="任务名称" placeholder="请输入任务名称" required />
        <mz-field v-model="createForm.routeName" label="线路名称" placeholder="请输入线路名称" required />
        <mz-field v-model="createForm.driverName" label="司机姓名" placeholder="请输入司机姓名" required />
        <mz-field
          v-model="createForm.description"
          label="任务描述"
          type="textarea"
          placeholder="请输入任务描述"
          rows="3"
        />
      </div>
    </mz-dialog>
  </div>
</template>

<script setup lang="ts">
import { ref, reactive, onMounted, computed } from 'vue'
import { Toast, Dialog } from '@zto/mzui'
import { getTaskList } from '@/api/roadnet'
import { goBack } from '../test-collection'

// 响应式数据
const loading = ref(false)
const finished = ref(false)
const showStatusPicker = ref(false)
const showDatePicker = ref(false)
const showCreateDialog = ref(false)

const onClickLeft = () => {
  goBack()
}

// 搜索与筛选
const searchForm = reactive({
  keyword: '',
  status: '',
  dateRange: '',
})

const tabs = [
  { label: `全部 ` as any, value: 'all' },
  { label: `测试中 ` as any, value: 'running' },
  { label: `测试完 ` as any, value: 'completed' },
  // { label: '已评价', value: 'reviewed' },
]

const activeTab = ref('all')

// 创建任务表单
const createForm = reactive({
  taskName: '',
  routeName: '',
  driverName: '',
  description: '',
})

// 统计数据
const statistics = reactive({
  total: 156,
  running: 23,
  completed: 98,
  pending: 35,
})

// 状态选项
const statusOptions = [
  { text: '全部', value: '' },
  { text: '待开始', value: 'pending' },
  { text: '进行中', value: 'running' },
  { text: '已完成', value: 'completed' },
  { text: '已暂停', value: 'paused' },
]

// 任务列表
const taskList = ref([
  {
    id: 1,
    taskName: '潍坊-无锡班车线路测试任务',
    routeName: '潍坊-无锡',
    status: 'running',
    progress: 65,
    createTime: '2024-12-31 16:11',
    collectTime: '2024-12-31 03:30:25',
    roadSection: '长深高速整体路段/京沪高速江苏段',
    mileage: '655.5km',
    duration: '10:30',
    taskNo: '5241230083721001',
  },
  {
    id: 2,
    taskName: '合肥-温州高速测试任务',
    routeName: '合肥-温州',
    status: 'completed',
    progress: 100,
    createTime: '2024-12-31 13:17',
    collectTime: '2024-12-31 01:00:25',
    roadSection: '沈海高速整体路段/京沪高速江苏段',
    mileage: '649.0km',
    duration: '09:30',
    taskNo: '5241230084684002',
  },
  {
    id: 3,
    taskName: '上海-北京干线测试任务',
    routeName: '上海-北京',
    status: 'pending',
    progress: 0,
    createTime: '2024-12-30 18:02',
    collectTime: '2024-12-30 11:12:00',
    roadSection: '京沪高速整体路段',
    mileage: '537.05km',
    duration: '08:25',
    taskNo: '5241230085231001',
  },
  {
    id: 4,
    taskName: '广州-深圳城际测试任务',
    routeName: '广州-深圳',
    status: 'paused',
    progress: 45,
    createTime: '2024-12-29 14:45',
    collectTime: '2024-12-29 08:20:00',
    roadSection: '南光高速整体路段',
    mileage: '212.3km',
    duration: '03:40',
    taskNo: '5241230076543001',
  },
])

const filteredTasks = computed(() => {
  const byTab = activeTab.value === 'all' ? taskList.value : taskList.value.filter((t) => t.status === activeTab.value)
  const byKeyword = searchForm.keyword
    ? byTab.filter((t) => t.taskName.includes(searchForm.keyword) || t.routeName.includes(searchForm.keyword))
    : byTab
  return byKeyword
})

// 日期范围
const minDate = new Date(2020, 0, 1)
const maxDate = new Date()

// 方法
// 顶部搜索直接驱动计算属性过滤，无需显式触发

// const resetSearch = () => {
//   Object.assign(searchForm, { keyword: '', status: '', dateRange: '' })
// }

const changeTab = (value: string) => {
  activeTab.value = value
}

const loadMore = () => {
  // 模拟加载更多数据
  setTimeout(() => {
    finished.value = true
    loading.value = false
  }, 1000)
}

// 预留：下拉刷新（当前未使用）
// const refreshList = () => {
//   loading.value = true
//   finished.value = false
//   loadMore()
// }

const createTask = () => {
  showCreateDialog.value = true
}

const confirmCreateTask = () => {
  if (!createForm.taskName || !createForm.routeName) {
    Toast('请填写必填项')
    return
  }

  // 模拟创建任务
  const newTask = {
    id: Date.now(),
    taskName: createForm.taskName,
    routeName: createForm.routeName,
    status: 'pending',
    progress: 0,
    createTime: new Date().toLocaleString(),
    collectTime: new Date().toLocaleString(),
    roadSection: createForm.routeName,
    mileage: '0km',
    duration: '00:00',
    taskNo: String(Date.now()).slice(0, 13),
  }

  taskList.value.unshift(newTask)
  statistics.total++
  statistics.pending++

  // 重置表单
  Object.assign(createForm, {
    taskName: '',
    routeName: '',
    driverName: '',
    description: '',
  })

  showCreateDialog.value = false
  Toast('任务创建成功')
}

const viewTask = (task: any) => {
  console.log('查看任务：', task)
  Toast('查看任务功能待实现')
}

// start/pause/resume 暂不在新卡片中展示，先移除具体调用

// const pauseTask = (task: any) => {}

// const resumeTask = (task: any) => {}

const viewReport = (task: any) => {
  console.log('查看报告：', task)
  Toast('查看报告功能待实现')
}

// const editTask = (task: any) => {
//   console.log('编辑任务：', task)
//   Toast('编辑功能待实现')
// }

const deleteTask = (task: any) => {
  Dialog({
    title: '确认删除',
    message: `确定要删除任务"${task.taskName}"吗？此操作不可恢复。`,
  }).then(() => {
    const index = taskList.value.findIndex((t: any) => t.id === task.id)
    if (index > -1) {
      taskList.value.splice(index, 1)
      statistics.total--
      if (task.status === 'running') statistics.running--
      else if (task.status === 'completed') statistics.completed--
      else if (task.status === 'pending') statistics.pending--
      Toast('任务已删除')
    }
  })
}

const onStatusConfirm = (value: any) => {
  searchForm.status = value.text
  showStatusPicker.value = false
}

const onDateConfirm = (value: any) => {
  searchForm.dateRange = value.toLocaleDateString()
  showDatePicker.value = false
}

type TagType = 'default' | 'primary' | 'success' | 'warning' | 'danger'
const getStatusType = (status: string): TagType => {
  const statusMap: Record<string, TagType> = {
    pending: 'default',
    running: 'primary',
    completed: 'success',
    paused: 'warning',
  }
  return statusMap[status] || 'default'
}

const getStatusText = (status: string) => {
  const statusMap: Record<string, string> = {
    pending: '待开始',
    running: '进行中',
    completed: '已完成',
    paused: '已暂停',
  }
  return statusMap[status] || '未知'
}

// 生命周期
onMounted(() => {
  console.log('任务管理页面已加载')
  // 初始加载任务列表
  getTaskList().then((res) => {
    console.debug('任务列表已加载', res)
    taskList.value = res.list || []
  })
})
</script>

<style lang="scss" scoped>
.task-management {
  background: #f7f8fa;
  min-height: 100vh;
  // padding: 16px;
}

.page-header {
  align-items: center;
  display: flex;
  justify-content: space-between;
  margin-bottom: 20px;

  .page-title {
    color: #323233;
    font-size: 24px;
    font-weight: 600;
    margin: 0;
  }

  .header-actions {
    display: flex;
    gap: 12px;
  }
}

.top-bar {
  margin-bottom: 12px;
  margin-top: 8px;
  .search-wrap {
    margin-bottom: 8px;
  }

  .tabs-wrap {
    display: flex;
    gap: 16px;
    overflow-x: auto;
    padding: 8px 16px;

    .tab-item {
      color: #646566;
      font-size: 14px;
      padding: 4px 6px;
      white-space: nowrap;

      &.active {
        color: #1989fa;
        font-weight: 600;
      }
    }
  }

  .filters-wrap {
    background-color: #fff;
    display: flex;
    gap: 12px;
    margin-top: 4px;
    padding: 16px;

    .filter-chip {
      align-items: center;
      background: #f2f3f5;
      border-radius: 10px;
      color: #323233;
      display: inline-flex;
      font-size: 14px;
      gap: 4px;
      padding: 8px 10px;
    }
  }
}

.stats-cards {
  display: none;
}

.task-list-card {
  background: none;
  // border-radius: 12px;
  // margin: 16px;
  margin-bottom: 80px;

  .list-header {
    align-items: center;
    display: flex;
    justify-content: space-between;

    .list-title {
      color: #323233;
      font-size: 16px;
      font-weight: 600;
    }

    .list-actions {
      display: flex;
      gap: 8px;
    }
  }

  .task-list {
    .task-item {
      background-color: #fff;
      border: 1px solid #f2f3f5;
      border-radius: 12px;
      margin-bottom: 12px;
      padding: 14px;
      transition: all 0.2s;

      &:hover {
        border-color: #1989fa;
        box-shadow: 0 2px 8px rgba(25, 137, 250, 0.1);
      }

      .task-title-row {
        align-items: center;
        display: flex;
        justify-content: space-between;
        margin-bottom: 10px;

        .task-title {
          color: #323233;
          font-size: 16px;
          font-weight: 600;
        }
      }

      .task-row {
        color: #323233;
        display: block;
        font-size: 14px;
        margin: 6px 0;

        .label {
          color: #646566;
        }
        .value {
          color: #323233;
        }

        &.numbers {
          color: #323233;
          display: flex;
          justify-content: space-between;
        }
      }
      .footer-left {
        color: #969799;
        display: flex;
        font-size: 12px;
        gap: 12px;
      }

      .task-footer {
        align-items: center;
        border-top: 1px dashed #ebedf0;
        display: flex;
        gap: 10px;
        justify-content: flex-end;
        margin-top: 10px;
        padding-top: 10px;
      }
    }
  }
}

.fab {
  align-items: center;
  background: #1989fa;
  border-radius: 50%;
  bottom: 80px;
  box-shadow: 0 6px 16px rgba(25, 137, 250, 0.3);
  color: #fff;
  display: flex;
  height: 56px;
  justify-content: center;
  position: fixed;
  right: 20px;
  width: 56px;
  z-index: 10;
}

.create-form {
  padding: 16px 0;

  .mz-field {
    margin-bottom: 16px;
  }
}
</style>
