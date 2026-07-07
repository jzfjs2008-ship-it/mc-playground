import { describe, it, expect } from 'vitest'

describe('MCPClient', () => {
  it('should export MCPClient class', async () => {
    const module = await import('../mcp/client')
    expect(module.MCPClient).toBeDefined()
  })
})
