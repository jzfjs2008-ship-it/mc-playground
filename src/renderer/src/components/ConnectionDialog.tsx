import { useState } from 'react'

interface Props {
  onConnect: (config: {
    id: string
    name: string
    type: 'stdio' | 'http' | 'sse'
    command?: string
    args?: string[]
    url?: string
    saveConfig?: boolean
  }) => void
  onClose: () => void
}

export default function ConnectionDialog({ onConnect, onClose }: Props) {
  const [name, setName] = useState('')
  const [type, setType] = useState<'stdio' | 'http' | 'sse'>('stdio')
  const [command, setCommand] = useState('')
  const [args, setArgs] = useState('')
  const [url, setUrl] = useState('')
  const [saveConfig, setSaveConfig] = useState(true)

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()

    const id = `server-${Date.now()}`
    const config: {
      id: string
      name: string
      type: 'stdio' | 'http' | 'sse'
      command?: string
      args?: string[]
      url?: string
      saveConfig?: boolean
    } = {
      id,
      name: name || `Server ${id}`,
      type,
    }

    if (type === 'stdio') {
      config.command = command
      if (args) {
        config.args = args.split(' ').filter(Boolean)
      }
    } else {
      config.url = url
    }

    config.saveConfig = saveConfig

    onConnect(config)
    onClose()
  }

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
      <div className="bg-gray-800 rounded-lg p-6 w-full max-w-md border border-gray-700">
        <h2 className="text-xl font-bold mb-4">New MCP Connection</h2>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-sm font-medium mb-2">Name</label>
            <input
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="input-field"
              placeholder="My MCP Server"
            />
          </div>

          <div>
            <label className="block text-sm font-medium mb-2">Transport Type</label>
            <select
              value={type}
              onChange={(e) => setType(e.target.value as 'stdio' | 'http' | 'sse')}
              className="input-field"
            >
              <option value="stdio">STDIO</option>
              <option value="http">HTTP</option>
              <option value="sse">SSE</option>
            </select>
          </div>

          {type === 'stdio' ? (
            <>
              <div>
                <label className="block text-sm font-medium mb-2">Command</label>
                <input
                  type="text"
                  value={command}
                  onChange={(e) => setCommand(e.target.value)}
                  className="input-field"
                  placeholder="mcp-server-filesystem"
                  required
                />
              </div>
              <div>
                <label className="block text-sm font-medium mb-2">Arguments (space-separated)</label>
                <input
                  type="text"
                  value={args}
                  onChange={(e) => setArgs(e.target.value)}
                  className="input-field"
                  placeholder="/path/to/directory"
                />
              </div>
            </>
          ) : (
            <div>
              <label className="block text-sm font-medium mb-2">URL</label>
              <input
                type="url"
                value={url}
                onChange={(e) => setUrl(e.target.value)}
                className="input-field"
                placeholder="http://localhost:3000"
                required
              />
            </div>
          )}

          <div className="flex items-center gap-2">
            <input
              type="checkbox"
              id="saveConfig"
              checked={saveConfig}
              onChange={(e) => setSaveConfig(e.target.checked)}
              className="w-4 h-4"
            />
            <label htmlFor="saveConfig" className="text-sm text-gray-300">
              Save configuration for quick reconnect
            </label>
          </div>

          <div className="flex gap-3 pt-4">
            <button type="button" onClick={onClose} className="btn-secondary flex-1">
              Cancel
            </button>
            <button type="submit" className="btn-primary flex-1">
              Connect
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}
