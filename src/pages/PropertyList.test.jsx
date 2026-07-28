import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { MemoryRouter } from 'react-router-dom'
import { describe, expect, it, vi } from 'vitest'
import PropertyList from './PropertyList'

const mockSignOut = vi.fn().mockResolvedValue({ error: null })
const mockUseAuth = vi.fn()
vi.mock('../contexts/AuthContext', () => ({
  useAuth: () => mockUseAuth(),
}))

const mockNavigate = vi.fn()
vi.mock('react-router-dom', async () => {
  const actual = await vi.importActual('react-router-dom')
  return {
    ...actual,
    useNavigate: () => mockNavigate,
  }
})

describe('PropertyList', () => {
  it('物件名・家賃・エリアをカードとして表示する', () => {
    mockUseAuth.mockReturnValue({ user: { email: 'user@example.com' }, signOut: mockSignOut })

    render(
      <MemoryRouter>
        <PropertyList />
      </MemoryRouter>,
    )

    expect(screen.getByText('サンライズ大手町')).toBeInTheDocument()
    expect(screen.getByText('家賃 128,000円 / 月')).toBeInTheDocument()
    expect(screen.getByText('東京都千代田区')).toBeInTheDocument()
    expect(screen.getByText('user@example.com')).toBeInTheDocument()
  })

  it('ログアウトボタン押下でsignOutを呼び、ログイン画面へ遷移する', async () => {
    mockUseAuth.mockReturnValue({ user: { email: 'user@example.com' }, signOut: mockSignOut })
    const userInteraction = userEvent.setup()

    render(
      <MemoryRouter>
        <PropertyList />
      </MemoryRouter>,
    )

    await userInteraction.click(screen.getByText('ログアウト'))

    expect(mockSignOut).toHaveBeenCalled()
    expect(mockNavigate).toHaveBeenCalledWith('/login', { replace: true })
  })
})
