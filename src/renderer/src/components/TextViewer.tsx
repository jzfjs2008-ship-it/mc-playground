interface Props {
  content: string
  language?: string
}

export default function TextViewer({ content, language = 'text' }: Props) {
  const lines = content.split('\n')

  return (
    <div className="font-mono text-sm bg-gray-900 rounded-lg overflow-hidden">
      <div className="bg-gray-800 px-4 py-2 border-b border-gray-700 flex items-center justify-between">
        <span className="text-xs text-gray-400">{language.toUpperCase()}</span>
        <span className="text-xs text-gray-500">{lines.length} lines</span>
      </div>
      <div className="overflow-auto max-h-[600px]">
        {lines.map((line, index) => (
          <div key={index} className="flex hover:bg-gray-800/50">
            <span className="px-4 py-1 text-right text-gray-600 select-none border-r border-gray-700 min-w-[50px]">
              {index + 1}
            </span>
            <pre className="px-4 py-1 flex-1 whitespace-pre-wrap break-all text-gray-300">
              {line || ' '}
            </pre>
          </div>
        ))}
      </div>
    </div>
  )
}
