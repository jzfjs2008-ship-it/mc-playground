import { EventEmitter } from 'events'

interface JSONRPCRequest {
  jsonrpc: '2.0'
  id: number
  method: string
  params?: unknown
}

interface JSONRPCResponse {
  jsonrpc: '2.0'
  id: number
  result?: unknown
  error?: {
    code: number
    message: string
    data?: unknown
  }
}

export class HTTPTransport extends EventEmitter {
  private baseUrl: string
  private requestId = 0
  private connected = false

  constructor(baseUrl: string) {
    super()
    this.baseUrl = baseUrl.replace(/\/$/, '')
  }

  async connect(): Promise<void> {
    try {
      await this.request('initialize', {
        protocolVersion: '2024-11-05',
        capabilities: {},
        clientInfo: {
          name: 'MCPlayground',
          version: '0.1.0',
        },
      })
      this.connected = true
    } catch (err) {
      this.connected = false
      this.emit('error', err)
      throw err
    }
  }

  async request(method: string, params?: unknown): Promise<unknown> {
    const id = ++this.requestId
    const request: JSONRPCRequest = {
      jsonrpc: '2.0',
      id,
      method,
      params,
    }

    try {
      const response = await fetch(`${this.baseUrl}/mcp`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(request),
      })

      if (!response.ok) {
        throw new Error(`HTTP ${response.status}: ${response.statusText}`)
      }

      const data: JSONRPCResponse = await response.json()

      if (data.error) {
        throw new Error(data.error.message)
      }

      return data.result
    } catch (err) {
      this.emit('error', err)
      throw err
    }
  }

  disconnect(): void {
    this.connected = false
    this.emit('disconnected')
  }

  isConnected(): boolean {
    return this.connected
  }
}
