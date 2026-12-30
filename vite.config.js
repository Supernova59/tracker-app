import react from '@vitejs/plugin-react'
import { defineConfig } from 'vitest/config'
import pkg from './package.json' with { type: 'json' }

export default defineConfig({
  plugins: [react()],
  define: { __APP_VERSION__: JSON.stringify(process.env.APP_VERSION_NAME ?? pkg.version), __BUILT_AT__: JSON.stringify(new Date().toISOString()) },
  test: { include: ['tests/**/*.test.js'] },
})
