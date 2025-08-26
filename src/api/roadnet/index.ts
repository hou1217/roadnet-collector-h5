import { getEnv } from '@zto/zmi'
import { get, post } from '@/utils/fetch'

export const getTaskList = async (params?: any) => {
  const res = await get(`${getEnv().serve}/collect/task/page`, { ...params })

  return res
}

export const getTaskById = async (params: any) => {
  const res = await get(`${getEnv().serve}/collect/task/queryById`, { ...params })
  return res
}

export const getCollectRecord = async (params: any) => {
  const res = await get(`${getEnv().serve}/collect/task/record`, { ...params })
  return res
}

export const getCollectTrend = async (params: any) => {
  const res = await get(`${getEnv().serve}/collect/trend`, { ...params })
  return res
}

export const postCollectRemark = async (params: any) => {
  const res = await post(`${getEnv().serve}/collect/remark`, { ...params })
  return res
}

// 删除任务
export const deleteCollectTask = async (params: any) => {
  const res = await get(`${getEnv().serve}/collect/delTask`, { ...params })
  return res
}
