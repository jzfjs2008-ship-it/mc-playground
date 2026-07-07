import type { Registry, RegistryServer } from './types'

export class RegistryClient {
  private cache: Map<string, Registry> = new Map()
  private cacheExpiry = 3600000 // 1 hour

  async fetchOfficialRegistry(): Promise<Registry> {
    const cached = this.cache.get('official')
    if (cached && Date.now() - cached.lastUpdated < this.cacheExpiry) {
      return cached
    }

    // 模拟官方 Registry 数据（实际应从 GitHub API 获取）
    const registry: Registry = {
      name: 'MCP Official Registry',
      url: 'https://github.com/modelcontextprotocol/servers',
      lastUpdated: Date.now(),
      servers: [
        {
          name: 'Filesystem MCP Server',
          description: 'Read and write files from the local filesystem',
          repository: 'https://github.com/modelcontextprotocol/server-filesystem',
          author: 'modelcontextprotocol',
          stars: 1240,
          category: 'filesystem',
          tags: ['files', 'io', 'local'],
          installCommand: 'npm install -g @modelcontextprotocol/server-filesystem',
          config: {
            type: 'stdio',
            command: 'mcp-server-filesystem',
            args: ['.'],
          },
          tools: ['read_file', 'write_file', 'list_directory', 'search_files'],
        },
        {
          name: 'GitHub MCP Server',
          description: 'Interact with GitHub repositories, issues, and pull requests',
          repository: 'https://github.com/modelcontextprotocol/server-github',
          author: 'modelcontextprotocol',
          stars: 890,
          category: 'api',
          tags: ['github', 'api', 'vcs'],
          installCommand: 'npm install -g @modelcontextprotocol/server-github',
          config: {
            type: 'stdio',
            command: 'mcp-server-github',
          },
          tools: ['create_issue', 'list_repos', 'search_code'],
        },
        {
          name: 'PostgreSQL MCP Server',
          description: 'Query and manage PostgreSQL databases',
          repository: 'https://github.com/modelcontextprotocol/server-postgres',
          author: 'modelcontextprotocol',
          stars: 567,
          category: 'database',
          tags: ['postgres', 'sql', 'database'],
          installCommand: 'npm install -g @modelcontextprotocol/server-postgres',
          config: {
            type: 'stdio',
            command: 'mcp-server-postgres',
          },
          tools: ['query', 'insert', 'update', 'delete'],
        },
        {
          name: 'Slack MCP Server',
          description: 'Send messages and interact with Slack workspaces',
          repository: 'https://github.com/modelcontextprotocol/server-slack',
          author: 'modelcontextprotocol',
          stars: 432,
          category: 'communication',
          tags: ['slack', 'messaging', 'chat'],
          installCommand: 'npm install -g @modelcontextprotocol/server-slack',
          config: {
            type: 'stdio',
            command: 'mcp-server-slack',
          },
          tools: ['send_message', 'list_channels', 'get_user'],
        },
        {
          name: 'Brave Search MCP Server',
          description: 'Search the web using Brave Search API',
          repository: 'https://github.com/modelcontextprotocol/server-brave-search',
          author: 'modelcontextprotocol',
          stars: 321,
          category: 'search',
          tags: ['search', 'web', 'brave'],
          installCommand: 'npm install -g @modelcontextprotocol/server-brave-search',
          config: {
            type: 'stdio',
            command: 'mcp-server-brave-search',
          },
          tools: ['search', 'search_images', 'search_news'],
        },
      ],
      categories: [
        {
          name: 'filesystem',
          description: 'File system operations',
          servers: ['Filesystem MCP Server'],
        },
        {
          name: 'api',
          description: 'API integrations',
          servers: ['GitHub MCP Server'],
        },
        {
          name: 'database',
          description: 'Database operations',
          servers: ['PostgreSQL MCP Server'],
        },
        {
          name: 'communication',
          description: 'Communication platforms',
          servers: ['Slack MCP Server'],
        },
        {
          name: 'search',
          description: 'Search engines',
          servers: ['Brave Search MCP Server'],
        },
      ],
    }

    this.cache.set('official', registry)
    return registry
  }

  async searchServers(query: string): Promise<RegistryServer[]> {
    const registry = await this.fetchOfficialRegistry()
    const lowerQuery = query.toLowerCase()

    return registry.servers.filter(
      (server) =>
        server.name.toLowerCase().includes(lowerQuery) ||
        server.description.toLowerCase().includes(lowerQuery) ||
        server.tags.some((tag) => tag.toLowerCase().includes(lowerQuery))
    )
  }

  async getServersByCategory(category: string): Promise<RegistryServer[]> {
    const registry = await this.fetchOfficialRegistry()
    return registry.servers.filter((server) => server.category === category)
  }

  async getServerByName(name: string): Promise<RegistryServer | undefined> {
    const registry = await this.fetchOfficialRegistry()
    return registry.servers.find((server) => server.name === name)
  }

  clearCache(): void {
    this.cache.clear()
  }
}

export const registryClient = new RegistryClient()
