import { app, BrowserWindow, shell, ipcMain } from 'electron'
import { join } from 'path'
import { electronApp, optimizer, is } from '@electron-toolkit/utils'
import { connectionManager } from './mcp/connection-manager'
import { getHistoryDb } from './history/database'
const historyDb = getHistoryDb()
import {
  saveServerConfig,
  getServerConfigs,
  getServerConfig,
  deleteServerConfig,
  addToRecentServers,
  getRecentServers,
  setEnvironmentVariable,
  getEnvironmentVariables,
  deleteEnvironmentVariable,
  exportConfig,
  importConfig,
} from './config/store'
import { saveTestScript, getTestScript, getAllTestScripts, deleteTestScript } from './testing/storage'
import { TestRunner } from './testing/runner'
import { registryClient } from './registry/client'
import { schemaGenerator } from './registry/schema-generator'
import type { MCPServerConfig } from './mcp/client'

function createWindow(): void {
  const mainWindow = new BrowserWindow({
    width: 1400,
    height: 900,
    minWidth: 1200,
    minHeight: 700,
    show: false,
    autoHideMenuBar: true,
    titleBarStyle: 'hiddenInset',
    trafficLightPosition: { x: 15, y: 10 },
    ...(process.platform === 'linux' ? { icon: join(__dirname, '../../resources/icon.png') } : {}),
    webPreferences: {
      preload: join(__dirname, '../preload/index.js'),
      // Note: sandbox disabled for better-sqlite3 native module compatibility
      // In production, consider using process isolation for untrusted content
      sandbox: false,
      contextIsolation: true,
      nodeIntegration: false
    }
  })

  mainWindow.on('ready-to-show', () => {
    mainWindow.show()
  })

  mainWindow.webContents.setWindowOpenHandler((details) => {
    shell.openExternal(details.url)
    return { action: 'deny' }
  })

  if (is.dev && process.env['ELECTRON_RENDERER_URL']) {
    mainWindow.loadURL(process.env['ELECTRON_RENDERER_URL'])
  } else {
    mainWindow.loadFile(join(__dirname, '../renderer/index.html'))
  }
}

app.whenReady().then(() => {
  electronApp.setAppUserModelId('com.mcplayground')

  app.on('browser-window-created', (_, window) => {
    optimizer.watchWindowShortcuts(window)
  })

  createWindow()

  app.on('activate', function () {
    if (BrowserWindow.getAllWindows().length === 0) createWindow()
  })
})

app.on('window-all-closed', () => {
  if (process.platform !== 'darwin') {
    app.quit()
  }
})

ipcMain.handle('ping', () => 'pong')

// MCP Connection IPC handlers
ipcMain.handle('mcp:connect', async (_event, config: MCPServerConfig) => {
  try {
    const serverInfo = await connectionManager.connect(config)
    return { success: true, data: serverInfo }
  } catch (err) {
    return { success: false, error: err instanceof Error ? err.message : String(err) }
  }
})

ipcMain.handle('mcp:disconnect', async (_event, serverId: string) => {
  try {
    await connectionManager.disconnect(serverId)
    return { success: true }
  } catch (err) {
    return { success: false, error: err instanceof Error ? err.message : String(err) }
  }
})

ipcMain.handle('mcp:getConnections', () => {
  return connectionManager.getAllConnections()
})

ipcMain.handle('mcp:listTools', async (_event, serverId: string) => {
  try {
    const tools = await connectionManager.listTools(serverId)
    return { success: true, data: tools }
  } catch (err) {
    return { success: false, error: err instanceof Error ? err.message : String(err) }
  }
})

ipcMain.handle('mcp:listResources', async (_event, serverId: string) => {
  try {
    const resources = await connectionManager.listResources(serverId)
    return { success: true, data: resources }
  } catch (err) {
    return { success: false, error: err instanceof Error ? err.message : String(err) }
  }
})

ipcMain.handle(
  'mcp:callTool',
  async (_event, serverId: string, toolName: string, args: Record<string, unknown>) => {
    const startTime = Date.now()
    const connection = connectionManager.getConnection(serverId)

    try {
      const result = await connectionManager.callTool(serverId, toolName, args)
      const duration = Date.now() - startTime

      // Save to history
      historyDb.addEntry({
        timestamp: startTime,
        serverId,
        serverName: connection?.name || serverId,
        toolName,
        args: JSON.stringify(args),
        result: JSON.stringify(result),
        duration,
        success: true,
      })

      return { success: true, data: result }
    } catch (err) {
      const duration = Date.now() - startTime
      const error = err instanceof Error ? err.message : String(err)

      // Save to history
      historyDb.addEntry({
        timestamp: startTime,
        serverId,
        serverName: connection?.name || serverId,
        toolName,
        args: JSON.stringify(args),
        result: '',
        duration,
        success: false,
        error,
      })

      return { success: false, error }
    }
  }
)

ipcMain.handle('mcp:readResource', async (_event, serverId: string, uri: string) => {
  try {
    const result = await connectionManager.readResource(serverId, uri)
    return { success: true, data: result }
  } catch (err) {
    return { success: false, error: err instanceof Error ? err.message : String(err) }
  }
})

app.on('before-quit', async () => {
  await connectionManager.disconnectAll()
  historyDb.close()
})

// History IPC handlers
ipcMain.handle('history:getEntries', (_event, limit?: number, offset?: number) => {
  return historyDb.getEntries(limit, offset)
})

ipcMain.handle('history:search', (_event, query: string, limit?: number) => {
  return historyDb.searchEntries(query, limit)
})

ipcMain.handle('history:getByServer', (_event, serverId: string, limit?: number) => {
  return historyDb.getEntriesByServer(serverId, limit)
})

ipcMain.handle('history:getById', (_event, id: number) => {
  return historyDb.getEntryById(id)
})

ipcMain.handle('history:delete', (_event, id: number) => {
  historyDb.deleteEntry(id)
  return { success: true }
})

ipcMain.handle('history:clear', () => {
  historyDb.clearAll()
  return { success: true }
})

ipcMain.handle('history:getStats', () => {
  return historyDb.getStats()
})

// Config IPC handlers
ipcMain.handle('config:saveServer', (_event, config: unknown) => {
  saveServerConfig(config as { id: string; name: string; type: 'stdio' | 'http' | 'sse'; command?: string; args?: string[]; url?: string; autoConnect?: boolean })
  return { success: true }
})

ipcMain.handle('config:getServers', () => {
  return getServerConfigs()
})

ipcMain.handle('config:getServer', (_event, id: string) => {
  return getServerConfig(id)
})

ipcMain.handle('config:deleteServer', (_event, id: string) => {
  deleteServerConfig(id)
  return { success: true }
})

ipcMain.handle('config:addRecent', (_event, id: string) => {
  addToRecentServers(id)
  return { success: true }
})

ipcMain.handle('config:getRecent', () => {
  return getRecentServers()
})

ipcMain.handle('config:setEnv', (_event, key: string, value: string) => {
  setEnvironmentVariable(key, value)
  return { success: true }
})

ipcMain.handle('config:getEnv', () => {
  return getEnvironmentVariables()
})

ipcMain.handle('config:deleteEnv', (_event, key: string) => {
  deleteEnvironmentVariable(key)
  return { success: true }
})

ipcMain.handle('config:export', () => {
  return exportConfig()
})

ipcMain.handle('config:import', (_event, json: string) => {
  try {
    importConfig(json)
    return { success: true }
  } catch (err) {
    return { success: false, error: err instanceof Error ? err.message : String(err) }
  }
})

// Test IPC handlers
ipcMain.handle('test:saveScript', (_event, script: unknown) => {
  saveTestScript(script as { id: string; name: string; code: string; serverId: string; createdAt: number; updatedAt: number })
  return { success: true }
})

ipcMain.handle('test:getScripts', () => {
  return getAllTestScripts()
})

ipcMain.handle('test:getScript', (_event, id: string) => {
  return getTestScript(id)
})

ipcMain.handle('test:deleteScript', (_event, id: string) => {
  deleteTestScript(id)
  return { success: true }
})

ipcMain.handle('test:runScript', async (_event, code: string, _serverId: string) => {
  try {
    const runner = new TestRunner()
    const context = runner.createContext('test-tool', {}, { success: true }, 100)
    const result = await runner.runScript(code, context)
    
    const passed = result.assertions.every(a => a.passed)
    return {
      status: passed ? 'passed' : 'failed',
      assertions: result.assertions,
      duration: 100,
      error: result.error
    }
  } catch (err) {
    return {
      status: 'failed',
      assertions: [],
      duration: 0,
      error: err instanceof Error ? err.message : String(err)
    }
  }
})

// Registry IPC handlers
ipcMain.handle('registry:getServers', async () => {
  try {
    const registry = await registryClient.fetchOfficialRegistry()
    return { success: true, data: registry.servers }
  } catch (err) {
    return { success: false, error: err instanceof Error ? err.message : String(err) }
  }
})

ipcMain.handle('registry:search', async (_event, query: string) => {
  try {
    const servers = await registryClient.searchServers(query)
    return { success: true, data: servers }
  } catch (err) {
    return { success: false, error: err instanceof Error ? err.message : String(err) }
  }
})

ipcMain.handle('registry:getCategories', async () => {
  try {
    const registry = await registryClient.fetchOfficialRegistry()
    return { success: true, data: registry.categories }
  } catch (err) {
    return { success: false, error: err instanceof Error ? err.message : String(err) }
  }
})

ipcMain.handle('registry:generateOpenAPI', async (_event, tools: unknown, serverName: string, description?: string) => {
  try {
    const spec = schemaGenerator.generateOpenAPISpec(tools as [], serverName, description)
    return { success: true, data: spec }
  } catch (err) {
    return { success: false, error: err instanceof Error ? err.message : String(err) }
  }
})

ipcMain.handle('registry:generateTS', async (_event, tools: unknown, className: string) => {
  try {
    const sdk = schemaGenerator.generateTypeScriptSDK(tools as [], className)
    return { success: true, data: sdk }
  } catch (err) {
    return { success: false, error: err instanceof Error ? err.message : String(err) }
  }
})

ipcMain.handle('registry:generatePython', async (_event, tools: unknown, className: string) => {
  try {
    const sdk = schemaGenerator.generatePythonSDK(tools as [], className)
    return { success: true, data: sdk }
  } catch (err) {
    return { success: false, error: err instanceof Error ? err.message : String(err) }
  }
})
