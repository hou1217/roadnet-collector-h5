import { getToken } from '@/api/common'

export async function fetchAccessToken(code: string) {
  const redirectUrl = encodeURIComponent(window.location.href)
  const res = await getToken({ code, redirectUrl })
  if (res.data) {
    localStorage.setItem('accessToken', String(res.data.access_token))
    localStorage.setItem('expiredTime', String(res.data.expired_time))
    localStorage.setItem('refreshToken', String(res.data.refresh_token))
  }
}
