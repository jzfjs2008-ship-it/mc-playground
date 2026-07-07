import { contextBridge, ipcRenderer } from 'electron'
import { electronAPI } from '@electron-toolkit/preload'

const api = {
  ping: () => ipcRenderer.invoke('ping'),
  mcp: {
    connect: (config: unknown) => ipcRenderer.invoke('mcp:connect', config),
    disconnect: (serverId: string) => ipcRenderer.invoke('mcp:disconnect', serverId),
    getConnections: () => ipcRenderer.invoke('mcp:getConnections'),
    listTools: (serverId: string) => ipcRenderer.invoke('mcp:listTools', serverId),
    listResources: (serverId: string) => ipcRenderer.invoke('mcp:listResources', serverId),
    callTool: (serverId: string, toolName: string, args: Record<string, unknown>) =>
      ipcRenderer.invoke('mcp:callTool', serverId, toolName, args),
    readResource: (serverId: string, uri: string) =>
      ipcRenderer.invoke('mcp:readResource', serverId, uri),
  },
  history: {
    getEntries: (limit?: number, offset?: number) =>
      ipcRenderer.invoke('history:getEntries', limit, offset),
    search: (query: string, limit?: number) => ipcRenderer.invoke('history:search', query, limit),
    getByServer: (serverId: string, limit?: number) =>
      ipcRenderer.invoke('history:getByServer', serverId, limit),
    getById: (id: number) => ipcRenderer.invoke('history:getById', id),
    delete: (id: number) => ipcRenderer.invoke('history:delete', id),
    clear: () => ipcRenderer.invoke('history:clear'),
    getStats: () => ipcRenderer.invoke('history:getStats'),
  },
  config: {
    saveServer: (config: unknown) => ipcRenderer.invoke('config:saveServer', config),
    getServers: () => ipcRenderer.invoke('config:getServers'),
    getServer: (id: string) => ipcRenderer.invoke('config:getServer', id),
    deleteServer: (id: string) => ipcRenderer.invoke('config:deleteServer', id),
    addRecent: (id: string) => ipcRenderer.invoke('config:addRecent', id),
    getRecent: () => ipcRenderer.invoke('config:getRecent'),
    setEnv: (key: string, value: string) => ipcRenderer.invoke('config:setEnv', key, value),
    getEnv: () => ipcRenderer.invoke('config:getEnv'),
    deleteEnv: (key: string) => ipcRenderer.invoke('config:deleteEnv', key),
    export: () => ipcRenderer.invoke('config:export'),
    import: (json: string) => ipcRenderer.invoke('config:import', json),
  },
  test: {
    saveScript: (script: unknown) => ipcRenderer.invoke('test:saveScript', script),
    getScripts: () => ipcRenderer.invoke('test:getScripts'),
    getScript: (id: string) => ipcRenderer.invoke('test:getScript', id),
    deleteScript: (id: string) => ipcRenderer.invoke('test:deleteScript', id),
    runScript: (code: string, serverId: string) => ipcRenderer.invoke('test:runScript', code, serverId),
  },
  registry: {
    getServers: () => ipcRenderer.invoke('registry:getServers'),
    search: (query: string) => ipcRenderer.invoke('registry:search', query),
    getCategories: () => ipcRenderer.invoke('registry:getCategories'),
    generateOpenAPI: (tools: unknown, serverName: string, description?: string) =>
      ipcRenderer.invoke('registry:generateOpenAPI', tools, serverName, description),
    generateTS: (tools: unknown, className: string) =>
      ipcRenderer.invoke('registry:generateTS', tools, className),
    generatePython: (tools: unknown, className: string) =>
      ipcRenderer.invoke('registry:generatePython', tools, className),
  },
}

if (process.contextIsolated) {
  try {
    contextBridge.exposeInMainWorld('electron', electronAPI)
    contextBridge.exposeInMainWorld('api', api)
  } catch (error) {
    console.error(error)
  }
} else {
  window.electron = electronAPI
  window.api = api
}
