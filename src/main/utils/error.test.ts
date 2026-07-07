import { describe, it, expect } from 'vitest'
import { handleError, tryCatch, tryCatchSync } from '../utils/error'

describe('Error Utils', () => {
  describe('handleError', () => {
    it('should extract message from Error instance', () => {
      const result = handleError(new Error('Test error'))
      expect(result).toEqual({ success: false, error: 'Test error' })
    })

    it('should convert non-Error to string', () => {
      const result = handleError('String error')
      expect(result).toEqual({ success: false, error: 'String error' })
    })
  })

  describe('tryCatch', () => {
    it('should return result on success', async () => {
      const result = await tryCatch(() => Promise.resolve(42))
      expect(result).toBe(42)
    })

    it('should return error result on failure', async () => {
      const result = await tryCatch(() => Promise.reject(new Error('Failed')))
      expect(result).toEqual({ success: false, error: 'Failed' })
    })
  })

  describe('tryCatchSync', () => {
    it('should return result on success', () => {
      const result = tryCatchSync(() => 42)
      expect(result).toBe(42)
    })

    it('should return error result on failure', () => {
      const result = tryCatchSync(() => {
        throw new Error('Failed')
      })
      expect(result).toEqual({ success: false, error: 'Failed' })
    })
  })
})
