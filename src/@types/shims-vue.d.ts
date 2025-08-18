// TODO: vue3导入模块
// import Vue from 'vue'
// declare module '*.vue' {
//   export default Vue
// }

declare module '*.vue' {
  const component: any
  export default component
}

declare module '*.png'
declare module '*.jpg'
declare module '*.svg'
