interface Props {
  data: unknown
}

export default function JsonViewer({ data }: Props) {
  const renderValue = (value: unknown, depth = 0): React.ReactNode => {
    if (value === null) {
      return <span className="text-gray-500">null</span>
    }

    if (typeof value === 'boolean') {
      return <span className="text-purple-400">{value.toString()}</span>
    }

    if (typeof value === 'number') {
      return <span className="text-blue-400">{value}</span>
    }

    if (typeof value === 'string') {
      return <span className="text-green-400">&quot;{value}&quot;</span>
    }

    if (Array.isArray(value)) {
      if (value.length === 0) {
        return <span className="text-gray-500">[]</span>
      }

      return (
        <div className="pl-4">
          <span className="text-gray-500">[</span>
          {value.map((item, index) => (
            <div key={index} className="border-l border-gray-700 pl-2 my-1">
              {renderValue(item, depth + 1)}
              {index < value.length - 1 && <span className="text-gray-500">,</span>}
            </div>
          ))}
          <span className="text-gray-500">]</span>
        </div>
      )
    }

    if (typeof value === 'object') {
      const obj = value as Record<string, unknown>
      const keys = Object.keys(obj)

      if (keys.length === 0) {
        return <span className="text-gray-500">{'{}'}</span>
      }

      return (
        <div className="pl-4">
          <span className="text-gray-500">{'{'}</span>
          {keys.map((key, index) => (
            <div key={key} className="my-1">
              <span className="text-cyan-400">&quot;{key}&quot;</span>
              <span className="text-gray-500">: </span>
              {renderValue(obj[key], depth + 1)}
              {index < keys.length - 1 && <span className="text-gray-500">,</span>}
            </div>
          ))}
          <span className="text-gray-500">{'}'}</span>
        </div>
      )
    }

    return <span className="text-gray-400">{String(value)}</span>
  }

  return (
    <div className="font-mono text-sm bg-gray-900 rounded-lg p-4 overflow-auto max-h-[600px]">
      {renderValue(data)}
    </div>
  )
}
