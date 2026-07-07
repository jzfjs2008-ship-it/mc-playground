import { useState } from 'react'

interface SchemaProperty {
  type: string
  description?: string
  enum?: string[]
  default?: unknown
  minimum?: number
  maximum?: number
  minLength?: number
  maxLength?: number
}

interface Props {
  schema: {
    type: 'object'
    properties?: Record<string, unknown>
    required?: string[]
  }
  values: Record<string, unknown>
  onChange: (values: Record<string, unknown>) => void
}

export default function SchemaForm({ schema, values, onChange }: Props) {
  const properties = schema.properties || {}
  const required = schema.required || []
  const [jsonErrors, setJsonErrors] = useState<Record<string, string>>({})

  const handleChange = (key: string, value: unknown) => {
    onChange({
      ...values,
      [key]: value,
    })
  }

  const renderField = (key: string, prop: unknown) => {
    const property = prop as SchemaProperty
    const isRequired = required.includes(key)
    const value = values[key]

    let input: React.ReactNode

    if (property.enum) {
      input = (
        <select
          value={(value as string) || ''}
          onChange={(e) => handleChange(key, e.target.value)}
          className="input-field"
        >
          <option value="">Select...</option>
          {property.enum.map((option) => (
            <option key={option} value={option}>
              {option}
            </option>
          ))}
        </select>
      )
    } else if (property.type === 'boolean') {
      input = (
        <select
          value={value === undefined ? '' : String(value)}
          onChange={(e) => handleChange(key, e.target.value === 'true')}
          className="input-field"
        >
          <option value="">Select...</option>
          <option value="true">true</option>
          <option value="false">false</option>
        </select>
      )
    } else if (property.type === 'number' || property.type === 'integer') {
      input = (
        <input
          type="number"
          value={(value as number) || ''}
          onChange={(e) => handleChange(key, e.target.value ? Number(e.target.value) : undefined)}
          min={property.minimum}
          max={property.maximum}
          className="input-field"
        />
      )
    } else if (property.type === 'array') {
      const error = jsonErrors[key]
      input = (
        <div>
          <textarea
            value={Array.isArray(value) ? JSON.stringify(value, null, 2) : ''}
            onChange={(e) => {
              try {
                const parsed = JSON.parse(e.target.value)
                handleChange(key, parsed)
                setJsonErrors((prev) => {
                  const next = { ...prev }
                  delete next[key]
                  return next
                })
              } catch {
                setJsonErrors((prev) => ({ ...prev, [key]: 'Invalid JSON format' }))
              }
            }}
            className={`input-field h-24 font-mono text-sm ${error ? 'border-red-500' : ''}`}
            placeholder='["item1", "item2"]'
          />
          {error && <p className="text-red-400 text-xs mt-1">{error}</p>}
        </div>
      )
    } else if (property.type === 'object') {
      const error = jsonErrors[key]
      input = (
        <div>
          <textarea
            value={typeof value === 'object' ? JSON.stringify(value, null, 2) : ''}
            onChange={(e) => {
              try {
                const parsed = JSON.parse(e.target.value)
                handleChange(key, parsed)
                setJsonErrors((prev) => {
                  const next = { ...prev }
                  delete next[key]
                  return next
                })
              } catch {
                setJsonErrors((prev) => ({ ...prev, [key]: 'Invalid JSON format' }))
              }
            }}
            className={`input-field h-24 font-mono text-sm ${error ? 'border-red-500' : ''}`}
            placeholder='{"key": "value"}'
          />
          {error && <p className="text-red-400 text-xs mt-1">{error}</p>}
        </div>
      )
    } else {
      input = (
        <input
          type="text"
          value={(value as string) || ''}
          onChange={(e) => handleChange(key, e.target.value)}
          minLength={property.minLength}
          maxLength={property.maxLength}
          className="input-field"
        />
      )
    }

    return (
      <div key={key} className="mb-4">
        <label className="block text-sm font-medium mb-2">
          {key}
          {isRequired && <span className="text-red-400 ml-1">*</span>}
        </label>
        {input}
        {property.description && <p className="text-xs text-gray-400 mt-1">{property.description}</p>}
      </div>
    )
  }

  return (
    <div>
      {Object.keys(properties).length === 0 ? (
        <p className="text-sm text-gray-500">No parameters required</p>
      ) : (
        Object.entries(properties).map(([key, prop]) => renderField(key, prop))
      )}
    </div>
  )
}
