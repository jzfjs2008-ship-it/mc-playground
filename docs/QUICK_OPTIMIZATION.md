# 立即优化实施指南

## 快速优化（30 分钟内完成）

### 1. 添加开发工具配置（5 分钟）

创建 `.prettierrc`:
```json
{
  "semi": false,
  "singleQuote": true,
  "tabWidth": 2,
  "trailingComma": "es5",
  "printWidth": 100
}
```

创建 `.eslintrc.cjs`:
```javascript
module.exports = {
  root: true,
  env: {
    browser: true,
    es2022: true,
    node: true
  },
  extends: [
    'eslint:recommended',
    'plugin:@typescript-eslint/recommended',
    'plugin:react/recommended',
    'plugin:react-hooks/recommended'
  ],
  parser: '@typescript-eslint/parser',
  parserOptions: {
    ecmaVersion: 'latest',
    sourceType: 'module',
    ecmaFeatures: {
      jsx: true
    }
  },
  plugins: ['@typescript-eslint', 'react', 'react-hooks'],
  rules: {
    'react/react-in-jsx-scope': 'off',
    'react/prop-types': 'off',
    '@typescript-eslint/no-unused-vars': ['error', { argsIgnorePattern: '^_' }],
    '@typescript-eslint/no-explicit-any': 'warn'
  },
  settings: {
    react: {
      version: 'detect'
    }
  }
}
```

### 2. 优化 electron.vite.config.ts（10 分钟）

```typescript
import { resolve } from 'path'
import { defineConfig, externalizeDepsPlugin } from 'electron-vite'
import react from '@vitejs/plugin-react'

export default defineConfig({
  main: {
    plugins: [externalizeDepsPlugin()],
    build: {
      rollupOptions: {
        output: {
          manualChunks: {
            'mcp-vendor': ['better-sqlite3', 'electron-store']
          }
        }
      }
    }
  },
  preload: {
    plugins: [externalizeDepsPlugin()]
  },
  renderer: {
    resolve: {
      alias: {
        '@renderer': resolve('src/renderer/src')
      }
    },
    plugins: [react()],
    build: {
      rollupOptions: {
        output: {
          manualChunks: {
            'react-vendor': ['react', 'react-dom', 'react-router-dom'],
            'state-vendor': ['zustand']
          }
        }
      },
      minify: 'terser',
      terserOptions: {
        compress: {
          drop_console: process.env.NODE_ENV === 'production',
          drop_debugger: true
        }
      }
    }
  }
})
```

### 3. 添加 package.json scripts（2 分钟）

```json
{
  "scripts": {
    "dev": "electron-vite dev",
    "build": "electron-vite build",
    "preview": "electron-vite preview",
    "start": "electron-vite preview",
    "typecheck": "tsc --noEmit",
    "lint": "eslint . --ext .ts,.tsx --fix",
    "format": "prettier --write \"**/*.{ts,tsx,json,md}\"",
    "test": "vitest",
    "test:ui": "vitest --ui",
    "prepare": "husky install"
  }
}
```

### 4. 优化 CSP 策略（3 分钟）

更新 `src/renderer/index.html`:
```html
<meta http-equiv="Content-Security-Policy" content="
  default-src 'self';
  script-src 'self';
  style-src 'self' 'unsafe-inline';
  img-src 'self' data: https:;
  connect-src 'self' ws://localhost:* http://localhost:* https://api.github.com;
  font-src 'self' data:;
">
```

### 5. 添加性能标记（5 分钟）

创建 `src/main/performance.ts`:
```typescript
import { performance, PerformanceObserver } from 'perf_hooks'

const observer = new PerformanceObserver((list) => {
  for (const entry of list.getEntries()) {
    console.log(`[Performance] ${entry.name}: ${entry.duration}ms`)
  }
})
observer.observe({ entryTypes: ['measure'] })

export function markStart(name: string) {
  performance.mark(`${name}-start`)
}

export function markEnd(name: string) {
  performance.mark(`${name}-end`)
  performance.measure(name, `${name}-start`, `${name}-end`)
}
```

使用示例:
```typescript
import { markStart, markEnd } from './performance'

markStart('tool-execute')
await connectionManager.callTool(...)
markEnd('tool-execute')
```

### 6. 添加错误边界优化（5 分钟）

更新 `ErrorBoundary.tsx`:
```typescript
componentDidCatch(error: Error, errorInfo: ErrorInfo) {
  console.error('Error caught by boundary:', error, errorInfo)
  
  // 可以发送到错误监控服务
  if (process.env.NODE_ENV === 'production') {
    // Sentry.captureException(error)
  }
}
```

---

## 中期优化（1-2 小时）

### 7. 添加虚拟滚动（需要安装依赖）

```bash
npm install react-window
```

更新 `HistoryPanel.tsx`:
```typescript
import { FixedSizeList } from 'react-window'

// 替换长列表渲染
<FixedSizeList
  height={600}
  itemCount={entries.length}
  itemSize={80}
  width="100%"
>
  {({ index, style }) => (
    <div style={style}>
      <HistoryItem entry={entries[index]} />
    </div>
  )}
</FixedSizeList>
```

### 8. 添加 Toast 通知

```bash
npm install react-hot-toast
```

创建 `src/renderer/src/components/ToastProvider.tsx`:
```typescript
import toast, { Toaster } from 'react-hot-toast'

export function ToastProvider() {
  return (
    <Toaster
      position="top-right"
      toastOptions={{
        duration: 4000,
        style: {
          background: '#1f2937',
          color: '#fff',
          border: '1px solid #374151'
        }
      }}
    />
  )
}

export { toast }
```

使用:
```typescript
import { toast } from './components/ToastProvider'

toast.success('Tool executed successfully')
toast.error('Execution failed')
```

### 9. 添加快捷键

```bash
npm install react-hotkeys-hook
```

更新 `DebugPage.tsx`:
```typescript
import { useHotkeys } from 'react-hotkeys-hook'

// 在组件内添加
useHotkeys('ctrl+enter', () => {
  if (selectedServerId && selectedTool) {
    handleExecute()
  }
}, [selectedServerId, selectedTool, handleExecute])

useHotkeys('ctrl+l', () => {
  setResult(null)
  setError(null)
})

useHotkeys('ctrl+h', () => {
  setActiveTab('history')
})
```

---

## 长期优化（需要架构调整）

### 10. 添加单元测试

```bash
npm install -D vitest @testing-library/react @testing-library/jest-dom jsdom
```

创建 `vitest.config.ts`:
```typescript
import { defineConfig } from 'vitest/config'
import react from '@vitejs/plugin-react'

export default defineConfig({
  plugins: [react()],
  test: {
    environment: 'jsdom',
    setupFiles: ['./src/test/setup.ts']
  }
})
```

创建 `src/test/setup.ts`:
```typescript
import '@testing-library/jest-dom'
```

创建第一个测试 `src/renderer/src/components/__tests__/JsonViewer.test.tsx`:
```typescript
import { render, screen } from '@testing-library/react'
import { describe, it, expect } from 'vitest'
import JsonViewer from '../JsonViewer'

describe('JsonViewer', () => {
  it('renders JSON object', () => {
    render(<JsonViewer data={{ name: 'test', value: 123 }} />)
    expect(screen.getByText(/name/)).toBeInTheDocument()
    expect(screen.getByText(/test/)).toBeInTheDocument()
  })

  it('renders JSON array', () => {
    render(<JsonViewer data={[1, 2, 3]} />)
    expect(screen.getByText(/1/)).toBeInTheDocument()
  })
})
```

---

## 执行步骤

### 立即执行（现在）
1. ✅ 创建 `.prettierrc` 和 `.eslintrc.cjs`
2. ✅ 更新 `electron.vite.config.ts`
3. ✅ 优化 CSP 策略
4. ✅ 添加性能标记
5. ✅ 更新 package.json scripts

### 短期执行（本周）
1. 安装并配置 react-window
2. 添加 react-hot-toast
3. 添加 react-hotkeys-hook
4. 测试所有优化

### 中期执行（下周）
1. 配置 vitest
2. 编写单元测试
3. 配置 CI/CD
4. 性能基准测试

---

## 验证优化效果

### 性能测试
```bash
# 构建后检查 bundle 大小
npm run build
ls -lh out/renderer/assets/

# 运行测试
npm run test

# 类型检查
npm run typecheck

# 代码检查
npm run lint
```

### 预期改进
- Bundle 大小: -30%
- 渲染性能: +5x
- 开发体验: 显著提升
- 代码质量: 可量化改进

---

## 注意事项

1. **逐步实施**: 不要一次性应用所有优化
2. **测试验证**: 每个优化后都要测试功能
3. **性能基准**: 优化前记录性能基准数据
4. **回滚准备**: 使用 git 分支，随时可以回滚
5. **文档更新**: 优化后更新相关文档

---

## 下一步

完成立即优化后，建议：
1. 运行 `npm run build` 验证构建
2. 运行 `npm run dev` 测试功能
3. 提交代码并创建 PR
4. 收集团队反馈
5. 规划下一阶段优化
