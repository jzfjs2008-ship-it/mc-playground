import { StdioTransport } from './stdio-transport'
import { HTTPTransport } from './http-transport'
import { ServerInfo, MCPTool, MCPResource, MCPPrompt, ToolCallResult, ResourceReadResult } from './types'

export interface MCPServerConfig {
  id: string
  name: string
  type: 'stdio' | 'http' | 'sse'
  command?: string
  args?: string[]
  url?: string
}

export class MCPClient {
  private transport: StdioTransport | HTTPTransport | null = null
  private config: MCPServerConfig
  private serverInfo: ServerInfo | null = null

  constructor(config: MCPServerConfig) {
    this.config = config
  }

  async connect(): Promise<ServerInfo> {
    if (this.config.type === 'stdio') {
      if (!this.config.command) {
        throw new Error('Command is required for stdio transport')
      }
      this.transport = new StdioTransport()
      await this.transport.connect(this.config.command, this.config.args || [])
    } else if (this.config.type === 'http' || this.config.type === 'sse') {
      if (!this.config.url) {
        throw new Error('URL is required for HTTP/SSE transport')
      }
      this.transport = new HTTPTransport(this.config.url)
      await this.transport.connect()
    } else {
      throw new Error(`Unsupported transport type: ${this.config.type}`)
    }

    const result = await this.transport.request('initialize', {
      protocolVersion: '2024-11-05',
      capabilities: {},
      clientInfo: {
        name: 'MCPlayground',
        version: '0.1.0',
      },
    })

    this.serverInfo = result as ServerInfo

    await this.transport.request('notifications/initialized')

    return this.serverInfo
  }

  async disconnect(): Promise<void> {
    if (this.transport) {
      this.transport.disconnect()
      this.transport = null
    }
    this.serverInfo = null
  }

  isConnected(): boolean {
    return this.transport?.isConnected() ?? false
  }

  getServerInfo(): ServerInfo | null {
    return this.serverInfo
  }

  async listTools(): Promise<MCPTool[]> {
    if (!this.transport) {
      throw new Error('Not connected')
    }

    const result = (await this.transport.request('tools/list')) as { tools: MCPTool[] }
    return result.tools || []
  }

  async listResources(): Promise<MCPResource[]> {
    if (!this.transport) {
      throw new Error('Not connected')
    }

    const result = (await this.transport.request('resources/list')) as { resources: MCPResource[] }
    return result.resources || []
  }

  async listPrompts(): Promise<MCPPrompt[]> {
    if (!this.transport) {
      throw new Error('Not connected')
    }

    const result = (await this.transport.request('prompts/list')) as { prompts: MCPPrompt[] }
    return result.prompts || []
  }

  async callTool(name: string, args: Record<string, unknown>): Promise<ToolCallResult> {
    if (!this.transport) {
      throw new Error('Not connected')
    }

    return (await this.transport.request('tools/call', {
      name,
      arguments: args,
    })) as ToolCallResult
  }

  async readResource(uri: string): Promise<ResourceReadResult> {
    if (!this.transport) {
      throw new Error('Not connected')
    }

    return (await this.transport.request('resources/read', { uri })) as ResourceReadResult
  }

  getConfig(): MCPServerConfig {
    return this.config
  }
}
