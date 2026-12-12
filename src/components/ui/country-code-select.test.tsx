import { render, screen, within } from '@testing-library/react'
import { useForm } from 'react-hook-form'
import { describe, expect, it, vi } from 'vitest'
import { Form } from '@/components/ui/form'
import { CountryCodeField, CountryCodeSelect } from './country-code-select'

function TestCountryCodeFieldForm() {
  const form = useForm({
    defaultValues: {
      phone: { countryCode: 'PE', phoneNumber: '999888777' },
    },
  })

  return (
    <Form {...form}>
      <form>
        <CountryCodeField
          control={form.control}
          name="phone"
          label="Teléfono"
        />
      </form>
    </Form>
  )
}

describe('CountryCodeSelect and CountryCodeField accessibility', () => {
  it('wraps combobox and tel input in a semantic Teléfono group with accessible names', () => {
    render(
      <CountryCodeSelect
        value="PE"
        onChange={vi.fn()}
        phoneValue="999111222"
        onPhoneChange={vi.fn()}
      />
    )

    const group = screen.getByRole('group', { name: 'Teléfono' })
    expect(group).toBeInTheDocument()

    const combobox = within(group).getByRole('combobox', {
      name: 'Código de país',
    })
    expect(combobox).toBeInTheDocument()

    const phoneInput = within(group).getByRole('textbox', {
      name: 'Número de teléfono',
    })
    expect(phoneInput).toHaveAttribute('type', 'tel')
    expect(phoneInput).toHaveValue('999111222')
  })

  it('renders CountryCodeField without binding a FormControl id to a non-interactive wrapper div', () => {
    const { container } = render(<TestCountryCodeFieldForm />)

    const group = screen.getByRole('group', { name: 'Teléfono' })
    expect(group).not.toHaveAttribute('id')
    expect(container.querySelector('label')).toBeNull()

    expect(
      within(group).getByRole('combobox', { name: 'Código de país' })
    ).toBeInTheDocument()
    const phoneInput = within(group).getByRole('textbox', {
      name: 'Número de teléfono',
    })
    expect(phoneInput).toHaveAttribute('type', 'tel')
    expect(phoneInput).toHaveValue('999888777')
  })
})
