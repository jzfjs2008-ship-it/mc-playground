export interface TestScript {
  id: string
  name: string
  description?: string
  code: string
  serverId: string
  createdAt: number
  updatedAt: number
}

export interface TestSuite {
  id: string
  name: string
  description?: string
  scripts: string[] // TestScript IDs
  createdAt: number
  updatedAt: number
}

export interface TestResult {
  id: string
  scriptId: string
  scriptName: string
  status: 'passed' | 'failed' | 'skipped'
  duration: number
  assertions: AssertionResult[]
  error?: string
  timestamp: number
}

export interface AssertionResult {
  name: string
  passed: boolean
  error?: string
}

export interface TestReport {
  id: string
  suiteId?: string
  results: TestResult[]
  summary: {
    total: number
    passed: number
    failed: number
    skipped: number
    duration: number
  }
  timestamp: number
}
