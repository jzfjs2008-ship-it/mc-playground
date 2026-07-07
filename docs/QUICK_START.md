# 快速开始指南

## 启动应用

### 开发模式
```bash
npm run dev
```

### 生产模式
```bash
npm run build
npm run preview
```

## 连接第一个 MCP Server

### 方法 1: 使用 STDIO（推荐）

#### 安装 MCP Server
```bash
# Filesystem Server（文件操作）
npm install -g @modelcontextprotocol/server-filesystem

# 或者使用 npx（无需安装）
npx @modelcontextprotocol/server-filesystem /path/to/directory
```

#### 在 MCPlayground 中连接
1. 点击右上角 "New Connection" 按钮
2. 填写配置：
   - **Name**: My Filesystem Server
   - **Transport Type**: STDIO
   - **Command**: `mcp-server-filesystem` 或 `npx @modelcontextprotocol/server-filesystem`
   - **Arguments**: `/path/to/your/directory`
3. 点击 "Connect"

#### 可用工具
连接成功后，你将看到以下工具：
- `read_file` - 读取文件内容
- `write_file` - 写入文件
- `list_directory` - 列出目录内容
- `search_files` - 搜索文件

### 方法 2: 使用 HTTP

#### 启动 MCP HTTP Server
```bash
# 示例：启动一个简单的 MCP HTTP Server
node your-mcp-http-server.js
```

#### 在 MCPlayground 中连接
1. 点击 "New Connection"
2. 填写配置：
   - **Name**: My HTTP Server
   - **Transport Type**: HTTP
   - **URL**: `http://localhost:3000`
3. 点击 "Connect"

## 测试工具调用

### 示例 1: 读取文件
1. 选择已连接的 Server
2. 选择 `read_file` 工具
3. 输入参数：
   ```json
   {
     "path": "example.txt"
   }
   ```
4. 点击 "Execute"
5. 查看响应结果

### 示例 2: 列出目录
1. 选择 `list_directory` 工具
2. 输入参数：
   ```json
   {
     "path": "."
   }
   ```
3. 执行并查看结果

## 常见问题

### Q: 连接失败怎么办？
**A**: 检查以下几点：
- Command 是否正确（使用 `which mcp-server-filesystem` 或 `where mcp-server-filesystem` 检查）
- Arguments 路径是否存在
- 查看 Console 中的错误信息

### Q: 工具调用失败？
**A**: 
- 检查参数格式是否正确（必须是有效的 JSON）
- 检查参数是否符合工具的 inputSchema
- 查看响应中的错误信息

### Q: 如何查看 Server 的详细信息？
**A**: 
- 连接成功后，Server 卡片会显示 Server 名称和版本
- 点击 Server 卡片查看可用工具列表

## 下一步

- 探索不同的 MCP Server
- 尝试复杂的工具调用
- 使用 Test 页面编写测试脚本
- 在 Settings 页面配置环境变量

## 推荐的 MCP Server

### 官方 Server
1. **@modelcontextprotocol/server-filesystem** - 文件系统操作
2. **@modelcontextprotocol/server-postgres** - PostgreSQL 数据库
3. **@modelcontextprotocol/server-slack** - Slack 集成

### 社区 Server
浏览 MCP Registry（在应用的 Registry 页面）发现更多 Server。

## 开发提示

### 调试主进程
在开发模式下，主进程的日志会输出到终端。

### 调试渲染进程
使用 Chrome DevTools：
- Windows/Linux: `Ctrl+Shift+I`
- macOS: `Cmd+Option+I`

### 查看所有连接
```javascript
// 在 DevTools Console 中
await window.api.mcp.getConnections()
```

### 手动调用工具
```javascript
// 在 DevTools Console 中
await window.api.mcp.callTool('server-id', 'tool-name', { arg1: 'value1' })
```
