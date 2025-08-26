module.exports = {
  root: true,
  env: {
    browser: true,
    node: true,
    es6: true, // 额外支持新的 ES6 全局变量
  },
  globals: {},
  extends: ['@zto/eslint-config-zto-vue3/ts-vue3'],
  ignorePatterns: ['.eslintrc.js'],
  rules: {
    'prettier/prettier': ['warn'],
    'no-debugger': process.env.NODE_ENV === 'production' ? 'error' : 'off',
    'no-console': 'off',
    'import/no-extraneous-dependencies': 'off',
    '@typescript-eslint/no-explicit-any': 'off',
        // 或者设置为警告
    '@typescript-eslint/no-unsafe-argument': 'warn'
  },
  parser: 'vue-eslint-parser',
  parserOptions: {
    parser: '@typescript-eslint/parser',
    sourceType: 'module',
    project: './tsconfig.json',
  },
  overrides: [
    {
      extends: ['plugin:@typescript-eslint/disable-type-checked'],
      files: ['./**/*.js'],
    },
  ],
}
