import { useState, useEffect } from 'react'

export default function SettingsPage() {
  const [envVars, setEnvVars] = useState<Record<string, string>>({})
  const [newKey, setNewKey] = useState('')
  const [newValue, setNewValue] = useState('')
  const [savedServers, setSavedServers] = useState<
    Array<{
      id: string
      name: string
      type: string
      command?: string
      url?: string
    }>
  >([])

  useEffect(() => {
    loadData()
  }, [])

  const loadData = async () => {
    try {
      const [env, servers] = await Promise.all([
        window.api.config.getEnv(),
        window.api.config.getServers(),
      ])
      setEnvVars(env)
      setSavedServers(servers)
    } catch (err) {
      console.error('Failed to load data:', err)
    }
  }

  const handleAddEnv = async () => {
    if (!newKey.trim()) return

    try {
      await window.api.config.setEnv(newKey, newValue)
      setEnvVars({ ...envVars, [newKey]: newValue })
      setNewKey('')
      setNewValue('')
    } catch (err) {
      console.error('Failed to add env:', err)
    }
  }

  const handleDeleteEnv = async (key: string) => {
    try {
      await window.api.config.deleteEnv(key)
      const newEnv = { ...envVars }
      delete newEnv[key]
      setEnvVars(newEnv)
    } catch (err) {
      console.error('Failed to delete env:', err)
    }
  }

  const handleDeleteServer = async (id: string) => {
    if (!confirm('Are you sure you want to delete this server configuration?')) return

    try {
      await window.api.config.deleteServer(id)
      setSavedServers(savedServers.filter((s) => s.id !== id))
    } catch (err) {
      console.error('Failed to delete server:', err)
    }
  }

  const handleExport = async () => {
    try {
      const config = await window.api.config.export()
      const blob = new Blob([config], { type: 'application/json' })
      const url = URL.createObjectURL(blob)
      const a = document.createElement('a')
      a.href = url
      a.download = 'mcplayground-config.json'
      a.click()
      URL.revokeObjectURL(url)
    } catch (err) {
      console.error('Failed to export:', err)
    }
  }

  const handleImport = () => {
    const input = document.createElement('input')
    input.type = 'file'
    input.accept = '.json'
    input.onchange = async (e) => {
      const file = (e.target as HTMLInputElement).files?.[0]
      if (!file) return

      const reader = new FileReader()
      reader.onload = async (e) => {
        const json = e.target?.result as string
        try {
          const result = await window.api.config.import(json)
          if (result.success) {
            await loadData()
            alert('Configuration imported successfully')
          } else {
            alert(`Import failed: ${result.error}`)
          }
        } catch (err) {
          alert(`Import failed: ${err}`)
        }
      }
      reader.readAsText(file)
    }
    input.click()
  }

  return (
    <div className="h-full flex flex-col">
      <header className="bg-gray-800 border-b border-gray-700 px-6 py-4">
        <h2 className="text-2xl font-bold">Settings</h2>
        <p className="text-gray-400 text-sm mt-1">Configure MCPlayground</p>
      </header>

      <div className="flex-1 overflow-y-auto p-6">
        <div className="max-w-2xl space-y-6">
          <div className="card">
            <h3 className="text-lg font-semibold mb-4">Saved Server Configurations</h3>
            {savedServers.length === 0 ? (
              <p className="text-sm text-gray-500">No saved configurations</p>
            ) : (
              <div className="space-y-2">
                {savedServers.map((server) => (
                  <div
                    key={server.id}
                    className="p-3 bg-gray-700 rounded-lg flex items-center justify-between"
                  >
                    <div>
                      <div className="font-medium">{server.name}</div>
                      <div className="text-xs text-gray-400">
                        {server.type.toUpperCase()} • {server.command || server.url}
                      </div>
                    </div>
                    <button
                      onClick={() => handleDeleteServer(server.id)}
                      className="text-red-400 hover:text-red-300 text-sm"
                    >
                      Delete
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>

          <div className="card">
            <h3 className="text-lg font-semibold mb-4">Environment Variables</h3>
            <div className="space-y-3 mb-4">
              {Object.entries(envVars).map(([key, value]) => (
                <div key={key} className="flex items-center gap-3 p-2 bg-gray-700 rounded">
                  <span className="font-medium flex-1">{key}</span>
                  <span className="text-gray-400 flex-1">{value}</span>
                  <button
                    onClick={() => handleDeleteEnv(key)}
                    className="text-red-400 hover:text-red-300"
                  >
                    ✕
                  </button>
                </div>
              ))}
            </div>

            <div className="flex gap-3">
              <input
                type="text"
                value={newKey}
                onChange={(e) => setNewKey(e.target.value)}
                className="input-field flex-1"
                placeholder="Variable name"
              />
              <input
                type="text"
                value={newValue}
                onChange={(e) => setNewValue(e.target.value)}
                className="input-field flex-1"
                placeholder="Value"
              />
              <button onClick={handleAddEnv} className="btn-primary">
                Add
              </button>
            </div>
          </div>

          <div className="card">
            <h3 className="text-lg font-semibold mb-4">Configuration Management</h3>
            <div className="flex gap-3">
              <button onClick={handleExport} className="btn-secondary">
                Export Configuration
              </button>
              <button onClick={handleImport} className="btn-secondary">
                Import Configuration
              </button>
            </div>
          </div>

          <div className="card">
            <h3 className="text-lg font-semibold mb-4">General</h3>
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium mb-2">Theme</label>
                <select className="input-field">
                  <option>Dark</option>
                  <option>Light</option>
                  <option>System</option>
                </select>
              </div>
              <div>
                <label className="block text-sm font-medium mb-2">Language</label>
                <select className="input-field">
                  <option>English</option>
                  <option>中文</option>
                </select>
              </div>
            </div>
          </div>

          <div className="card">
            <h3 className="text-lg font-semibold mb-4">About</h3>
            <div className="space-y-2 text-sm">
              <div className="flex justify-between">
                <span className="text-gray-400">Version</span>
                <span>0.1.0</span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-400">Electron</span>
                <span>32.0.0</span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-400">MCP SDK</span>
                <span>1.0.0</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
