# 测试脚本示例

## 基础示例

### 1. 简单断言测试
```javascript
// 测试响应是否存在
pm.test('response should exist', () => {
  if (!pm.response.data) {
    throw new Error('Response data is missing')
  }
})

// 测试响应时间
pm.test('response time should be fast', () => {
  if (pm.response.duration > 1000) {
    throw new Error('Response took too long')
  }
})
```

### 2. 数据结构验证
```javascript
pm.test('response should have correct structure', () => {
  const data = pm.response.data
  
  // 检查是否为对象
  if (typeof data !== 'object') {
    throw new Error('Response should be an object')
  }
  
  // 检查必需字段
  if (!data.content) {
    throw new Error('Response should have content field')
  }
  
  // 检查数组
  if (!Array.isArray(data.content)) {
    throw new Error('Content should be an array')
  }
})
```

### 3. 字段值验证
```javascript
pm.test('status should be success', () => {
  const data = pm.response.data
  
  if (data.status !== 'success') {
    throw new Error(`Expected status 'success' but got '${data.status}'`)
  }
})

pm.test('content should not be empty', () => {
  const data = pm.response.data
  
  if (data.content.length === 0) {
    throw new Error('Content array is empty')
  }
})
```

---

## 高级示例

### 4. 多个断言组合
```javascript
pm.test('complete response validation', () => {
  const data = pm.response.data
  
  // 验证结构
  if (typeof data !== 'object') throw new Error('Not an object')
  if (!data.content) throw new Error('Missing content')
  if (!Array.isArray(data.content)) throw new Error('Content not array')
  
  // 验证内容
  if (data.content.length === 0) throw new Error('Empty content')
  
  // 验证第一项
  const first = data.content[0]
  if (!first.type) throw new Error('Missing type field')
  if (!first.text) throw new Error('Missing text field')
})
```

### 5. 性能测试
```javascript
pm.test('response time under 500ms', () => {
  if (pm.response.duration >= 500) {
    throw new Error(`Response took ${pm.response.duration}ms`)
  }
})

pm.test('response time under 200ms', () => {
  if (pm.response.duration >= 200) {
    throw new Error(`Response too slow: ${pm.response.duration}ms`)
  }
})
```

### 6. 错误处理测试
```javascript
pm.test('should handle errors gracefully', () => {
  const data = pm.response.data
  
  // 如果有错误字段，验证格式
  if (data.error) {
    if (typeof data.error !== 'string') {
      throw new Error('Error should be a string')
    }
    if (data.error.length === 0) {
      throw new Error('Error message should not be empty')
    }
  }
})
```

---

## 跳过测试

### 7. 条件跳过
```javascript
// 跳过特定测试
pm.skip('this test is not ready yet', () => {
  // 测试代码
})
```

---

## 实际使用场景

### 场景 1: 文件读取测试
```javascript
// 测试文件读取工具
pm.test('file read should return content', () => {
  const data = pm.response.data
  
  if (!data.content) {
    throw new Error('No content returned')
  }
  
  if (!Array.isArray(data.content)) {
    throw new Error('Content should be array')
  }
  
  if (data.content.length === 0) {
    throw new Error('File is empty')
  }
  
  // 验证文本内容
  const textContent = data.content.find(c => c.type === 'text')
  if (!textContent) {
    throw new Error('No text content found')
  }
})

pm.test('file read performance', () => {
  if (pm.response.duration > 100) {
    throw new Error('File read too slow')
  }
})
```

### 场景 2: API 调用测试
```javascript
// 测试 API 调用工具
pm.test('API response structure', () => {
  const data = pm.response.data
  
  // 验证响应格式
  if (!data.status) throw new Error('Missing status')
  if (!data.data) throw new Error('Missing data')
  
  // 验证状态码
  if (data.status !== 'success') {
    throw new Error(`API returned: ${data.status}`)
  }
})

pm.test('API response time', () => {
  // API 调用通常需要更长时间
  if (pm.response.duration > 2000) {
    throw new Error('API timeout')
  }
})
```

### 场景 3: 数据库操作测试
```javascript
// 测试数据库查询工具
pm.test('query should return results', () => {
  const data = pm.response.data
  
  if (!Array.isArray(data)) {
    throw new Error('Query should return array')
  }
})

pm.test('query results should have correct fields', () => {
  const data = pm.response.data
  
  if (data.length > 0) {
    const first = data[0]
    // 验证必需字段
    if (!first.id) throw new Error('Missing id field')
    if (!first.name) throw new Error('Missing name field')
  }
})
```

---

## 最佳实践

### 1. 清晰的测试名称
```javascript
// ✅ 好的命名
pm.test('response should contain user ID', () => { })
pm.test('API call should complete within 2 seconds', () => { })

// ❌ 不好的命名
pm.test('test1', () => { })
pm.test('check data', () => { })
```

### 2. 具体的错误消息
```javascript
// ✅ 好的错误消息
if (!data.id) {
  throw new Error('User ID is missing in response')
}

// ❌ 不好的错误消息
if (!data.id) {
  throw new Error('Error')
}
```

### 3. 合理的断言粒度
```javascript
// ✅ 适当的粒度
pm.test('response structure is valid', () => {
  // 验证整体结构
})

pm.test('response contains required fields', () => {
  // 验证必需字段
})

// ❌ 过于细碎
pm.test('response is object', () => { })
pm.test('response has content', () => { })
pm.test('content is array', () => { })
// ... 太多小测试
```

### 4. 性能基准
```javascript
// 根据工具类型设置合理的性能基准
const BENCHMARKS = {
  file_read: 100,      // 文件读取 < 100ms
  api_call: 2000,      // API 调用 < 2s
  db_query: 500,       // 数据库查询 < 500ms
}

pm.test('performance within benchmark', () => {
  const benchmark = BENCHMARKS[pm.request.toolName] || 1000
  if (pm.response.duration > benchmark) {
    throw new Error(`Exceeded benchmark: ${benchmark}ms`)
  }
})
```

---

## 调试技巧

### 1. 打印调试信息
```javascript
pm.test('debug response', () => {
  console.log('Response:', JSON.stringify(pm.response.data, null, 2))
  // 然后检查 DevTools Console
})
```

### 2. 渐进式测试
```javascript
// 先测试基本功能
pm.test('basic validation', () => {
  if (!pm.response.data) throw new Error('No data')
})

// 再测试详细功能
pm.test('detailed validation', () => {
  const data = pm.response.data
  // 更详细的检查...
})
```

---

## 注意事项

1. **异步操作**: 目前测试执行器支持 async/await
2. **错误处理**: 使用 throw new Error() 抛出断言失败
3. **上下文访问**: 通过 pm 对象访问响应和请求数据
4. **性能考虑**: 避免在测试中进行耗时操作

---

## 下一步

- 集成 Monaco Editor 获得更好的编辑体验
- 添加代码提示和自动补全
- 支持测试脚本导入/导出
- 实现测试报告生成
