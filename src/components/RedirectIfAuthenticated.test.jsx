import { render, screen } from '@testing-library/react'
import { MemoryRouter, Route, Routes } from 'react-router-dom'
import { describe, expect, it, vi } from 'vitest'
import RedirectIfAuthenticated from './RedirectIfAuthenticated'

const mockUseAuth = vi.fn()
vi.mock('../contexts/AuthContext', () => ({
  useAuth: () => mockUseAuth(),
}))

function renderWithRoute() {
  return render(
    <MemoryRouter initialEntries={['/login']}>
      <Routes>
        <Route
          path="/login"
          element={
            <RedirectIfAuthenticated>
              <div>ログインフォーム</div>
            </RedirectIfAuthenticated>
          }
        />
        <Route path="/properties" element={<div>物件一覧画面</div>} />
      </Routes>
    </MemoryRouter>,
  )
}

describe('RedirectIfAuthenticated', () => {
  it('loading中は何も表示しない', () => {
    mockUseAuth.mockReturnValue({ user: null, loading: true })
    const { container } = renderWithRoute()
    expect(container).toBeEmptyDOMElement()
  })

  it('未ログインならログインフォームを表示する', () => {
    mockUseAuth.mockReturnValue({ user: null, loading: false })
    renderWithRoute()
    expect(screen.getByText('ログインフォーム')).toBeInTheDocument()
  })

  it('ログイン済みなら物件一覧へリダイレクトする', () => {
    mockUseAuth.mockReturnValue({ user: { id: '1' }, loading: false })
    renderWithRoute()
    expect(screen.getByText('物件一覧画面')).toBeInTheDocument()
  })
})
