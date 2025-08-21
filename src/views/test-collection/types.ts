// 任务信息接口
export interface TaskInfo {
  id?: string
  taskName?: string
  startSite?: string
  endSite?: string
  roadLevel?: string
  lanes?: string
  avgSpeed?: string
  mileage?: string
  testPoint?: string
}

// 采集记录接口
export interface RecordItem {
  id: string | number
  type: number
  collectResult: number
  collectTime: string
}

// 筛选选项接口
export interface FilterOption {
  type: number
  text: string
  value: string
  icon: string
}

// 状态项接口
export interface StatusItem {
  key: string
  label: string
  value: string | number
}

// 任务项接口
export interface TaskItem {
  key: string
  label: string
  value: string | number
}

// API 响应接口
export interface ApiResponse<T> {
  list?: T[]
  total?: number
  code?: number
  message?: string
}
