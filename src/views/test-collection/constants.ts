import icon01 from '@/assets/svg/icon01.svg'
import icon02 from '@/assets/svg/icon02.svg'
import icon03 from '@/assets/svg/icon03.svg'
import icon04 from '@/assets/svg/icon04.svg'
import icon05 from '@/assets/svg/icon05.svg'
import icon06 from '@/assets/svg/icon06.svg'
import type { FilterOption } from './types'

// 筛选选项配置
export const FILTER_OPTIONS: FilterOption[] = [
  { type: 1, text: '限速', value: '限速', icon: icon01 },
  { type: 2, text: '限重', value: '限重', icon: icon02 },
  { type: 3, text: '限高', value: '限高', icon: icon03 },
  { type: 4, text: '限宽', value: '限宽', icon: icon04 },
  { type: 5, text: '禁行', value: '禁行', icon: icon05 },
  { type: 6, text: '施工', value: '施工', icon: icon06 },
]

// 分页配置
export const PAGE_SIZE = 10

// 默认图标
export const DEFAULT_ICON = icon01

// 状态项配置
export const STATUS_ITEMS_CONFIG = [
  { key: 'speed', label: '当前速度' },
  { key: 'accuracy', label: '定位精度' },
  { key: 'mileage', label: '测试里程' },
  { key: 'remaining', label: '剩余里程' },
  { key: 'points', label: '采集点位' },
  { key: 'completion', label: '预计完成' },
]

// 任务项配置
export const TASK_ITEMS_CONFIG = [
  { key: 'startSite', label: '起始站点' },
  { key: 'endSite', label: '终点站点' },
  { key: 'roadLevel', label: '道路等级' },
  { key: 'lanes', label: '车道数' },
]
