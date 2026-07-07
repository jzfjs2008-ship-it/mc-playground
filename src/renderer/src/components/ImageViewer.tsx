interface Props {
  data: string
  mimeType?: string
}

export default function ImageViewer({ data, mimeType = 'image/png' }: Props) {
  const src = `data:${mimeType};base64,${data}`

  return (
    <div className="bg-gray-900 rounded-lg overflow-hidden">
      <div className="bg-gray-800 px-4 py-2 border-b border-gray-700">
        <span className="text-xs text-gray-400">Image Preview</span>
      </div>
      <div className="p-4 flex items-center justify-center min-h-[200px]">
        <img src={src} alt="Preview" className="max-w-full max-h-[600px] rounded" />
      </div>
    </div>
  )
}
