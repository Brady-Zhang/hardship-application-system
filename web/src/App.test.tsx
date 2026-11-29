import { screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import App from './App'
import { applicationsApi } from './api/client'
import { anApplication } from './test/anApplication'
import { renderWithProviders } from './test/renderWithProviders'

vi.mock('./api/client', async (importOriginal) => ({
  ...(await importOriginal<typeof import('./api/client')>()),
  applicationsApi: { list: vi.fn(), get: vi.fn(), create: vi.fn(), update: vi.fn() },
}))

const list = vi.mocked(applicationsApi.list)
const create = vi.mocked(applicationsApi.create)

describe('App', () => {
  beforeEach(() => {
    vi.clearAllMocks()
    list.mockResolvedValue([])
  })

  it('opens on the list of applications', async () => {
    renderWithProviders(<App />)

    expect(screen.getByRole('heading', { name: 'Hardship applications' })).toBeVisible()
    expect(await screen.findByRole('heading', { name: 'Applications' })).toBeVisible()
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument()
  })

  it('opens the form in a dialog over the list, and closes it again', async () => {
    const user = userEvent.setup()
    renderWithProviders(<App />)

    await user.click(await screen.findByRole('link', { name: /new application/i }))

    expect(await screen.findByRole('dialog')).toBeVisible()
    expect(screen.getByLabelText(/customer name/i)).toBeVisible()
    // A modal hides the rest of the app from assistive tech, so the list is no longer
    // reachable by role while the dialog is open — but it is still mounted behind it.
    expect(screen.getByText('Applications')).toBeInTheDocument()

    await user.click(screen.getByRole('button', { name: /cancel/i }))

    await waitFor(() => expect(screen.queryByRole('dialog')).not.toBeInTheDocument())
    expect(screen.getByRole('heading', { name: 'Applications' })).toBeVisible()
  })

  it('opens the form again while the saved message is still showing', async () => {
    const user = userEvent.setup()
    create.mockResolvedValue(anApplication({ customerName: 'Jordan Lee' }))

    renderWithProviders(<App />, { route: '/applications/new' })

    await user.type(await screen.findByLabelText(/customer name/i), 'Jordan Lee')
    await user.type(screen.getByLabelText(/date of birth/i), '1988-09-02')
    await user.type(screen.getByLabelText(/monthly income/i), '4321.55')
    await user.type(screen.getByLabelText(/monthly expenses/i), '1234.45')
    await user.click(screen.getByRole('button', { name: /submit application/i }))

    expect(await screen.findByText('Application saved for Jordan Lee')).toBeVisible()
    await waitFor(() => expect(screen.queryByRole('dialog')).not.toBeInTheDocument())

    // The message is still up, so this click also reaches the snackbar's click-away
    // listener. Dismissing must not undo the navigation the click just made.
    await user.click(screen.getByRole('link', { name: /new application/i }))

    expect(await screen.findByRole('dialog')).toHaveAccessibleName('New hardship application')
  })

  it('has somewhere to go from an unknown address', async () => {
    renderWithProviders(<App />, { route: '/nope' })

    expect(screen.getByText(/does not exist/i)).toBeVisible()
    expect(screen.getByRole('link', { name: /back to applications/i })).toBeVisible()
  })
})
