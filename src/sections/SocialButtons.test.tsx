import { render, screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { expect, test } from 'vitest'
import { instagramUrl, phone, restaurant, whatsappUrl } from '../config/restaurant'
import { Footer, Information } from './Sections'

test('keeps contact links keyboard accessible and separate from the footer', async () => {
  const user = userEvent.setup()
  const { container } = render(
    <>
      <Information />
      <Footer />
    </>,
  )
  const contact = within(container.querySelector<HTMLElement>('#contact')!)
  const whatsapp = contact.getByRole('link', { name: 'WhatsApp' })
  const instagram = contact.getByRole('link', { name: 'Instagram' })
  expect(whatsapp).toHaveAttribute('href', whatsappUrl)
  expect(instagram).toHaveAttribute('href', instagramUrl)

  for (const link of [whatsapp, instagram]) {
    expect(link).toHaveAttribute('target', '_blank')
    expect(link).toHaveAttribute('rel', 'noopener noreferrer')
    const icon = link.querySelector('svg')
    expect(icon).toHaveAttribute('aria-hidden', 'true')
    expect(icon).toHaveAttribute('focusable', 'false')
  }
  whatsapp.focus()
  await user.tab()
  expect(instagram).toHaveFocus()
  await user.tab({ shift: true })
  expect(whatsapp).toHaveFocus()

  const footer = within(screen.getByRole('contentinfo'))
  expect(footer.getByRole('link', { name: phone })).toHaveAttribute('href', whatsappUrl)
  expect(footer.getByRole('link', { name: '@' + restaurant.instagram })).toHaveAttribute(
    'href',
    instagramUrl,
  )
})
