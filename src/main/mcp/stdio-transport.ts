import { ChildProcess, spawn } from 'child_process'
import { EventEmitter } from 'events'
import { validateCommand, sanitizeArgs } from '../security/command-validator'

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

export class StdioTransport extends EventEmitter {
  private process: ChildProcess | null = null
  private requestId = 0
  private pendingRequests = new Map<
    number,
    { resolve: (value: unknown) => void; reject: (error: Error) => void }
  >()
  private buffer = ''

  async connect(command: string, args: string[] = []): Promise<void> {
    if (!validateCommand(command)) {
      throw new Error(`Command not allowed: ${command}`)
    }

    const sanitizedArgs = sanitizeArgs(args)

    this.process = spawn(command, sanitizedArgs, {
      stdio: ['pipe', 'pipe', 'pipe'],
    })

    if (!this.process.stdin || !this.process.stdout) {
      throw new Error('Failed to create stdio streams')
    }

    this.process.stdout.on('data', (data: Buffer) => {
      this.buffer += data.toString()
      this.processBuffer()
    })

    if (this.process.stderr) {
      this.process.stderr.on('data', (data: Buffer) => {
        this.emit('error', data.toString())
      })
    }

    this.process.on('error', (err) => {
      this.emit('error', err)
    })

    this.process.on('exit', (code) => {
      this.emit('exit', code)
    })

    await new Promise<void>((resolve, reject) => {
      if (!this.process) {
        reject(new Error('Process not created'))
        return
      }

      this.process.once('spawn', () => resolve())
      this.process.once('error', reject)
    })
  }

  private processBuffer(): void {
    const lines = this.buffer.split('\n')
    this.buffer = lines.pop() || ''

    for (const line of lines) {
      if (line.trim()) {
        try {
          const response: JSONRPCResponse = JSON.parse(line)
          const pending = this.pendingRequests.get(response.id)
          if (pending) {
            this.pendingRequests.delete(response.id)
            if (response.error) {
              pending.reject(new Error(response.error.message))
            } else {
              pending.resolve(response.result)
            }
          }
        } catch (err) {
          this.emit('error', err)
        }
      }
    }
  }

  async request(method: string, params?: unknown): Promise<unknown> {
    return new Promise((resolve, reject) => {
      if (!this.process?.stdin) {
        reject(new Error('Not connected'))
        return
      }

      const id = ++this.requestId
      const request: JSONRPCRequest = {
        jsonrpc: '2.0',
        id,
        method,
        params,
      }

      this.pendingRequests.set(id, { resolve, reject })
      this.process.stdin.write(JSON.stringify(request) + '\n')
    })
  }

  disconnect(): void {
    if (this.process) {
      this.process.kill()
      this.process = null
    }
    this.pendingRequests.clear()
  }

  isConnected(): boolean {
    return this.process !== null && !this.process.killed
  }
}
