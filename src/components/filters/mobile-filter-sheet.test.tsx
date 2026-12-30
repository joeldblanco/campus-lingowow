import { describe, it, expect, vi } from 'vitest'
import { render, screen, fireEvent, within } from '@testing-library/react'

vi.mock('@/components/filters/filter-sidebar', () => ({
  FilterSidebar: () => <div data-testid="shop-filter-sidebar">Sidebar</div>,
}))

import { MobileFilterSheet } from './mobile-filter-sheet'

describe('MobileFilterSheet', () => {
  it('renders Spanish labels and opens the Filtros drawer', () => {
    render(<MobileFilterSheet />)

    const trigger = screen.getByRole('button', { name: 'Abrir filtros' })
    expect(trigger).toHaveTextContent('Filtros')

    fireEvent.click(trigger)

    const dialog = screen.getByRole('dialog')
    expect(within(dialog).getByText('Filtros')).toBeInTheDocument()
    expect(within(dialog).getByTestId('shop-filter-sidebar')).toBeInTheDocument()
  })
})
