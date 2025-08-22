import { getEnv } from '@zto/zmi'
import { Toast } from '@zto/mzui'
import { refreshToken } from '@/api/common'
import { getUrlWithOnlyId } from './auth'

/**
 * 接口错误回调
 * @param message 错误信息
 * @description 正式环境建议使用 $message 组件进行用户提示，当前阶段使用 console 便于开发调试
 */
const errorCallBack = (message: string): void => {
  // TODO: 替换为 mzui $message 组件，参考 .zcontext/common/mzui/message.md
  // import { $message } from '@zto/mzui'
  // $message.error(message || '接口传参错误')
  console.log(message || '接口传参错误')
}

let isRedirecting = false
// 跳转一账通登录页
export function redirectLogin() {
  if (isRedirecting) return
  isRedirecting = true
  const authUrl = `${getEnv().authServe}`
  const redirectUrl = encodeURIComponent(getUrlWithOnlyId())
  const loginUrl = `${authUrl}?app_id=${getEnv().appId}&redirect_url=${redirectUrl}`
  location.href = loginUrl
}

function buildUrl(path: string, data: any, method: string): string {
  let url = path

  if (method.toLowerCase() === 'get' && data) {
    // eslint-disable-next-line @typescript-eslint/no-unsafe-argument
    Object.keys(data).forEach((item) => {
      if (data[item] === undefined) {
        data[item] = ''
      }
    })
    const params = new URLSearchParams(
      // eslint-disable-next-line @typescript-eslint/no-unsafe-argument
      Object.keys(data).reduce(
        (acc, key) => {
          acc[key] = data[key] !== undefined && data[key] !== null ? String(data[key]) : ''
          return acc
        },
        {} as Record<string, string>,
      ),
    ).toString()
    url += `${url.includes('?') ? '&' : '?'}${params}`
  }
  return url
}

function isValidRequest(method: string, path: string, data: any, config: any, type: string): boolean {
  return (
    typeof method === 'string' &&
    ['get', 'post', 'delete', 'put'].includes(method) &&
    typeof path === 'string' &&
    (data === undefined || typeof data === 'object') &&
    typeof config === 'object' &&
    typeof type === 'string'
  )
}
// 检查并刷新token
let isRefreshing = false
async function checkAndRefreshToken() {
  const expiredTime = localStorage.getItem('expiredTime')
  const refreshTokenStr = localStorage.getItem('refreshToken')
  if (expiredTime && refreshTokenStr) {
    const now = new Date().getTime()
    const expired = new Date(expiredTime).getTime()
    if (now > expired && !isRefreshing) {
      isRefreshing = true
      try {
        const res = await refreshToken({ refreshToken: refreshTokenStr })
        if (res.data) {
          localStorage.setItem('accessToken', String(res.data.access_token))
          localStorage.setItem('expiredTime', String(res.data.expired_time))
          localStorage.setItem('refreshToken', String(res.data.refresh_token))
        }
      } catch (error) {
        console.error('Failed to refresh token', error)
        // redirectLogin()
      } finally {
        isRefreshing = false
      }
    }
  }
}

async function request(method: string, path: string, data: any, config = {}, type = 'json', timeout = 20000) {
  if (!isValidRequest(method, path, data, config, type)) {
    errorCallBack('Invalid request parameters')
    return
  }

  await checkAndRefreshToken()

  function buildInitConfig(method: string, data: any, config: any, signal: AbortSignal, type: string) {
    const headers: HeadersInit = {
      'Content-Type': type === 'json' ? 'application/json' : 'application/json',
      'x-iam-token': localStorage.getItem('accessToken') || '',
      ...config.headers,
      // 'x-dubbo-tag': 'ztdtkfptv1776fat'
    }
    const body = method.toLowerCase() !== 'get' ? JSON.stringify(data) : undefined

    return {
      method,
      headers,
      signal,
      body,
      ...config,
    }
  }

  async function handleResponse(response: Response) {
    if (!response.ok) {
      throw new Error('Network response was not ok')
    }

    const res = await response.json()
    const statusCode = res?.statusCode
    const status = res?.status
    const message = res?.message || ''
    if (statusCode === 'S208' && !status) {
      if (message === 'Token不能为空') {
        redirectLogin()
      } else {
        Toast(message as string)
      }
    }

    return res
  }

  const controller = new AbortController()
  const url = buildUrl(path, data, method)
  const initConfig: any = buildInitConfig(method, data, config, controller.signal, type)
  const id = setTimeout(() => controller.abort(), timeout)

  try {
    const response = await fetch(url, initConfig as RequestInit)
    clearTimeout(id)
    const res = await handleResponse(response)
    return res.result
  } catch (error) {
    errorCallBack('Something went wrong on API server!')
    throw new Error('Something went wrong on API server!')
  }
}

export function get(path: string, params?: any, options: any = { type: 'json' }) {
  const config = options.config || {}
  const type: string = typeof options.type === 'string' ? options.type : 'json'
  const timeout: number = typeof options.timeout === 'number' ? options.timeout : 20000
  return request('get', path, params, config as Record<string, unknown>, type, timeout)
}

export function post(path: string, params?: any, options: any = { type: 'json' }) {
  const config = options.config || {}
  const type: string = typeof options.type === 'string' ? options.type : 'json'
  const timeout: number = typeof options.timeout === 'number' ? options.timeout : 20000
  return request('post', path, params, config as Record<string, unknown>, type, timeout)
}
