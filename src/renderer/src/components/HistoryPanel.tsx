import { useState, useEffect } from 'react'
import JsonViewer from './JsonViewer'

// eslint-disable-next-line @typescript-eslint/no-var-requires
const { FixedSizeList } = require('react-window')

function safeJsonParse(text: string): Record<string, unknown> {
  try {
    return JSON.parse(text)
  } catch {
    return { __parseError: true, raw: text }
  }
}

interface HistoryEntry {
  id: number
  timestamp: number
  serverId: string
  serverName: string
  toolName: string
  args: string
  result: string
  duration: number
  success: boolean
  error?: string
}

interface Props {
  onReplay: (entry: HistoryEntry) => void
}

export default function HistoryPanel({ onReplay }: Props) {
  const [entries, setEntries] = useState<HistoryEntry[]>([])
  const [searchQuery, setSearchQuery] = useState('')
  const [selectedEntry, setSelectedEntry] = useState<HistoryEntry | null>(null)
  const [stats, setStats] = useState({ total: 0, success: 0, failed: 0 })

  useEffect(() => {
    loadHistory()
  }, [])

  const loadHistory = async () => {
    try {
      const [entriesData, statsData] = await Promise.all([
        window.api.history.getEntries(100),
        window.api.history.getStats(),
      ])
      setEntries(entriesData)
      setStats(statsData)
    } catch (err) {
      console.error('Failed to load history:', err)
    }
  }

  const handleSearch = async () => {
    try {
      if (searchQuery) {
        const results = await window.api.history.search(searchQuery, 100)
        setEntries(results)
      } else {
        loadHistory()
      }
    } catch (err) {
      console.error('Failed to search:', err)
    }
  }

  const handleDelete = async (id: number) => {
    try {
      await window.api.history.delete(id)
      await loadHistory()
      if (selectedEntry?.id === id) {
        setSelectedEntry(null)
      }
    } catch (err) {
      console.error('Failed to delete:', err)
    }
  }

  const handleClearAll = async () => {
    if (confirm('Are you sure you want to clear all history?')) {
      try {
        await window.api.history.clear()
        await loadHistory()
        setSelectedEntry(null)
      } catch (err) {
        console.error('Failed to clear:', err)
      }
    }
  }

  const formatDate = (timestamp: number) => {
    const date = new Date(timestamp)
    return date.toLocaleString()
  }

  const formatDuration = (ms: number) => {
    if (ms < 1000) return `${ms}ms`
    return `${(ms / 1000).toFixed(2)}s`
  }

  const HistoryItem = ({ index, style }: { index: number; style: React.CSSProperties }) => {
    const entry = entries[index]
    return (
      <div
        style={style}
        onClick={() => setSelectedEntry(entry)}
        className={`px-3 py-2 cursor-pointer transition-colors border-b border-gray-700 ${
          selectedEntry?.id === entry.id ? 'bg-blue-600' : 'hover:bg-gray-700'
        }`}
      >
        <div className="flex items-center justify-between mb-1">
          <span className="font-medium text-sm">{entry.toolName}</span>
          <span
            className={`text-xs px-2 py-1 rounded ${
              entry.success ? 'bg-green-600' : 'bg-red-600'
            }`}
          >
            {entry.success ? 'Success' : 'Failed'}
          </span>
        </div>
        <div className="text-xs text-gray-400 mb-1">{entry.serverName}</div>
        <div className="flex items-center justify-between text-xs text-gray-500">
          <span>{formatDate(entry.timestamp)}</span>
          <span>{formatDuration(entry.duration)}</span>
        </div>
      </div>
    )
  }

  return (
    <div className="h-full flex flex-col">
      <div className="p-4 border-b border-gray-700">
        <div className="flex items-center justify-between mb-3">
          <h3 className="text-lg font-semibold">Request History</h3>
          <div className="text-sm text-gray-400">
            {stats.total} total • {stats.success} success • {stats.failed} failed
          </div>
        </div>

        <div className="flex gap-2">
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && handleSearch()}
            className="input-field flex-1"
            placeholder="Search by tool name, args, or server..."
          />
          <button onClick={handleSearch} className="btn-secondary">
            Search
          </button>
          <button onClick={handleClearAll} className="btn-secondary text-red-400">
            Clear All
          </button>
        </div>
      </div>

      <div className="flex-1 flex overflow-hidden">
        <div className="w-1/2 border-r border-gray-700">
          {entries.length === 0 ? (
            <div className="p-4 text-center text-gray-500">No history yet</div>
          ) : (
            <FixedSizeList
              height={600}
              itemCount={entries.length}
              itemSize={80}
              width="100%"
              className="scrollbar-thin"
            >
              {HistoryItem}
            </FixedSizeList>
          )}
        </div>

        <div className="w-1/2 overflow-y-auto p-4">
          {selectedEntry ? (
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <h4 className="font-semibold">Request Details</h4>
                <div className="flex gap-2">
                  <button
                    onClick={() => onReplay(selectedEntry)}
                    className="btn-primary text-sm"
                  >
                    Replay
                  </button>
                  <button
                    onClick={() => handleDelete(selectedEntry.id)}
                    className="btn-secondary text-sm text-red-400"
                  >
                    Delete
                  </button>
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium mb-2">Tool</label>
                <div className="text-sm bg-gray-700 p-2 rounded">{selectedEntry.toolName}</div>
              </div>

              <div>
                <label className="block text-sm font-medium mb-2">Arguments</label>
                <JsonViewer data={safeJsonParse(selectedEntry.args)} />
              </div>

              {selectedEntry.success && selectedEntry.result && (
                <div>
                  <label className="block text-sm font-medium mb-2">Result</label>
                  <JsonViewer data={safeJsonParse(selectedEntry.result)} />
                </div>
              )}

              {selectedEntry.error && (
                <div>
                  <label className="block text-sm font-medium mb-2">Error</label>
                  <div className="text-sm bg-red-900/20 border border-red-700 p-2 rounded text-red-400">
                    {selectedEntry.error}
                  </div>
                </div>
              )}

              <div className="text-xs text-gray-500">
                Duration: {formatDuration(selectedEntry.duration)}
              </div>
            </div>
          ) : (
            <div className="text-center text-gray-500 mt-8">
              Select an entry to view details
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
