import { useState, useEffect } from 'react'
import toast from 'react-hot-toast'

interface TestScript {
  id: string
  name: string
  description?: string
  code: string
  serverId: string
  createdAt: number
  updatedAt: number
}

interface TestResult {
  status: 'passed' | 'failed' | 'skipped'
  assertions: Array<{
    name: string
    passed: boolean
    error?: string
  }>
  duration: number
  error?: string
}

export default function TestPage() {
  const [scripts, setScripts] = useState<TestScript[]>([])
  const [selectedScript, setSelectedScript] = useState<TestScript | null>(null)
  const [code, setCode] = useState('')
  const [result, setResult] = useState<TestResult | null>(null)
  const [running, setRunning] = useState(false)

  useEffect(() => {
    loadScripts()
  }, [])

  const loadScripts = async () => {
    try {
      const data = await window.api.test.getScripts()
      setScripts(data)
    } catch (err) {
      console.error('Failed to load scripts:', err)
    }
  }

  const handleNewScript = () => {
    const newScript: TestScript = {
      id: `script-${Date.now()}`,
      name: 'New Test Script',
      code: `// Test script example
pm.test('should execute successfully', () => {
  if (!pm.response.data) throw new Error('Response should have data')
})

pm.test('response time should be acceptable', () => {
  if (pm.response.duration >= 1000) throw new Error('Response time should be less than 1s')
})`,
      serverId: '',
      createdAt: Date.now(),
      updatedAt: Date.now(),
    }
    setSelectedScript(newScript)
    setCode(newScript.code)
  }

  const handleSaveScript = async () => {
    if (!selectedScript) return

    const script: TestScript = {
      ...selectedScript,
      code,
      updatedAt: Date.now(),
    }

    try {
      await window.api.test.saveScript(script)
      await loadScripts()
      toast.success('Script saved')
    } catch (err) {
      toast.error('Failed to save script')
    }
  }

  const handleRunTest = async () => {
    if (!selectedScript) return

    setRunning(true)
    setResult(null)

    try {
      const testResult = await window.api.test.runScript(code, selectedScript.serverId)
      setResult(testResult)
      
      if (testResult.status === 'passed') {
        toast.success('All tests passed')
      } else {
        toast.error('Some tests failed')
      }
    } catch (err) {
      toast.error('Failed to run test')
    } finally {
      setRunning(false)
    }
  }

  const handleDeleteScript = async (id: string) => {
    if (!confirm('Delete this script?')) return

    try {
      await window.api.test.deleteScript(id)
      await loadScripts()
      if (selectedScript?.id === id) {
        setSelectedScript(null)
        setCode('')
      }
      toast.success('Script deleted')
    } catch (err) {
      toast.error('Failed to delete script')
    }
  }

  return (
    <div className="h-full flex flex-col">
      <header className="bg-gray-800 border-b border-gray-700 px-6 py-4">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-2xl font-bold">Test Suite</h2>
            <p className="text-gray-400 text-sm mt-1">
              {scripts.length} scripts • Write and run tests
            </p>
          </div>
          <div className="flex gap-3">
            <button onClick={handleNewScript} className="btn-primary">
              New Script
            </button>
          </div>
        </div>
      </header>

      <div className="flex-1 flex overflow-hidden">
        <aside className="w-80 bg-gray-800 border-r border-gray-700 overflow-y-auto">
          <div className="p-4">
            <h3 className="text-sm font-semibold text-gray-400 uppercase mb-3">Test Scripts</h3>
            <div className="space-y-2">
              {scripts.map((script) => (
                <div
                  key={script.id}
                  onClick={() => {
                    setSelectedScript(script)
                    setCode(script.code)
                  }}
                  className={`p-3 rounded-lg cursor-pointer transition-colors ${
                    selectedScript?.id === script.id
                      ? 'bg-blue-600'
                      : 'bg-gray-700 hover:bg-gray-600'
                  }`}
                >
                  <div className="flex items-center justify-between mb-1">
                    <span className="font-medium text-sm">{script.name}</span>
                    <button
                      onClick={(e) => {
                        e.stopPropagation()
                        handleDeleteScript(script.id)
                      }}
                      className="text-gray-400 hover:text-red-400 text-xs"
                    >
                      ✕
                    </button>
                  </div>
                  <div className="text-xs text-gray-400">
                    {new Date(script.updatedAt).toLocaleDateString()}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </aside>

        <main className="flex-1 flex flex-col overflow-hidden">
          <div className="flex-1 p-6 overflow-y-auto">
            {selectedScript ? (
              <div className="space-y-4">
                <div className="card">
                  <div className="flex items-center justify-between mb-4">
                    <input
                      type="text"
                      value={selectedScript.name}
                      onChange={(e) =>
                        setSelectedScript({ ...selectedScript, name: e.target.value })
                      }
                      className="input-field flex-1 mr-4"
                    />
                    <div className="flex gap-2">
                      <button onClick={handleSaveScript} className="btn-secondary">
                        Save
                      </button>
                      <button
                        onClick={handleRunTest}
                        disabled={running}
                        className="btn-primary"
                      >
                        {running ? 'Running...' : 'Run Test'}
                      </button>
                    </div>
                  </div>

                  <div>
                    <label className="block text-sm font-medium mb-2">Test Script</label>
                    <textarea
                      value={code}
                      onChange={(e) => setCode(e.target.value)}
                      className="input-field h-64 font-mono text-sm"
                      placeholder="Write your test script here..."
                    />
                  </div>
                </div>

                {result && (
                  <div className="card">
                    <h3 className="text-lg font-semibold mb-4">Test Results</h3>
                    <div
                      className={`p-3 rounded-lg mb-4 ${
                        result.status === 'passed' ? 'bg-green-900/20' : 'bg-red-900/20'
                      }`}
                    >
                      <div className="flex items-center justify-between">
                        <span className="font-medium">
                          {result.status === 'passed' ? 'All tests passed' : 'Some tests failed'}
                        </span>
                        <span className="text-sm text-gray-400">
                          {result.duration}ms
                        </span>
                      </div>
                    </div>

                    <div className="space-y-2">
                      {result.assertions.map((assertion, index) => (
                        <div
                          key={index}
                          className={`p-2 rounded ${
                            assertion.passed ? 'bg-green-900/10' : 'bg-red-900/10'
                          }`}
                        >
                          <div className="flex items-center gap-2">
                            <span>{assertion.passed ? '✓' : '✗'}</span>
                            <span className="text-sm">{assertion.name}</span>
                          </div>
                          {assertion.error && (
                            <div className="text-xs text-red-400 mt-1">{assertion.error}</div>
                          )}
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            ) : (
              <div className="text-center text-gray-500 mt-8">
                <p>No script selected</p>
                <button onClick={handleNewScript} className="btn-primary mt-4">
                  Create New Script
                </button>
              </div>
            )}
          </div>
        </main>
      </div>
    </div>
  )
}
