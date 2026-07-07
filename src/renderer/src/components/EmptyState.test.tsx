/**
 * @vitest-environment jsdom
 */
import { describe, it, expect } from 'vitest'
import { render, screen } from '@testing-library/react'
import EmptyState from '../components/EmptyState'

describe('EmptyState', () => {
  it('should render with title', () => {
    render(<EmptyState title="No data" />)
    expect(screen.getByText('No data')).toBeDefined()
  })

  it('should render with icon', () => {
    render(<EmptyState icon="🔍" title="Search" />)
    expect(screen.getByText('🔍')).toBeDefined()
  })

  it('should render with description', () => {
    render(<EmptyState title="No results" description="Try different keywords" />)
    expect(screen.getByText('Try different keywords')).toBeDefined()
  })

  it('should render with action button', () => {
    render(
      <EmptyState
        title="No servers"
        action={<button>Add Server</button>}
      />
    )
    expect(screen.getByText('Add Server')).toBeDefined()
  })
})
