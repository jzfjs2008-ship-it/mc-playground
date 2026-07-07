import { performance, PerformanceObserver } from 'perf_hooks'

const observer = new PerformanceObserver((list) => {
  for (const entry of list.getEntries()) {
    console.warn(`[Performance] ${entry.name}: ${entry.duration.toFixed(2)}ms`)
  }
})
observer.observe({ entryTypes: ['measure'] })

export function markStart(name: string): void {
  performance.mark(`${name}-start`)
}

export function markEnd(name: string): void {
  try {
    performance.mark(`${name}-end`)
    performance.measure(name, `${name}-start`, `${name}-end`)
    performance.clearMarks(`${name}-start`)
    performance.clearMarks(`${name}-end`)
  } catch (err) {
    console.warn(`[Performance] Failed to measure ${name}:`, err)
  }
}

export function measureAsync<T>(name: string, fn: () => Promise<T>): Promise<T> {
  markStart(name)
  return fn().finally(() => markEnd(name))
}

export function measureSync<T>(name: string, fn: () => T): T {
  markStart(name)
  try {
    return fn()
  } finally {
    markEnd(name)
  }
}
