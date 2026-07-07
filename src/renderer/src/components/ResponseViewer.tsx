import { useState } from 'react'
import JsonViewer from './JsonViewer'
import TextViewer from './TextViewer'
import ImageViewer from './ImageViewer'
import TableView from './TableView'

interface Props {
  data: unknown
}

type ViewMode = 'json' | 'text' | 'table' | 'image'

export default function ResponseViewer({ data }: Props) {
  const [viewMode, setViewMode] = useState<ViewMode>('json')

  const detectViewMode = (): ViewMode[] => {
    const availableModes: ViewMode[] = ['json', 'text']

    if (Array.isArray(data)) {
      availableModes.push('table')
    }

    if (
      typeof data === 'object' &&
      data !== null &&
      'content' in data &&
      Array.isArray((data as Record<string, unknown>).content)
    ) {
      const content = (data as Record<string, unknown>).content as Array<{
        type: string
        data?: string
        text?: string
        mimeType?: string
      }>

      const hasImage = content.some((item) => item.type === 'image' && item.data)
      if (hasImage) {
        availableModes.push('image')
      }

      const hasText = content.every(
        (item) => item.type === 'text' && typeof item.text === 'string'
      )
      if (hasText && content.length === 1) {
        availableModes.push('text')
      }
    }

    return availableModes
  }

  const availableModes = detectViewMode()

  const renderContent = () => {
    switch (viewMode) {
      case 'json':
        return <JsonViewer data={data as Record<string, unknown>} />

      case 'text':
        if (
          typeof data === 'object' &&
          data !== null &&
          'content' in data &&
          Array.isArray((data as Record<string, unknown>).content)
        ) {
          const content = (data as Record<string, unknown>).content as Array<{
            type: string
            text?: string
          }>
          const text = content
            .filter((item) => item.type === 'text')
            .map((item) => item.text || '')
            .join('\n')
          return <TextViewer content={text} />
        }
        return <TextViewer content={JSON.stringify(data, null, 2)} language="json" />

      case 'table':
        return <TableView data={data} />

      case 'image':
        if (
          typeof data === 'object' &&
          data !== null &&
          'content' in data &&
          Array.isArray((data as Record<string, unknown>).content)
        ) {
          const content = (data as Record<string, unknown>).content as Array<{
            type: string
            data?: string
            mimeType?: string
          }>
          const imageContent = content.find((item) => item.type === 'image' && item.data)
          if (imageContent && imageContent.data) {
            return <ImageViewer data={imageContent.data} mimeType={imageContent.mimeType} />
          }
        }
        return <div className="text-gray-500 p-4">No image data found</div>

      default:
        return <JsonViewer data={data as Record<string, unknown>} />
    }
  }

  return (
    <div>
      <div className="flex gap-2 mb-4">
        {availableModes.map((mode) => (
          <button
            key={mode}
            onClick={() => setViewMode(mode)}
            className={`px-3 py-1 rounded text-sm font-medium transition-colors ${
              viewMode === mode
                ? 'bg-blue-600 text-white'
                : 'bg-gray-700 text-gray-300 hover:bg-gray-600'
            }`}
          >
            {mode.charAt(0).toUpperCase() + mode.slice(1)}
          </button>
        ))}
      </div>

      {renderContent()}
    </div>
  )
}
