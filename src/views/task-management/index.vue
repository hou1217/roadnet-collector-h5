<!-- eslint-disable -->
<template>
  <div class="task-management">
    <!-- 导航栏 -->
    <mz-nav-bar title="测试任务管理" left-arrow @click-left="onClickLeft"> </mz-nav-bar>

    <!-- 顶部搜索 + 标签页 + 筛选 -->
    <div class="top-bar">
      <div class="search-wrap">
        <mz-search v-model="searchForm.keyword" placeholder="搜索" clearable @search="onSearch" />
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
        <!-- 重置按钮 -->
        <mz-button type="text" @click="onReset">重置</mz-button>
        <!-- <div class="filter-chip" @click="showStatusPicker = true">
          <span>类型</span>
          <mz-icon name="arrow-down" />
        </div> -->
      </div>
    </div>

    <!-- 任务统计（精简为顶部标签数字） -->

    <!-- 任务列表 -->
    <mz-card class="task-list-card">
      <template #desc>
        <div class="task-list">
          <mz-pull-refresh v-model="refreshing" @refresh="onRefresh">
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
                    <span class="label">整体用时：</span
                    ><span class="value">{{ handleTime(task.finishTime, task.collectTime) }}</span>
                  </div>
                </div>
                <div class="footer-left">
                  <span class="task-id">{{ task.code }}</span>
                  <span class="task-date">
                    <mz-icon name="underway-o" />
                    {{ task.finishTime }}
                  </span>
                </div>
                <div class="task-footer">
                  <mz-button type="danger" size="small" plain @click.stop="deleteTask(task)">删除</mz-button>
                  <mz-button v-if="task.status === 2" type="primary" size="small" plain @click.stop="viewReport(task)">
                    评价
                  </mz-button>
                  <mz-button type="primary" size="small" plain @click.stop="viewTask(task)">查看</mz-button>
                </div>
              </div>
            </mz-list>
          </mz-pull-refresh>
        </div>
      </template>
    </mz-card>

    <!-- 浮动新增按钮 -->
    <!-- <div class="fab" @click="createTask">
      <mz-icon name="plus" />
    </div> -->

    <!-- 状态选择器 -->
    <mz-popup v-model:show="showStatusPicker" position="bottom">
      <mz-picker :columns="statusOptions" @confirm="onStatusConfirm" @cancel="showStatusPicker = false" />
    </mz-popup>

    <!-- 日期选择器 -->
    <mz-calendar
      ref="calendarRef"
      v-model:show="showDatePicker"
      :min-date="minDate"
      :max-date="maxDate"
      type="range"
      @confirm="onConfirm"
    />
    <!-- <mz-popup v-model:show="showDatePicker" position="bottom">
      <mz-datetime-picker
        type="date"
        :min-date="minDate"
        :max-date="maxDate"
        @confirm="onDateConfirm"
        @cancel="showDatePicker = false"
      /></mz-popup> -->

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
// eslint-disable @typescript-eslint/no-unsafe-argument
import { ref, reactive, onMounted, computed } from 'vue'
import { useRouter } from 'vue-router'
import { Toast, Dialog } from '@zto/mzui'
import { getTaskList, deleteCollectTask } from '@/api/roadnet'
import { goBack } from '../test-collection'

// 响应式数据
const loading = ref(false)
const finished = ref(false)
const refreshing = ref(false)
const showStatusPicker = ref(false)
const showDatePicker = ref(false)
const showCreateDialog = ref(false)
const currentPage = ref(1)

const fieldValue = ref('')

// 搜索与筛选
const searchForm = reactive({
  keyword: '',
  status: 9,
  dateRange: [] as string[],
})

const formatDate = (date: Date | string, fmt: string) => {
  const d = new Date(date)
  const o: any = {
    'M+': d.getMonth() + 1, // 月份
    'd+': d.getDate(), // 日
    'H+': d.getHours(), // 小时
    'm+': d.getMinutes(), // 分
    's+': d.getSeconds(), // 秒
    'q+': Math.floor((d.getMonth() + 3) / 3), // 季度
    S: d.getMilliseconds(), // 毫秒
  }
  if (/(y+)/.test(fmt)) {
    fmt = fmt.replace(RegExp.$1, `${d.getFullYear()}`.substr(4 - RegExp.$1.length))
  }
  for (const k in o) {
    if (new RegExp(`(${k})`).test(fmt)) {
      fmt = fmt.replace(RegExp.$1, RegExp.$1.length === 1 ? o[k] : `00${o[k]}`.substr(`${o[k]}`.length))
    }
  }
  return fmt
}

// 任务列表
const taskList = ref([] as any)

// 添加 calendarRef 引用
const calendarRef = ref<any>(null)

const onSearch = () => {
  console.debug('搜索，关键词：', searchForm.keyword)
  // 重置分页
  currentPage.value = 1
  finished.value = false
  loading.value = true
  // 调接口获取数据
  getTaskList({
    currentPage: currentPage.value,
    pageSize: 10,
    taskName: searchForm.keyword,
    startTime: searchForm.dateRange ? searchForm.dateRange[0] : '',
    endTime: searchForm.dateRange ? searchForm.dateRange[1] : '',
  }).then((res) => {
    taskList.value = res.list
    // 加载状态结束
    loading.value = false
    if (res.hasNextPage) {
      currentPage.value += 1
    } else {
      finished.value = true
    }
  })
}

const onReset = () => {
  // 重置组件mz-calendar的显示
  calendarRef.value?.reset()
  searchForm.dateRange = []
  onSearch()
}

const onConfirm = (date: [string, string]) => {
  console.debug('日期选择器返回：', date)
  const [start, end] = date
  showDatePicker.value = false
  fieldValue.value = `${formatDate(start, 'yyyy-MM-dd HH:mm:ss')} - ${formatDate(end, 'yyyy-MM-dd HH:mm:ss')}`
  console.debug('fieldValue', fieldValue.value)

  // 触发搜索或筛选逻辑
  searchForm.dateRange = [formatDate(start, 'yyyy-MM-dd HH:mm:ss'), formatDate(end, 'yyyy-MM-dd HH:mm:ss')]
  console.debug('searchForm', searchForm)
  // 获取数据
  onSearch()
}

// const onCancel = () => {
//   showDatePicker.value = false
// }

const onClickLeft = () => {
  goBack()
}

const tabs = [
  { label: `全部`, value: 9 },
  { label: `测试中`, value: 1 },
  { label: `测试完`, value: 2 },
  // { label: '已评价', value: 'reviewed' },
]

const handleTime = (finishTime: string, collectTime: string) => {
  // 计算时间差（毫秒）
  const date1 = new Date(finishTime)
  const date2 = new Date(collectTime)
  const timeDiff = Math.abs(date1.getTime() - date2.getTime())

  // 转换为时:分:秒格式
  const seconds = Math.floor(timeDiff / 1000) % 60
  const minutes = Math.floor(timeDiff / (1000 * 60)) % 60
  const hours = Math.floor(timeDiff / (1000 * 60 * 60))

  // 格式化为 HH:mm:ss
  const formattedHours = String(hours).padStart(2, '0')
  const formattedMinutes = String(minutes).padStart(2, '0')
  const formattedSeconds = String(seconds).padStart(2, '0')

  return `${formattedHours}:${formattedMinutes}:${formattedSeconds}`
}

const activeTab = ref(9)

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

const filteredTasks = computed(() => {
  const byTab = activeTab.value === 9 ? taskList.value : taskList.value.filter((t) => t.status === activeTab.value)
  const byKeyword = searchForm.keyword
    ? byTab.filter((t) => t.taskName.includes(searchForm.keyword) || t.routeName.includes(searchForm.keyword))
    : byTab
  return byKeyword
})

// 日期范围
const minDate = new Date(2020, 0, 1)
const maxDate = new Date(2030, 11, 31)

// 方法
// 顶部搜索直接驱动计算属性过滤，无需显式触发

// const resetSearch = () => {
//   Object.assign(searchForm, { keyword: '', status: '', dateRange: '' })
// }

const changeTab = (value: number) => {
  activeTab.value = value
}

const loadMore = () => {
  console.debug('加载更多，当前页：', currentPage.value)
  // if (loading.value || finished.value) return
  // 调接口加载更多数据
  if (refreshing.value) {
    taskList.value = []
    refreshing.value = false
  }
  getTaskList({
    currentPage: currentPage.value,
    pageSize: 10,
    taskName: searchForm.keyword,
    startTime: searchForm.dateRange ? searchForm.dateRange[0] : '',
    endTime: searchForm.dateRange ? searchForm.dateRange[1] : '',
  }).then((res) => {
    if (res.list.length > 0) {
      taskList.value = [...taskList.value, ...res.list]
    }
    // 加载状态结束
    loading.value = false
    if (res.hasNextPage) {
      currentPage.value += 1
    } else {
      finished.value = true
    }
  })
}

// 下拉刷新
const onRefresh = () => {
  // 清空列表数据
  finished.value = false
  // 将 loading 设置为 true，表示处于加载状态
  loading.value = true
  // 重新加载数据
  currentPage.value = 1
  loadMore()
}

// const createTask = () => {
//   showCreateDialog.value = true
// }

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
    finishTime: new Date().toLocaleString(),
    collectTime: new Date().toLocaleString(),
    roadSection: createForm.routeName,
    mileage: '0km',
    duration: '00:00',
    code: String(Date.now()).slice(0, 13),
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

// 获取 router 实例
const router = useRouter()

const viewTask = (task: any) => {
  console.log('查看任务：', task)
  if (task.status === 1) {
    router.push({
      path: '/test-collection',
      query: {
        id: task.code,
      },
    })
  } else if (task.status === 2) {
    router.push({
      path: '/test-summary',
      query: {
        id: task.code,
      },
    })
  }
}

// start/pause/resume 暂不在新卡片中展示，先移除具体调用

// const pauseTask = (task: any) => {}

// const resumeTask = (task: any) => {}

const viewReport = (task: any) => {
  console.log('查看报告：', task)
  // 跳转到测试评价页面
  router.push({
    path: 'test-evaluation',
    query: {
      id: task.code,
    },
  })
}

// const editTask = (task: any) => {
//   console.log('编辑任务：', task)
//   Toast('编辑功能待实现')
// }†

const deleteTask = (task: any) => {
  Dialog.confirm({
    title: '确认删除',
    message: `确定要删除任务"${task.taskName}"吗？此操作不可恢复。`,
  })
    .then(() => {
      // 调接口删除任务
      deleteCollectTask({ batchNumber: task.code }).then(() => {
        Toast('删除成功')
        onRefresh()
      })
      // 从列表中移除任务
      // const index = taskList.value.findIndex((t: any) => t.id === task.id)
      // if (index > -1) {
      //   taskList.value.splice(index, 1)
      //   statistics.total--
      //   if (task.status === 'running') statistics.running--
      //   else if (task.status === 'completed') statistics.completed--
      //   else if (task.status === 'pending') statistics.pending--
      //   Toast('任务已删除')
      // }
    })
    .catch(() => {})
}

const onStatusConfirm = (value: any) => {
  searchForm.status = value.text
  showStatusPicker.value = false
}

// const onDateConfirm = (value: any) => {
//   searchForm.dateRange = value.toLocaleDateString()
//   showDatePicker.value = false
// }

type TagType = 'default' | 'primary' | 'success' | 'warning' | 'danger'
const getStatusType = (status: number): TagType => {
  const statusMap: Record<string, TagType> = {
    0: 'primary',
    1: 'default',
    2: 'success',
  }
  return statusMap[status] || 'default'
}

const getStatusText = (status: number) => {
  const statusMap: Record<string, string> = {
    0: '待开始',
    1: '测试中',
    2: '测试完',
  }
  return statusMap[status] || '未知'
}

// 生命周期
onMounted(() => {
  console.log('任务管理页面已加载')
  // 初始加载任务列表
  getTaskList({
    currentPage: currentPage.value,
    pageSize: 10,
  }).then((res) => {
    console.debug('任务列表已加载', res)
    loading.value = false
    taskList.value = res.list || []
    if (res.hasNextPage) {
      currentPage.value += 1
    } else {
      finished.value = true
    }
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
        .mz-tag {
          flex-shrink: 0;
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
        color: #333;
        display: flex;
        font-size: 12px;
        gap: 12px;
        justify-content: space-between;
        .task-date {
          align-items: center;
          display: inline-flex;
          vertical-align: middle;
          .van-icon {
            flex-shrink: 0;
            margin-right: 1px;
          }
        }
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
