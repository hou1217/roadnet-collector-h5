import { defineStore } from '@zto/zmi'

export const useStore = defineStore('example', {
  state: () => ({
    count: 0,
  }),

  actions: {
    increment() {
      this.count++
    },
  },
})
