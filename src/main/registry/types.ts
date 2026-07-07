export interface RegistryServer {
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

export interface RegistryCategory {
  name: string
  description: string
  servers: string[]
}

export interface Registry {
  name: string
  url: string
  servers: RegistryServer[]
  categories: RegistryCategory[]
  lastUpdated: number
}
