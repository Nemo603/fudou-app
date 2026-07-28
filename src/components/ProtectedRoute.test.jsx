import { render, screen } from '@testing-library/react'
import { MemoryRouter, Route, Routes } from 'react-router-dom'
import { describe, expect, it, vi } from 'vitest'
import ProtectedRoute from './ProtectedRoute'

const mockUseAuth = vi.fn()
vi.mock('../contexts/AuthContext', () => ({
  useAuth: () => mockUseAuth(),
}))

function renderWithRoute() {
  return render(
    <MemoryRouter initialEntries={['/properties']}>
      <Routes>
        <Route
          path="/properties"
          element={
            <ProtectedRoute>
              <div>物件一覧の中身</div>
            </ProtectedRoute>
          }
        />
        <Route path="/login" element={<div>ログイン画面</div>} />
      </Routes>
    </MemoryRouter>,
  )
}

describe('ProtectedRoute', () => {
  it('loading中は何も表示しない', () => {
    mockUseAuth.mockReturnValue({ user: null, loading: true })
    const { container } = renderWithRoute()
    expect(container).toBeEmptyDOMElement()
  })

  it('未ログインならログイン画面へリダイレクトする', () => {
    mockUseAuth.mockReturnValue({ user: null, loading: false })
    renderWithRoute()
    expect(screen.getByText('ログイン画面')).toBeInTheDocument()
  })

  it('ログイン済みなら子要素を表示する', () => {
    mockUseAuth.mockReturnValue({ user: { id: '1' }, loading: false })
    renderWithRoute()
    expect(screen.getByText('物件一覧の中身')).toBeInTheDocument()
  })
})
