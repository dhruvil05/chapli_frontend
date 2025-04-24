import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react-swc'

// https://vite.dev/config/
export default defineConfig({
  plugins: [react()],
  esbuild: {
    jsx: 'automatic',
    jsxInject: `import React from 'react'`,
    include: ['**/*.js', '**/*.jsx']
  },
})
