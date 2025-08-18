import { Env } from '@zto/zmi'

export interface Property {
  readonly frontDomain: string[] // 前端域名，仅使用统一域名时配置为[]即可，使用独立域名时必须配置，详细配置规则参见 https://framework.dev.ztosys.com/zmi/#/zh-cn/env?id=frontdomain
  readonly serve: string // 后端服务域名
}

const envObj: Record<Env, Property> = {
  // 生产
  PROD: {
    frontDomain: ['https://roadnet-h5.office.ztosys.com'],
    serve: '',
  },
  // 预发
  PRE: {
    frontDomain: ['https://roadnet-h5.pre.ztosys.com'],
    serve: '',
  },
  // 集成测试
  SIT: {
    frontDomain: [],
    serve: '',
  },
  // 测试
  TEST: {
    frontDomain: ['http://roadnet-h5.test.ztosys.com'],
    serve: '',
  },
  // 开发
  DEV: {
    frontDomain: ['http://localhost:8080', 'http://localhost:8081'],
    serve: '',
  },
}

export default envObj
