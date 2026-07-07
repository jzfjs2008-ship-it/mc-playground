import type { MCPTool } from '../mcp/types'

export interface OpenAPISpec {
  openapi: string
  info: {
    title: string
    version: string
    description?: string
  }
  paths: Record<string, unknown>
}

export class SchemaGenerator {
  generateOpenAPISpec(
    tools: MCPTool[],
    serverName: string,
    serverDescription?: string
  ): OpenAPISpec {
    const paths: Record<string, unknown> = {}

    tools.forEach((tool) => {
      const path = `/tools/${tool.name}`
      paths[path] = {
        post: {
          summary: tool.description || tool.name,
          operationId: tool.name,
          requestBody: {
            required: true,
            content: {
              'application/json': {
                schema: tool.inputSchema,
              },
            },
          },
          responses: {
            '200': {
              description: 'Successful response',
              content: {
                'application/json': {
                  schema: {
                    type: 'object',
                    properties: {
                      content: {
                        type: 'array',
                        items: {
                          type: 'object',
                          properties: {
                            type: { type: 'string' },
                            text: { type: 'string' },
                          },
                        },
                      },
                    },
                  },
                },
              },
            },
          },
        },
      }
    })

    return {
      openapi: '3.0.0',
      info: {
        title: serverName,
        version: '1.0.0',
        description: serverDescription,
      },
      paths,
    }
  }

  generateTypeScriptSDK(tools: MCPTool[], className: string): string {
    const methods = tools
      .map((tool) => {
        const params = this.generateTSParams(tool)
        return `
  async ${this.toCamelCase(tool.name)}(${params}): Promise<ToolCallResult> {
    return this.callTool('${tool.name}', args);
  }`
      })
      .join('\n')

    return `// Auto-generated MCP TypeScript SDK
// Generated at: ${new Date().toISOString()}

interface ToolCallResult {
  content: Array<{
    type: 'text' | 'image' | 'resource';
    text?: string;
    data?: string;
  }>;
  isError?: boolean;
}

export class ${className} {
  private callTool: (name: string, args: Record<string, unknown>) => Promise<ToolCallResult>;

  constructor(callTool: (name: string, args: Record<string, unknown>) => Promise<ToolCallResult>) {
    this.callTool = callTool;
  }
${methods}
}
`
  }

  generatePythonSDK(tools: MCPTool[], className: string): string {
    const methods = tools
      .map((tool) => {
        const params = this.generatePythonParams(tool)
        return `
    async def ${this.toSnakeCase(tool.name)}(self, ${params}) -> Dict[str, Any]:
        """${tool.description || tool.name}"""
        return await self.call_tool("${tool.name}", args)`
      })
      .join('\n')

    return `# Auto-generated MCP Python SDK
# Generated at: ${new Date().toISOString()}

from typing import Any, Dict, List, Optional
from dataclasses import dataclass

@dataclass
class ToolCallResult:
    content: List[Dict[str, Any]]
    is_error: Optional[bool] = None


class ${className}:
    def __init__(self, call_tool):
        self.call_tool = call_tool
${methods}
`
  }

  private generateTSParams(tool: MCPTool): string {
    if (!tool.inputSchema.properties || Object.keys(tool.inputSchema.properties).length === 0) {
      return 'args: Record<string, unknown> = {}'
    }
    return 'args: Record<string, unknown>'
  }

  private generatePythonParams(tool: MCPTool): string {
    if (!tool.inputSchema.properties || Object.keys(tool.inputSchema.properties).length === 0) {
      return 'args: Optional[Dict[str, Any]] = None'
    }
    return 'args: Dict[str, Any]'
  }

  private toCamelCase(str: string): string {
    return str
      .split('_')
      .map((word, index) => {
        if (index === 0) return word
        return word.charAt(0).toUpperCase() + word.slice(1)
      })
      .join('')
  }

  private toSnakeCase(str: string): string {
    return str.replace(/[A-Z]/g, (letter) => `_${letter.toLowerCase()}`)
  }
}

export const schemaGenerator = new SchemaGenerator()
