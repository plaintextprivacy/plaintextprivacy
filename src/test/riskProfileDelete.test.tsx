import { describe, it, expect, afterEach, beforeEach } from 'vitest'
import { render, screen, cleanup, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { MemoryRouter } from 'react-router-dom'
import { RiskProfilePage } from '@/pages/RiskProfilePage'
import { saveProfile, loadProfile } from '@/lib/riskProfile'
import { riskProfilePageContentEn } from '@/content/riskProfilePageUI'
import { riskProfilePageContentEs } from '@/content/riskProfilePageUI.es'

const en = riskProfilePageContentEn.results.savedAnswers

const renderAt = (path = '/risk-profile') =>
  render(
    <MemoryRouter initialEntries={[path]}>
      <RiskProfilePage />
    </MemoryRouter>
  )

beforeEach(() => {
  localStorage.clear()
  saveProfile({}, 'elevated')
})
afterEach(cleanup)

describe('deleting saved risk profile answers', () => {
  it('explains where answers are stored, next to the delete button', () => {
    renderAt()
    const section = screen.getByRole('region', { name: en.heading })
    expect(section).toHaveTextContent(en.sharedDeviceNote)
    expect(within(section).getByRole('button', { name: en.deleteButton })).toBeInTheDocument()
  })

  it('asks for confirmation, then deletes and says so', async () => {
    const user = userEvent.setup()
    renderAt()
    await user.click(screen.getByRole('button', { name: en.deleteButton }))

    // nothing is deleted until confirmed; focus moves to the confirm button
    expect(loadProfile()).not.toBeNull()
    const confirm = screen.getByRole('button', { name: en.confirmButton })
    expect(confirm).toHaveFocus()
    expect(screen.getByRole('group', { name: en.confirmPrompt })).toBeInTheDocument()

    await user.click(confirm)
    expect(loadProfile()).toBeNull()
    const status = screen.getByRole('status')
    expect(status).toHaveTextContent(riskProfilePageContentEn.intro.answersDeleted)
    expect(status).toHaveFocus()
    expect(
      screen.getByRole('button', { name: riskProfilePageContentEn.intro.startButton })
    ).toBeInTheDocument()
  })

  it('cancel keeps the answers and returns focus to the delete button', async () => {
    const user = userEvent.setup()
    renderAt()
    await user.click(screen.getByRole('button', { name: en.deleteButton }))
    await user.click(screen.getByRole('button', { name: en.cancelButton }))
    expect(loadProfile()).not.toBeNull()
    expect(screen.getByRole('button', { name: en.deleteButton })).toHaveFocus()
  })

  it('hides the deleted message once a new assessment starts', async () => {
    const user = userEvent.setup()
    renderAt()
    await user.click(screen.getByRole('button', { name: en.deleteButton }))
    await user.click(screen.getByRole('button', { name: en.confirmButton }))
    await user.click(
      screen.getByRole('button', { name: riskProfilePageContentEn.intro.startButton })
    )
    expect(screen.queryByRole('status')).not.toBeInTheDocument()
  })

  it('works in Spanish', async () => {
    const es = riskProfilePageContentEs.results.savedAnswers
    const user = userEvent.setup()
    renderAt('/es/risk-profile')
    await user.click(screen.getByRole('button', { name: es.deleteButton }))
    await user.click(screen.getByRole('button', { name: es.confirmButton }))
    expect(loadProfile()).toBeNull()
    expect(screen.getByRole('status')).toHaveTextContent(
      riskProfilePageContentEs.intro.answersDeleted
    )
  })
})
