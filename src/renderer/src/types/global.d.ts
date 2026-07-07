import { ElectronAPI } from '@electron-toolkit/preload'

interface MCPServerConfig {
  id: string
  name: string
  type: 'stdio' | 'http' | 'sse'
  command?: string
  args?: string[]
  url?: string
}

interface ServerConnection {
  id: string
  name: string
  type: 'stdio' | 'http' | 'sse'
  status: 'connected' | 'disconnected' | 'error' | 'connecting'
  serverInfo?: {
    name: string
    version: string
    protocolVersion: string
    capabilities: {
      tools?: boolean
      resources?: boolean
      prompts?: boolean
    }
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

interface MCPResource {
  uri: string
  name: string
  description?: string
  mimeType?: string
}

interface ToolCallResult {
  content: Array<{
    type: 'text' | 'image' | 'resource'
    text?: string
    data?: string
    mimeType?: string
  }>
  isError?: boolean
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

interface HistoryStats {
  total: number
  success: number
  failed: number
}

interface ServerConfig {
  id: string
  name: string
  type: 'stdio' | 'http' | 'sse'
  command?: string
  args?: string[]
  url?: string
  autoConnect?: boolean
}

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
  resources?: string[]
}

declare global {
  interface Window {
    electron: ElectronAPI
    api: {
      ping: () => Promise<string>
      mcp: {
        connect: (config: MCPServerConfig) => Promise<{ success: boolean; data?: unknown; error?: string }>
        disconnect: (serverId: string) => Promise<{ success: boolean; error?: string }>
        getConnections: () => Promise<ServerConnection[]>
        listTools: (serverId: string) => Promise<{ success: boolean; data?: MCPTool[]; error?: string }>
        listResources: (serverId: string) => Promise<{ success: boolean; data?: MCPResource[]; error?: string }>
        callTool: (
          serverId: string,
          toolName: string,
          args: Record<string, unknown>
        ) => Promise<{ success: boolean; data?: ToolCallResult; error?: string }>
        readResource: (
          serverId: string,
          uri: string
        ) => Promise<{ success: boolean; data?: unknown; error?: string }>
      }
      history: {
        getEntries: (limit?: number, offset?: number) => Promise<HistoryEntry[]>
        search: (query: string, limit?: number) => Promise<HistoryEntry[]>
        getByServer: (serverId: string, limit?: number) => Promise<HistoryEntry[]>
        getById: (id: number) => Promise<HistoryEntry | undefined>
        delete: (id: number) => Promise<{ success: boolean }>
        clear: () => Promise<{ success: boolean }>
        getStats: () => Promise<HistoryStats>
      }
      config: {
        saveServer: (config: ServerConfig) => Promise<{ success: boolean }>
        getServers: () => Promise<ServerConfig[]>
        getServer: (id: string) => Promise<ServerConfig | undefined>
        deleteServer: (id: string) => Promise<{ success: boolean }>
        addRecent: (id: string) => Promise<{ success: boolean }>
        getRecent: () => Promise<string[]>
        setEnv: (key: string, value: string) => Promise<{ success: boolean }>
        getEnv: () => Promise<Record<string, string>>
        deleteEnv: (key: string) => Promise<{ success: boolean }>
        export: () => Promise<string>
        import: (json: string) => Promise<{ success: boolean; error?: string }>
      }
      test: {
        saveScript: (script: TestScript) => Promise<{ success: boolean }>
        getScripts: () => Promise<TestScript[]>
        getScript: (id: string) => Promise<TestScript | undefined>
        deleteScript: (id: string) => Promise<{ success: boolean }>
        runScript: (code: string, serverId: string) => Promise<TestResult>
      }
      registry: {
        getServers: () => Promise<{ success: boolean; data?: RegistryServer[]; error?: string }>
        search: (query: string) => Promise<{ success: boolean; data?: RegistryServer[]; error?: string }>
        getCategories: () => Promise<{ success: boolean; data?: Array<{ name: string; description: string; servers: string[] }>; error?: string }>
        generateOpenAPI: (tools: unknown, serverName: string, description?: string) => Promise<{ success: boolean; data?: unknown; error?: string }>
        generateTS: (tools: unknown, className: string) => Promise<{ success: boolean; data?: string; error?: string }>
        generatePython: (tools: unknown, className: string) => Promise<{ success: boolean; data?: string; error?: string }>
      }
    }
  }
}
