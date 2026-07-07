import Database from 'better-sqlite3'
import { app } from 'electron'
import { join } from 'path'

export interface HistoryEntry {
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

export class HistoryDatabase {
  private db: Database.Database

  constructor() {
    const dbPath = join(app.getPath('userData'), 'mcplayground.db')
    this.db = new Database(dbPath)

    this.db.exec(`
      CREATE TABLE IF NOT EXISTS history (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        timestamp INTEGER NOT NULL,
        serverId TEXT NOT NULL,
        serverName TEXT NOT NULL,
        toolName TEXT NOT NULL,
        args TEXT NOT NULL,
        result TEXT,
        duration INTEGER NOT NULL,
        success INTEGER NOT NULL,
        error TEXT
      )
    `)

    this.db.exec(`
      CREATE INDEX IF NOT EXISTS idx_timestamp ON history(timestamp)
    `)

    this.db.exec(`
      CREATE INDEX IF NOT EXISTS idx_server ON history(serverId)
    `)

    this.db.exec(`
      CREATE INDEX IF NOT EXISTS idx_tool ON history(toolName)
    `)
  }

  addEntry(entry: Omit<HistoryEntry, 'id'>): number {
    const stmt = this.db.prepare(`
      INSERT INTO history (timestamp, serverId, serverName, toolName, args, result, duration, success, error)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
    `)

    const result = stmt.run(
      entry.timestamp,
      entry.serverId,
      entry.serverName,
      entry.toolName,
      entry.args,
      entry.result,
      entry.duration,
      entry.success ? 1 : 0,
      entry.error || null
    )

    return result.lastInsertRowid as number
  }

  getEntries(limit = 100, offset = 0): HistoryEntry[] {
    const stmt = this.db.prepare(`
      SELECT * FROM history
      ORDER BY timestamp DESC
      LIMIT ? OFFSET ?
    `)

    return stmt.all(limit, offset) as HistoryEntry[]
  }

  searchEntries(query: string, limit = 100): HistoryEntry[] {
    const stmt = this.db.prepare(`
      SELECT * FROM history
      WHERE toolName LIKE ? OR args LIKE ? OR serverName LIKE ?
      ORDER BY timestamp DESC
      LIMIT ?
    `)

    const searchPattern = `%${query}%`
    return stmt.all(searchPattern, searchPattern, searchPattern, limit) as HistoryEntry[]
  }

  getEntriesByServer(serverId: string, limit = 100): HistoryEntry[] {
    const stmt = this.db.prepare(`
      SELECT * FROM history
      WHERE serverId = ?
      ORDER BY timestamp DESC
      LIMIT ?
    `)

    return stmt.all(serverId, limit) as HistoryEntry[]
  }

  getEntryById(id: number): HistoryEntry | undefined {
    const stmt = this.db.prepare('SELECT * FROM history WHERE id = ?')
    return stmt.get(id) as HistoryEntry | undefined
  }

  deleteEntry(id: number): void {
    const stmt = this.db.prepare('DELETE FROM history WHERE id = ?')
    stmt.run(id)
  }

  clearAll(): void {
    this.db.exec('DELETE FROM history')
  }

  getStats(): { total: number; success: number; failed: number } {
    const stmt = this.db.prepare(`
      SELECT 
        COUNT(*) as total,
        SUM(CASE WHEN success = 1 THEN 1 ELSE 0 END) as success,
        SUM(CASE WHEN success = 0 THEN 1 ELSE 0 END) as failed
      FROM history
    `)

    const result = stmt.get() as { total: number; success: number; failed: number }
    return result
  }

  close(): void {
    this.db.close()
  }
}

let dbInstance: HistoryDatabase | null = null

export function getHistoryDb(): HistoryDatabase {
  if (!dbInstance) {
    dbInstance = new HistoryDatabase()
  }
  return dbInstance
}
