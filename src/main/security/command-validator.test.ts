import { describe, it, expect } from 'vitest'
import { validateCommand, sanitizeArgs } from '../security/command-validator'

describe('CommandValidator', () => {
  describe('validateCommand', () => {
    it('should allow whitelisted commands', () => {
      expect(validateCommand('mcp-server-filesystem')).toBe(true)
      expect(validateCommand('mcp-server-github')).toBe(true)
      expect(validateCommand('npx')).toBe(true)
      expect(validateCommand('node')).toBe(true)
    })

    it('should allow npx @modelcontextprotocol packages', () => {
      expect(validateCommand('npx @modelcontextprotocol/server-filesystem')).toBe(true)
      expect(validateCommand('npx @modelcontextprotocol/server-github')).toBe(true)
    })

    it('should reject non-whitelisted commands', () => {
      expect(validateCommand('rm')).toBe(false)
      expect(validateCommand('/bin/bash')).toBe(false)
      expect(validateCommand('malicious-script')).toBe(false)
    })
  })

  describe('sanitizeArgs', () => {
    it('should allow safe arguments', () => {
      expect(sanitizeArgs(['--port', '3000'])).toEqual(['--port', '3000'])
      expect(sanitizeArgs(['path/to/file'])).toEqual(['path/to/file'])
    })

    it('should reject arguments with shell metacharacters', () => {
      expect(() => sanitizeArgs([';rm -rf /'])).toThrow()
      expect(() => sanitizeArgs(['| cat /etc/passwd'])).toThrow()
      expect(() => sanitizeArgs(['&& malicious'])).toThrow()
    })
  })
})
