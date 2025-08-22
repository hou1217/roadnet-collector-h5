import { Toast } from '@zto/mzui'
import { getToken } from '@/api/common'

/**
 * 获取只包含 id 参数的 URL
 * @returns string 清理后的 URL
 */
export function getUrlWithOnlyId(): string {
  const url = new URL(window.location.href)
  const id = url.searchParams.get('id')

  // 清空所有参数
  url.search = ''

  // 只保留 id 参数
  if (id) {
    url.searchParams.set('id', id)
  }

  return url.toString()
}

/**
 * 获取访问令牌
 * @param code 授权码
 * @param redirectUrl 重定向URL，默认为当前页面URL
 * @returns Promise<boolean> 是否成功获取令牌
 */
export async function fetchAccessToken(code: string, redirectUrl?: string): Promise<boolean> {
  if (!code) {
    Toast('code 参数为空')
    return false
  }
  try {
    const currentRedirectUrl = redirectUrl || encodeURIComponent(getUrlWithOnlyId())
    const res = await getToken({ code, redirectUrl: currentRedirectUrl })

    if (res?.data) {
      const { access_token: accessToken, expired_time: expiredTime, refresh_token: refreshToken } = res.data

      // 验证必要字段
      if (!accessToken || !expiredTime || !refreshToken) {
        Toast('响应数据缺少必要字段')
        return false
      }

      // 存储令牌信息
      localStorage.setItem('accessToken', String(accessToken))
      localStorage.setItem('expiredTime', String(expiredTime))
      localStorage.setItem('refreshToken', String(refreshToken))

      Toast('令牌获取成功')

      window.history.replaceState({}, '', getUrlWithOnlyId())
      return true
    }

    Toast('响应数据为空')
    return false
  } catch (error) {
    Toast('获取令牌失败')
    return false
  }
}

/**
 * 处理访问令牌获取
 * @param code 授权码
 * @returns Promise<boolean> 是否成功获取令牌
 */
export async function handleTokenFetch(code: string): Promise<boolean> {
  if (!code) {
    Toast('code 参数为空')
    return false
  }

  try {
    const success = await fetchAccessToken(code)
    if (!success) {
      Toast('令牌获取失败')
      return false
    }

    return true
  } catch (error) {
    Toast('获取令牌异常')
    return false
  }
}
