import { useState, useEffect } from 'react'
import toast from 'react-hot-toast'
import { useHotkeys } from 'react-hotkeys-hook'
import ConnectionDialog from '../components/ConnectionDialog'
import ResponseViewer from '../components/ResponseViewer'
import HistoryPanel from '../components/HistoryPanel'
import SchemaForm from '../components/SchemaForm'
import EmptyState from '../components/EmptyState'
import { SkeletonList } from '../components/Skeleton'

interface MCPServer {
  id: string
  name: string
  type: 'stdio' | 'http' | 'sse'
  status: 'connected' | 'disconnected' | 'error' | 'connecting'
  serverInfo?: {
    name: string
    version: string
  }
  error?: string
}

interface MCPTool {
  name: string
  description?: string
  inputSchema: {
    type: 'object'
    properties?: Record<string, unknown>
    required?: string[]
  }
}

type TabType = 'console' | 'history'

export default function DebugPage() {
  const [servers, setServers] = useState<MCPServer[]>([])
  const [selectedServerId, setSelectedServerId] = useState<string | null>(null)
  const [tools, setTools] = useState<MCPTool[]>([])
  const [selectedTool, setSelectedTool] = useState<MCPTool | null>(null)
  const [showConnectionDialog, setShowConnectionDialog] = useState(false)
  const [toolArgs, setToolArgs] = useState<Record<string, unknown>>({})
  const [useJsonInput, setUseJsonInput] = useState(false)
  const [jsonInput, setJsonInput] = useState('{}')
  const [result, setResult] = useState<Record<string, unknown> | null>(null)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [activeTab, setActiveTab] = useState<TabType>('console')

  useEffect(() => {
    loadConnections()
  }, [])

  useEffect(() => {
    if (selectedServerId) {
      loadTools(selectedServerId)
    } else {
      setTools([])
      setSelectedTool(null)
    }
  }, [selectedServerId])

  const loadConnections = async () => {
    try {
      const connections = await window.api.mcp.getConnections()
      setServers(connections)
    } catch (err) {
      console.error('Failed to load connections:', err)
    }
  }

  const loadTools = async (serverId: string) => {
    try {
      const response = await window.api.mcp.listTools(serverId)
      if (response.success && response.data) {
        setTools(response.data)
      } else {
        setError(response.error || 'Failed to load tools')
      }
    } catch (err) {
      console.error('Failed to load tools:', err)
    }
  }

  const handleConnect = async (config: {
    id: string
    name: string
    type: 'stdio' | 'http' | 'sse'
    command?: string
    args?: string[]
    url?: string
    saveConfig?: boolean
  }) => {
    setLoading(true)
    setError(null)

    try {
      const response = await window.api.mcp.connect(config)
      if (response.success) {
        await loadConnections()
        setSelectedServerId(config.id)

        if (config.saveConfig) {
          await window.api.config.saveServer(config)
        }
        await window.api.config.addRecent(config.id)
        toast.success(`Connected to ${config.name}`)
      } else {
        setError(response.error || 'Connection failed')
        toast.error(response.error || 'Connection failed')
      }
    } catch (err) {
      const errorMsg = err instanceof Error ? err.message : String(err)
      setError(errorMsg)
      toast.error(errorMsg)
    } finally {
      setLoading(false)
    }
  }

  const handleDisconnect = async (serverId: string) => {
    try {
      await window.api.mcp.disconnect(serverId)
      await loadConnections()
      if (selectedServerId === serverId) {
        setSelectedServerId(null)
      }
    } catch (err) {
      console.error('Failed to disconnect:', err)
    }
  }

  const handleExecute = async () => {
    if (!selectedServerId || !selectedTool) return

    setLoading(true)
    setError(null)
    setResult(null)

    try {
      const args = useJsonInput ? JSON.parse(jsonInput) : toolArgs
      const response = await window.api.mcp.callTool(selectedServerId, selectedTool.name, args)

      if (response.success && response.data) {
        setResult(response.data as unknown as Record<string, unknown>)
        toast.success(`Tool ${selectedTool.name} executed successfully`)
      } else {
        setError(response.error || 'Execution failed')
        toast.error(response.error || 'Execution failed')
      }
    } catch (err) {
      const errorMsg = err instanceof Error ? err.message : String(err)
      setError(errorMsg)
      toast.error(errorMsg)
    } finally {
      setLoading(false)
    }
  }

  const handleReplay = (entry: {
    serverId: string
    toolName: string
    args: string
  }) => {
    setSelectedServerId(entry.serverId)
    try {
      const parsed = JSON.parse(entry.args)
      setJsonInput(entry.args)
      setToolArgs(parsed)
    } catch {
      setJsonInput(entry.args)
      setToolArgs({})
    }
    setActiveTab('console')
    
    // Find and select the tool
    const tool = tools.find(t => t.name === entry.toolName)
    if (tool) {
      setSelectedTool(tool)
    }
  }

  const selectedServer = servers.find((s) => s.id === selectedServerId)

  // Keyboard shortcuts
  useHotkeys(
    'ctrl+enter',
    () => {
      if (selectedServerId && selectedTool && !loading) {
        handleExecute()
      }
    },
    [selectedServerId, selectedTool, loading]
  )

  useHotkeys('ctrl+l', () => {
    setToolArgs({})
    setJsonInput('{}')
    setResult(null)
    setError(null)
    toast.success('Cleared')
  })

  useHotkeys('ctrl+h', () => {
    setActiveTab('history')
  })

  useHotkeys('ctrl+d', () => {
    setActiveTab('console')
  })

  return (
    <div className="h-full flex flex-col">
      <header className="bg-gray-800 border-b border-gray-700 px-6 py-4">
        <div className="flex items-center justify-between mb-3">
          <div>
            <h2 className="text-2xl font-bold">Debug Workbench</h2>
            <p className="text-gray-400 text-sm mt-1">Connect and test MCP servers</p>
          </div>
          <button
            onClick={() => setShowConnectionDialog(true)}
            className="btn-primary flex items-center gap-2"
          >
            <span>+</span>
            <span>New Connection</span>
          </button>
        </div>

        <div className="flex gap-2">
          <button
            onClick={() => setActiveTab('console')}
            className={`px-4 py-2 rounded-lg font-medium transition-colors ${
              activeTab === 'console'
                ? 'bg-blue-600 text-white'
                : 'bg-gray-700 text-gray-300 hover:bg-gray-600'
            }`}
          >
            Console
          </button>
          <button
            onClick={() => setActiveTab('history')}
            className={`px-4 py-2 rounded-lg font-medium transition-colors ${
              activeTab === 'history'
                ? 'bg-blue-600 text-white'
                : 'bg-gray-700 text-gray-300 hover:bg-gray-600'
            }`}
          >
            History
          </button>
        </div>
      </header>

      {activeTab === 'console' ? (
        <div className="flex-1 flex overflow-hidden">
          <aside className="w-80 bg-gray-800 border-r border-gray-700 overflow-y-auto">
          <div className="p-4">
            <h3 className="text-sm font-semibold text-gray-400 uppercase mb-3">Servers</h3>
            <div className="space-y-2">
              {servers.map((server) => (
                <div
                  key={server.id}
                  onClick={() => server.status === 'connected' && setSelectedServerId(server.id)}
                  onKeyDown={(e) =>
                    e.key === 'Enter' && server.status === 'connected' && setSelectedServerId(server.id)
                  }
                  tabIndex={server.status === 'connected' ? 0 : -1}
                  role="button"
                  aria-pressed={selectedServerId === server.id}
                  className={`p-3 rounded-lg transition-colors ${
                    selectedServerId === server.id
                      ? 'bg-blue-600'
                      : server.status === 'connecting'
                      ? 'bg-gray-700 cursor-wait'
                      : server.status === 'error'
                      ? 'bg-red-900/20 cursor-not-allowed'
                      : 'bg-gray-700 hover:bg-gray-600 cursor-pointer'
                  }`}
                >
                  <div className="flex items-center justify-between mb-2">
                    <span className="font-medium">{server.name}</span>
                    <div className="flex items-center gap-2">
                      <span
                        className={`w-2 h-2 rounded-full ${
                          server.status === 'connected'
                            ? 'bg-green-500'
                            : server.status === 'connecting'
                            ? 'bg-yellow-500'
                            : server.status === 'error'
                            ? 'bg-red-500'
                            : 'bg-gray-500'
                        }`}
                      />
                      {server.status === 'connected' && (
                        <button
                          onClick={(e) => {
                            e.stopPropagation()
                            handleDisconnect(server.id)
                          }}
                          className="text-gray-400 hover:text-white text-xs"
                        >
                          ✕
                        </button>
                      )}
                    </div>
                  </div>
                  <div className="text-xs text-gray-400">
                    {server.type.toUpperCase()} •{' '}
                    {server.status === 'connecting'
                      ? 'Connecting...'
                      : server.status === 'error'
                      ? server.error
                      : server.serverInfo
                      ? `${server.serverInfo.name} v${server.serverInfo.version}`
                      : 'Disconnected'}
                  </div>
                </div>
              ))}
            </div>
          </div>

          {selectedServer && tools.length > 0 && (
            <div className="p-4 border-t border-gray-700">
            <h3 className="text-sm font-semibold text-gray-400 uppercase mb-3">Tools</h3>
            {loading ? (
              <SkeletonList count={3} />
            ) : tools.length === 0 ? (
              <EmptyState
                icon="🔧"
                title="No tools available"
                description="Connect to a server to see available tools"
              />
            ) : (
              <div className="space-y-2">
                {tools.map((tool) => (
                  <div
                    key={tool.name}
                    onClick={() => setSelectedTool(tool)}
                    className={`p-2 rounded cursor-pointer transition-colors ${
                      selectedTool?.name === tool.name
                        ? 'bg-blue-600'
                        : 'bg-gray-700 hover:bg-gray-600'
                    }`}
                  >
                    <div className="font-medium text-sm">{tool.name}</div>
                    {tool.description && (
                      <div className="text-xs text-gray-400 mt-1">{tool.description}</div>
                    )}
                  </div>
                ))}
              </div>
            )}
            </div>
          )}
        </aside>

        <main className="flex-1 flex flex-col overflow-hidden">
          <div className="flex-1 p-6 overflow-y-auto">
            {error && (
              <div className="mb-4 p-3 bg-red-900/20 border border-red-700 rounded-lg text-red-400">
                {error}
              </div>
            )}

            <div className="card mb-6">
              <h3 className="text-lg font-semibold mb-4">Request Console</h3>
              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-medium mb-2">Tool Name</label>
                  <input
                    type="text"
                    value={selectedTool?.name || ''}
                    className="input-field"
                    placeholder="Select a tool"
                    readOnly
                  />
                </div>

                {selectedTool && (
                  <div className="flex gap-2 mb-4">
                    <button
                      onClick={() => setUseJsonInput(false)}
                      className={`px-3 py-1 rounded text-sm ${
                        !useJsonInput ? 'bg-blue-600' : 'bg-gray-700'
                      }`}
                    >
                      Form
                    </button>
                    <button
                      onClick={() => setUseJsonInput(true)}
                      className={`px-3 py-1 rounded text-sm ${
                        useJsonInput ? 'bg-blue-600' : 'bg-gray-700'
                      }`}
                    >
                      JSON
                    </button>
                  </div>
                )}

                {selectedTool && !useJsonInput && (
                  <SchemaForm
                    schema={selectedTool.inputSchema}
                    values={toolArgs}
                    onChange={setToolArgs}
                  />
                )}

                {selectedTool && useJsonInput && (
                  <div>
                    <label className="block text-sm font-medium mb-2">Parameters (JSON)</label>
                    <textarea
                      value={jsonInput}
                      onChange={(e) => setJsonInput(e.target.value)}
                      className="input-field h-32 font-mono text-sm"
                      placeholder='{"path": "/example.txt"}'
                    />
                  </div>
                )}

                <div className="flex gap-3">
                  <button
                    onClick={handleExecute}
                    disabled={!selectedServerId || !selectedTool || loading}
                    className="btn-primary disabled:opacity-50 disabled:cursor-not-allowed"
                  >
                    {loading ? 'Executing...' : 'Execute'}
                  </button>
                  <button
                    onClick={() => {
                      setToolArgs({})
                      setJsonInput('{}')
                      setResult(null)
                      setError(null)
                    }}
                    className="btn-secondary"
                  >
                    Clear
                  </button>
                </div>
              </div>
            </div>

            {result && (
              <div className="card">
                <h3 className="text-lg font-semibold mb-4">Response</h3>
                <ResponseViewer data={result} />
              </div>
            )}
          </div>
        </main>
      </div>
      ) : (
        <div className="flex-1 overflow-hidden">
          <HistoryPanel onReplay={handleReplay} />
        </div>
      )}

      {showConnectionDialog && (
        <ConnectionDialog
          onConnect={handleConnect}
          onClose={() => setShowConnectionDialog(false)}
        />
      )}
    </div>
  )
}
