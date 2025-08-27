import { Env } from '@zto/zmi'

export interface Property {
  readonly frontDomain: string[] // 前端域名，仅使用统一域名时配置为[]即可，使用独立域名时必须配置，详细配置规则参见 https://framework.dev.ztosys.com/zmi/#/zh-cn/env?id=frontdomain
  readonly serve: string
  readonly authServe?: string
  readonly appId?: string
}

const envObj: Record<Env, Property> = {
  // 生产
  PROD: {
    frontDomain: ['https://roadnet-h5.office.ztosys.com'],
    serve: 'https://zmap-openapi.gw.zt-express.com',
    authServe: 'https://iam-web.zto.com/oauth2',
    appId: 'zt-LFvAhpafJD9XOPkRp4zd',
  },
  // 预发
  PRE: {
    frontDomain: ['https://roadnet-h5.pre.ztosys.com'],
    serve: 'https://zmap-openapi.gw.zt-express.com',
    authServe: 'https://iam-web.zto.com/oauth2',
    appId: 'zt-LFvAhpafJD9XOPkRp4zd',
  },
  // 集成测试
  SIT: {
    frontDomain: [],
    serve: '',
  },
  // 测试
  TEST: {
    frontDomain: ['http://roadnet-h5.test.ztosys.com'],
    // serve: 'http://zmap-openapi.gw-test.ztosys.com',
    serve: 'https://zmap-openapi-test.zt-express.com',
    authServe: 'https://iam-web.test.ztosys.com/oauth2',
    appId: 'ztBq_Lfy-8uznd2idlPE-gK',
  },
  // 开发
  DEV: {
    frontDomain: ['http://localhost:8080', 'http://localhost:8081'],
    // serve: 'http://zmap-openapi.gw-test.ztosys.com',
    serve: 'https://zmap-openapi-test.zt-express.com',
    authServe: 'https://iam-web.test.ztosys.com/oauth2',
    appId: 'ztBq_Lfy-8uznd2idlPE-gK',
  },
}

export default envObj
