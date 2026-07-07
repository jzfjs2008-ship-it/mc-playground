import { MCPClient, MCPServerConfig } from './client'
import { ServerInfo, MCPTool, MCPResource, ToolCallResult, ResourceReadResult } from './types'
import { handleError } from '../utils/error'

export interface ServerConnection {
  id: string
  name: string
  type: 'stdio' | 'http' | 'sse'
  status: 'connected' | 'disconnected' | 'error' | 'connecting'
  serverInfo?: ServerInfo
  error?: string
}

class ConnectionManager {
  private clients = new Map<string, MCPClient>()
  private connections = new Map<string, ServerConnection>()

  async connect(config: MCPServerConfig): Promise<ServerInfo> {
    const existing = this.clients.get(config.id)
    if (existing && existing.isConnected()) {
      throw new Error(`Server ${config.id} is already connected`)
    }

    this.connections.set(config.id, {
      id: config.id,
      name: config.name,
      type: config.type,
      status: 'connecting',
    })

    try {
      const client = new MCPClient(config)
      const serverInfo = await client.connect()

      this.clients.set(config.id, client)
      this.connections.set(config.id, {
        id: config.id,
        name: config.name,
        type: config.type,
        status: 'connected',
        serverInfo,
      })

      return serverInfo
    } catch (err) {
      const errorResult = handleError(err)
      this.connections.set(config.id, {
        id: config.id,
        name: config.name,
        type: config.type,
        status: 'error',
        error: errorResult.error,
      })
      throw err
    }
  }

  async disconnect(id: string): Promise<void> {
    const client = this.clients.get(id)
    if (client) {
      await client.disconnect()
      this.clients.delete(id)
    }

    const connection = this.connections.get(id)
    if (connection) {
      this.connections.set(id, {
        ...connection,
        status: 'disconnected',
      })
    }
  }

  async disconnectAll(): Promise<void> {
    const promises = Array.from(this.clients.keys()).map((id) => this.disconnect(id))
    await Promise.all(promises)
  }

  getConnection(id: string): ServerConnection | undefined {
    return this.connections.get(id)
  }

  getAllConnections(): ServerConnection[] {
    return Array.from(this.connections.values())
  }

  async listTools(serverId: string): Promise<MCPTool[]> {
    const client = this.clients.get(serverId)
    if (!client || !client.isConnected()) {
      throw new Error(`Server ${serverId} is not connected`)
    }
    return client.listTools()
  }

  async listResources(serverId: string): Promise<MCPResource[]> {
    const client = this.clients.get(serverId)
    if (!client || !client.isConnected()) {
      throw new Error(`Server ${serverId} is not connected`)
    }
    return client.listResources()
  }

  async callTool(
    serverId: string,
    toolName: string,
    args: Record<string, unknown>
  ): Promise<ToolCallResult> {
    const client = this.clients.get(serverId)
    if (!client || !client.isConnected()) {
      throw new Error(`Server ${serverId} is not connected`)
    }
    return client.callTool(toolName, args)
  }

  async readResource(serverId: string, uri: string): Promise<ResourceReadResult> {
    const client = this.clients.get(serverId)
    if (!client || !client.isConnected()) {
      throw new Error(`Server ${serverId} is not connected`)
    }
    return client.readResource(uri)
  }
}

export const connectionManager = new ConnectionManager()
