/**
 * @vitest-environment jsdom
 */
import { describe, it, expect } from 'vitest'
import { render } from '@testing-library/react'
import { Skeleton, SkeletonCard, SkeletonList } from '../components/Skeleton'

describe('Skeleton', () => {
  it('should render basic skeleton', () => {
    const { container } = render(<Skeleton className="h-4 w-full" />)
    const skeleton = container.querySelector('.animate-pulse')
    expect(skeleton).toBeDefined()
  })

  it('should render skeleton card', () => {
    const { container } = render(<SkeletonCard />)
    const card = container.querySelector('.bg-gray-800')
    expect(card).toBeDefined()
  })

  it('should render skeleton list with default count', () => {
    const { container } = render(<SkeletonList />)
    const items = container.querySelectorAll('.flex.items-center')
    expect(items.length).toBe(5)
  })

  it('should render skeleton list with custom count', () => {
    const { container } = render(<SkeletonList count={3} />)
    const items = container.querySelectorAll('.flex.items-center')
    expect(items.length).toBe(3)
  })
})
