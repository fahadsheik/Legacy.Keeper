import { describe, it, expect } from 'vitest'
import { getCriticalCSS, spaceReservation, performanceHints } from './critical-css'

describe('Critical CSS utilities', () => {
  describe('getCriticalCSS', () => {
    it('returns non-empty critical CSS string', () => {
      const css = getCriticalCSS()
      expect(css).toBeTruthy()
      expect(typeof css).toBe('string')
      expect(css.length).toBeGreaterThan(0)
    })

    it('includes layout structure styles', () => {
      const css = getCriticalCSS()
      expect(css).toContain('.dashboard-layout')
      expect(css).toContain('.top-bar')
      expect(css).toContain('.sidebar')
      expect(css).toContain('.main-content')
    })

    it('includes space reservation styles', () => {
      const css = getCriticalCSS()
      expect(css).toContain('.summary-card')
      expect(css).toContain('.financial-chart')
      expect(css).toContain('.recent-transactions')
    })

    it('includes loading animation styles', () => {
      const css = getCriticalCSS()
      expect(css).toContain('@keyframes pulse')
      expect(css).toContain('.animate-pulse')
    })
  })

  describe('spaceReservation', () => {
    it('provides space reservation for summary cards', () => {
      expect(spaceReservation.summaryCards).toHaveProperty('minHeight')
      expect(spaceReservation.summaryCards.minHeight).toBe('128px')
    })

    it('provides space reservation for charts', () => {
      expect(spaceReservation.chart).toHaveProperty('minHeight')
      expect(spaceReservation.chart.minHeight).toBe('384px')
      expect(spaceReservation.chart).toHaveProperty('aspectRatio')
    })

    it('provides space reservation for tables', () => {
      expect(spaceReservation.table).toHaveProperty('minHeight')
      expect(spaceReservation.table.minHeight).toBe('320px')
    })

    it('provides space reservation for card grids', () => {
      expect(spaceReservation.cardGrid).toHaveProperty('minHeight')
      expect(spaceReservation.cardGrid.minHeight).toBe('256px')
    })

    it('provides space reservation for hero sections', () => {
      expect(spaceReservation.hero).toHaveProperty('minHeight')
      expect(spaceReservation.hero.minHeight).toBe('400px')
    })

    it('provides image space reservation with custom aspect ratio', () => {
      const imageSpace = spaceReservation.image('4/3')
      expect(imageSpace).toHaveProperty('aspectRatio', '4/3')
      expect(imageSpace).toHaveProperty('backgroundColor')
    })

    it('provides image space reservation with default aspect ratio', () => {
      const imageSpace = spaceReservation.image()
      expect(imageSpace).toHaveProperty('aspectRatio', '16/9')
    })
  })

  describe('performanceHints', () => {
    it('provides high priority fetch hint', () => {
      expect(performanceHints.fetchPriority).toBe('high')
    })

    it('provides eager loading hint', () => {
      expect(performanceHints.loading).toBe('eager')
    })

    it('provides lazy loading hint', () => {
      expect(performanceHints.lazyLoading).toBe('lazy')
    })
  })
})
