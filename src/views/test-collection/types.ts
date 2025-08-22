// 任务信息接口
export interface TaskInfo {
  code?: string // 任务批次号
  avgSpeed?: string // 当前速度
  location?: string // 定位精度
  mileage?: string // 测试里程
  testPoint?: string // 采集点位
  rightNum?: string // 正确点数
  taskName?: string // 任务名称
  startSite?: string // 起点
  endSite?: string // 终点
  roadLevel?: string // 道路等级
  lanes?: string // 车道数
  collectLimitSpeed?: string // 限速区域
  collectLimitWeight?: string // 限重区域
  collectLimitHeight?: string // 限高区域
  collectLimitWide?: string // 限宽区域
  collectLimitNoPass?: string // 禁止货车通行
  collectLimitConstruction?: string // 施工区域
  reviewNum?: string // 待复核数
  errorNum?: string // 异常点位数
  totalSection?: string // 总路段数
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
