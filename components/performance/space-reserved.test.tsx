import { describe, it, expect } from 'vitest'
import { render, screen } from '@testing-library/react'
import { SpaceReserved, SpaceReservedPresets } from './space-reserved'

describe('SpaceReserved component', () => {
  it('renders children correctly', () => {
    render(
      <SpaceReserved>
        <div>Test content</div>
      </SpaceReserved>
    )
    expect(screen.getByText('Test content')).toBeInTheDocument()
  })

  it('applies minHeight style', () => {
    const { container } = render(
      <SpaceReserved minHeight="200px">
        <div>Test content</div>
      </SpaceReserved>
    )
    const wrapper = container.firstChild as HTMLElement
    expect(wrapper.style.minHeight).toBe('200px')
  })

  it('applies aspectRatio style', () => {
    const { container } = render(
      <SpaceReserved aspectRatio="16/9">
        <div>Test content</div>
      </SpaceReserved>
    )
    const wrapper = container.firstChild as HTMLElement
    expect(wrapper.style.aspectRatio).toBe('16/9')
  })

  it('applies both minHeight and aspectRatio', () => {
    const { container } = render(
      <SpaceReserved minHeight="300px" aspectRatio="4/3">
        <div>Test content</div>
      </SpaceReserved>
    )
    const wrapper = container.firstChild as HTMLElement
    expect(wrapper.style.minHeight).toBe('300px')
    expect(wrapper.style.aspectRatio).toBe('4/3')
  })

  it('applies custom className', () => {
    const { container } = render(
      <SpaceReserved className="custom-class">
        <div>Test content</div>
      </SpaceReserved>
    )
    const wrapper = container.firstChild as HTMLElement
    expect(wrapper.className).toContain('custom-class')
  })

  it('applies custom style', () => {
    const { container } = render(
      <SpaceReserved style={{ backgroundColor: 'red' }}>
        <div>Test content</div>
      </SpaceReserved>
    )
    const wrapper = container.firstChild as HTMLElement
    expect(wrapper.style.backgroundColor).toBe('red')
  })
})

describe('SpaceReservedPresets', () => {
  it('SummaryCards preset renders with correct minHeight', () => {
    const { container } = render(
      <SpaceReservedPresets.SummaryCards>
        <div>Cards</div>
      </SpaceReservedPresets.SummaryCards>
    )
    const wrapper = container.firstChild as HTMLElement
    expect(wrapper.style.minHeight).toBe('128px')
    expect(wrapper.className).toContain('grid')
  })

  it('Chart preset renders with correct minHeight', () => {
    const { container } = render(
      <SpaceReservedPresets.Chart>
        <div>Chart</div>
      </SpaceReservedPresets.Chart>
    )
    const wrapper = container.firstChild as HTMLElement
    expect(wrapper.style.minHeight).toBe('384px')
  })

  it('Table preset renders with correct minHeight', () => {
    const { container } = render(
      <SpaceReservedPresets.Table>
        <div>Table</div>
      </SpaceReservedPresets.Table>
    )
    const wrapper = container.firstChild as HTMLElement
    expect(wrapper.style.minHeight).toBe('320px')
  })

  it('CardGrid preset renders with correct minHeight', () => {
    const { container } = render(
      <SpaceReservedPresets.CardGrid>
        <div>Cards</div>
      </SpaceReservedPresets.CardGrid>
    )
    const wrapper = container.firstChild as HTMLElement
    expect(wrapper.style.minHeight).toBe('256px')
  })

  it('Hero preset renders with correct minHeight', () => {
    const { container } = render(
      <SpaceReservedPresets.Hero>
        <div>Hero</div>
      </SpaceReservedPresets.Hero>
    )
    const wrapper = container.firstChild as HTMLElement
    expect(wrapper.style.minHeight).toBe('400px')
  })

  it('Image preset renders with default aspect ratio', () => {
    const { container } = render(
      <SpaceReservedPresets.Image>
        <img src="/test.jpg" alt="Test" />
      </SpaceReservedPresets.Image>
    )
    const wrapper = container.firstChild as HTMLElement
    expect(wrapper.style.aspectRatio).toBe('16/9')
  })

  it('Image preset renders with custom aspect ratio', () => {
    const { container } = render(
      <SpaceReservedPresets.Image aspectRatio="4/3">
        <img src="/test.jpg" alt="Test" />
      </SpaceReservedPresets.Image>
    )
    const wrapper = container.firstChild as HTMLElement
    expect(wrapper.style.aspectRatio).toBe('4/3')
  })
})
