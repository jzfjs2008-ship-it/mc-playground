import type { AssertionResult } from './types'

export interface TestContext {
  response: {
    status: number
    data: unknown
    duration: number
  }
  request: {
    toolName: string
    args: Record<string, unknown>
  }
}

export class TestRunner {
  private tests: Array<{
    name: string
    fn: () => void | Promise<void>
    skipped: boolean
  }> = []
  private assertions: AssertionResult[] = []

  createContext(
    toolName: string,
    args: Record<string, unknown>,
    responseData: unknown,
    duration: number
  ): TestContext {
    return {
      response: {
        status: 200,
        data: responseData,
        duration,
      },
      request: {
        toolName,
        args,
      },
    }
  }

  async runScript(
    code: string,
    context: TestContext
  ): Promise<{ assertions: AssertionResult[]; error?: string }> {
    this.tests = []
    this.assertions = []

    try {
      const assertions = this.assertions
      const tests = this.tests

      const pm = {
        test: (name: string, fn: () => void | Promise<void>) => {
          tests.push({ name, fn, skipped: false })
        },
        skip: (name: string, fn: () => void | Promise<void>) => {
          tests.push({ name, fn, skipped: true })
        },
        response: context.response,
        request: context.request,
      }

      const fn = new Function('pm', code)
      fn(pm)

      for (const test of tests) {
        try {
          if (test.skipped) {
            assertions.push({
              name: test.name,
              passed: false,
              error: 'Skipped',
            })
          } else {
            await test.fn()
            assertions.push({
              name: test.name,
              passed: true,
            })
          }
        } catch (err) {
          assertions.push({
            name: test.name,
            passed: false,
            error: err instanceof Error ? err.message : String(err),
          })
        }
      }

      return { assertions }
    } catch (err) {
      return {
        assertions: this.assertions,
        error: err instanceof Error ? err.message : String(err),
      }
    }
  }
}
