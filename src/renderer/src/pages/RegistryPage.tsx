import { useState, useEffect } from 'react'
import toast from 'react-hot-toast'

interface RegistryServer {
  name: string
  description: string
  repository: string
  author: string
  stars: number
  category: string
  tags: string[]
  installCommand: string
  config: {
    type: 'stdio' | 'http' | 'sse'
    command?: string
    args?: string[]
    url?: string
  }
  tools?: string[]
}

export default function RegistryPage() {
  const [servers, setServers] = useState<RegistryServer[]>([])
  const [filteredServers, setFilteredServers] = useState<RegistryServer[]>([])
  const [searchQuery, setSearchQuery] = useState('')
  const [selectedServer, setSelectedServer] = useState<RegistryServer | null>(null)
  const [loading, setLoading] = useState(false)
  const [generatedSDK, setGeneratedSDK] = useState<{ type: string; code: string } | null>(null)

  useEffect(() => {
    loadServers()
  }, [])

  useEffect(() => {
    if (searchQuery) {
      const filtered = servers.filter(
        (server) =>
          server.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
          server.description.toLowerCase().includes(searchQuery.toLowerCase()) ||
          server.tags.some((tag) => tag.toLowerCase().includes(searchQuery.toLowerCase()))
      )
      setFilteredServers(filtered)
    } else {
      setFilteredServers(servers)
    }
  }, [searchQuery, servers])

  const loadServers = async () => {
    setLoading(true)
    try {
      const response = await window.api.registry.getServers()
      if (response.success && response.data) {
        setServers(response.data)
        setFilteredServers(response.data)
      } else {
        toast.error(response.error || 'Failed to load servers')
      }
    } catch (err) {
      toast.error('Failed to load registry')
    } finally {
      setLoading(false)
    }
  }

  const handleInstall = (server: RegistryServer) => {
    navigator.clipboard.writeText(server.installCommand)
    toast.success('Install command copied to clipboard')
  }

  const handleGenerateSDK = async (type: 'typescript' | 'python') => {
    if (!selectedServer || !selectedServer.tools) return

    setLoading(true)
    try {
      const tools = selectedServer.tools.map((name) => ({
        name,
        inputSchema: { type: 'object' as const, properties: {} },
      }))

      const className = selectedServer.name.replace(/\s+/g, '')

      let response
      if (type === 'typescript') {
        response = await window.api.registry.generateTS(tools, className)
      } else {
        response = await window.api.registry.generatePython(tools, className)
      }

      if (response.success && response.data) {
        setGeneratedSDK({ type, code: response.data as string })
        toast.success(`${type} SDK generated`)
      } else {
        toast.error(response.error || 'Failed to generate SDK')
      }
    } catch (err) {
      toast.error('Failed to generate SDK')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="h-full flex flex-col">
      <header className="bg-gray-800 border-b border-gray-700 px-6 py-4">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-2xl font-bold">MCP Registry</h2>
            <p className="text-gray-400 text-sm mt-1">
              Discover and install MCP servers from the community
            </p>
          </div>
          <div className="flex gap-3">
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="input-field w-64"
              placeholder="Search servers..."
            />
          </div>
        </div>
      </header>

      <div className="flex-1 flex overflow-hidden">
        <aside className="w-96 bg-gray-800 border-r border-gray-700 overflow-y-auto p-4">
          <h3 className="text-sm font-semibold text-gray-400 uppercase mb-3">
            Available Servers ({filteredServers.length})
          </h3>
          <div className="space-y-2">
            {loading ? (
              <div className="text-center text-gray-500 py-8">Loading...</div>
            ) : (
              filteredServers.map((server) => (
                <div
                  key={server.name}
                  onClick={() => setSelectedServer(server)}
                  className={`p-3 rounded-lg cursor-pointer transition-colors ${
                    selectedServer?.name === server.name
                      ? 'bg-blue-600'
                      : 'bg-gray-700 hover:bg-gray-600'
                  }`}
                >
                  <div className="font-medium mb-1">{server.name}</div>
                  <div className="text-xs text-gray-400 mb-2 line-clamp-2">
                    {server.description}
                  </div>
                  <div className="flex items-center justify-between text-xs">
                    <span className="text-gray-500">{server.category}</span>
                    <span className="text-gray-500">⭐ {server.stars}</span>
                  </div>
                </div>
              ))
            )}
          </div>
        </aside>

        <main className="flex-1 overflow-y-auto p-6">
          {selectedServer ? (
            <div className="space-y-6">
              <div className="card">
                <h3 className="text-xl font-bold mb-2">{selectedServer.name}</h3>
                <p className="text-gray-400 mb-4">{selectedServer.description}</p>

                <div className="grid grid-cols-2 gap-4 mb-4">
                  <div>
                    <span className="text-sm text-gray-500">Author</span>
                    <div className="font-medium">{selectedServer.author}</div>
                  </div>
                  <div>
                    <span className="text-sm text-gray-500">Stars</span>
                    <div className="font-medium">⭐ {selectedServer.stars}</div>
                  </div>
                </div>

                <div className="mb-4">
                  <span className="text-sm text-gray-500 block mb-2">Tags</span>
                  <div className="flex gap-2 flex-wrap">
                    {selectedServer.tags.map((tag) => (
                      <span
                        key={tag}
                        className="px-2 py-1 bg-gray-700 rounded text-sm"
                      >
                        {tag}
                      </span>
                    ))}
                  </div>
                </div>

                <div className="mb-4">
                  <span className="text-sm text-gray-500 block mb-2">Install Command</span>
                  <code className="block p-2 bg-gray-900 rounded text-sm">
                    {selectedServer.installCommand}
                  </code>
                </div>

                <div className="flex gap-3">
                  <button
                    onClick={() => handleInstall(selectedServer)}
                    className="btn-primary"
                  >
                    Copy Install Command
                  </button>
                  <a
                    href={selectedServer.repository}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="btn-secondary"
                  >
                    View Repository
                  </a>
                </div>
              </div>

              {selectedServer.tools && selectedServer.tools.length > 0 && (
                <div className="card">
                  <h3 className="text-lg font-semibold mb-4">Available Tools</h3>
                  <div className="grid grid-cols-2 gap-2">
                    {selectedServer.tools.map((tool) => (
                      <div
                        key={tool}
                        className="p-2 bg-gray-700 rounded text-sm"
                      >
                        {tool}
                      </div>
                    ))}
                  </div>
                </div>
              )}

              <div className="card">
                <h3 className="text-lg font-semibold mb-4">Generate SDK</h3>
                <div className="flex gap-3 mb-4">
                  <button
                    onClick={() => handleGenerateSDK('typescript')}
                    disabled={loading}
                    className="btn-secondary"
                  >
                    TypeScript SDK
                  </button>
                  <button
                    onClick={() => handleGenerateSDK('python')}
                    disabled={loading}
                    className="btn-secondary"
                  >
                    Python SDK
                  </button>
                </div>

                {generatedSDK && (
                  <div>
                    <div className="flex items-center justify-between mb-2">
                      <span className="text-sm text-gray-400">
                        Generated {generatedSDK.type} SDK
                      </span>
                      <button
                        onClick={() => {
                          navigator.clipboard.writeText(generatedSDK.code)
                          toast.success('Copied to clipboard')
                        }}
                        className="text-sm text-blue-400"
                      >
                        Copy
                      </button>
                    </div>
                    <pre className="bg-gray-900 rounded p-4 text-sm overflow-x-auto max-h-96">
                      {generatedSDK.code}
                    </pre>
                  </div>
                )}
              </div>
            </div>
          ) : (
            <div className="text-center text-gray-500 mt-8">
              <p>Select a server to view details</p>
            </div>
          )}
        </main>
      </div>
    </div>
  )
}
