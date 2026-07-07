interface Props {
  data: unknown
}

export default function TableView({ data }: Props) {
  if (!Array.isArray(data)) {
    return (
      <div className="text-sm text-gray-500 p-4">
        Data is not an array, cannot display as table
      </div>
    )
  }

  if (data.length === 0) {
    return <div className="text-sm text-gray-500 p-4">Empty array</div>
  }

  const headers = new Set<string>()
  data.forEach((item) => {
    if (typeof item === 'object' && item !== null) {
      Object.keys(item).forEach((key) => headers.add(key))
    }
  })

  const headerArray = Array.from(headers)

  if (headerArray.length === 0) {
    return (
      <div className="overflow-auto max-h-[600px]">
        <table className="w-full text-sm">
          <tbody>
            {data.map((item, index) => (
              <tr key={index} className="border-b border-gray-700">
                <td className="px-4 py-2 text-gray-300">{String(item)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    )
  }

  return (
    <div className="bg-gray-900 rounded-lg overflow-hidden">
      <div className="bg-gray-800 px-4 py-2 border-b border-gray-700">
        <span className="text-xs text-gray-400">{data.length} rows</span>
      </div>
      <div className="overflow-auto max-h-[600px]">
        <table className="w-full text-sm">
          <thead className="bg-gray-800 sticky top-0">
            <tr>
              {headerArray.map((header) => (
                <th
                  key={header}
                  className="px-4 py-2 text-left font-semibold text-gray-300 border-b border-gray-700"
                >
                  {header}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {data.map((item, index) => (
              <tr key={index} className="border-b border-gray-700 hover:bg-gray-800/50">
                {headerArray.map((header) => (
                  <td key={header} className="px-4 py-2 text-gray-300">
                    {typeof item === 'object' && item !== null
                      ? JSON.stringify((item as Record<string, unknown>)[header])
                      : ''}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  )
}
