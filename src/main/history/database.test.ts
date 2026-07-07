import { describe, it, expect, vi } from 'vitest'

vi.mock('electron', () => ({
  app: {
    getPath: vi.fn().mockReturnValue('/tmp'),
  },
}))

describe('HistoryDatabase', () => {
  it('should export HistoryDatabase class', async () => {
    const module = await import('../history/database')
    expect(module.HistoryDatabase).toBeDefined()
  })
})
