/**
 * Standard error result type
 */
export interface ErrorResult {
  success: false
  error: string
}

/**
 * Handles errors and returns a standardized error result
 * @param err - The error to handle
 * @returns Standardized error result object
 */
export function handleError(err: unknown): ErrorResult {
  const message = err instanceof Error ? err.message : String(err)
  console.error('[Error]', message)
  return { success: false, error: message }
}

/**
 * Wraps an async function with try-catch error handling
 * @param fn - Async function to execute
 * @returns Result of the function or error result
 */
export async function tryCatch<T>(
  fn: () => Promise<T>
): Promise<T | ErrorResult> {
  try {
    return await fn()
  } catch (err) {
    return handleError(err)
  }
}

/**
 * Wraps a synchronous function with try-catch error handling
 * @param fn - Synchronous function to execute
 * @returns Result of the function or error result
 */
export function tryCatchSync<T>(fn: () => T): T | ErrorResult {
  try {
    return fn()
  } catch (err) {
    return handleError(err)
  }
}
