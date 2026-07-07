import Store from 'electron-store'

interface ServerConfig {
  id: string
  name: string
  type: 'stdio' | 'http' | 'sse'
  command?: string
  args?: string[]
  url?: string
  autoConnect?: boolean
}

interface AppConfig {
  servers: ServerConfig[]
  recentServers: string[]
  environmentVariables: Record<string, string>
}

const store = new Store<AppConfig>({
  defaults: {
    servers: [],
    recentServers: [],
    environmentVariables: {},
  },
})

export function saveServerConfig(config: ServerConfig): void {
  const servers = store.get('servers')
  const existingIndex = servers.findIndex((s) => s.id === config.id)

  if (existingIndex >= 0) {
    servers[existingIndex] = config
  } else {
    servers.push(config)
  }

  store.set('servers', servers)
}

export function getServerConfigs(): ServerConfig[] {
  return store.get('servers')
}

export function getServerConfig(id: string): ServerConfig | undefined {
  const servers = store.get('servers')
  return servers.find((s) => s.id === id)
}

export function deleteServerConfig(id: string): void {
  const servers = store.get('servers').filter((s) => s.id !== id)
  store.set('servers', servers)
}

export function addToRecentServers(id: string): void {
  let recent = store.get('recentServers')
  recent = recent.filter((s) => s !== id)
  recent.unshift(id)
  recent = recent.slice(0, 10)
  store.set('recentServers', recent)
}

export function getRecentServers(): string[] {
  return store.get('recentServers')
}

export function setEnvironmentVariable(key: string, value: string): void {
  const env = store.get('environmentVariables')
  env[key] = value
  store.set('environmentVariables', env)
}

export function getEnvironmentVariables(): Record<string, string> {
  return store.get('environmentVariables')
}

export function deleteEnvironmentVariable(key: string): void {
  const env = store.get('environmentVariables')
  delete env[key]
  store.set('environmentVariables', env)
}

export function exportConfig(): string {
  return JSON.stringify({
    servers: store.get('servers'),
    environmentVariables: store.get('environmentVariables'),
  }, null, 2)
}

export function importConfig(json: string): void {
  const config = JSON.parse(json)

  if (typeof config !== 'object' || config === null) {
    throw new Error('Invalid config: must be a JSON object')
  }

  if (config.servers !== undefined) {
    if (!Array.isArray(config.servers)) {
      throw new Error('Invalid config: servers must be an array')
    }
    store.set('servers', config.servers)
  }
  if (config.environmentVariables !== undefined) {
    if (typeof config.environmentVariables !== 'object' || config.environmentVariables === null || Array.isArray(config.environmentVariables)) {
      throw new Error('Invalid config: environmentVariables must be an object')
    }
    store.set('environmentVariables', config.environmentVariables)
  }
}
