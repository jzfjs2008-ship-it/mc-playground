import path from 'path'

/**
 * Whitelist of allowed MCP server commands
 */
const ALLOWED_COMMANDS = [
  'mcp-server-filesystem',
  'mcp-server-github',
  'mcp-server-postgres',
  'mcp-server-slack',
  'mcp-server-brave-search',
  'npx',
  'node',
]

/**
 * Validates if a command is allowed to be executed
 * @param command - The command to validate
 * @returns True if command is whitelisted or is an npx @modelcontextprotocol package
 */
export function validateCommand(command: string): boolean {
  const baseName = path.basename(command)
  
  if (ALLOWED_COMMANDS.includes(baseName)) {
    return true
  }
  
  if (command.startsWith('npx @modelcontextprotocol/')) {
    return true
  }
  
  return false
}

/**
 * Sanitizes command arguments to prevent shell injection
 * @param args - Array of command arguments
 * @returns Sanitized arguments array
 * @throws Error if arguments contain shell metacharacters
 */
export function sanitizeArgs(args: string[]): string[] {
  return args.map((arg) => {
    if (arg.includes(';') || arg.includes('|') || arg.includes('&')) {
      throw new Error('Invalid argument: contains shell metacharacters')
    }
    return arg
  })
}
