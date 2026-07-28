import { render, screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { MemoryRouter } from 'react-router-dom'
import { describe, expect, it, vi, beforeEach } from 'vitest'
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

const mockFetchProperties = vi.fn()
const mockCreateProperty = vi.fn()
const mockDeleteProperty = vi.fn()
vi.mock('../api/properties', () => ({
  fetchProperties: (...args) => mockFetchProperties(...args),
  createProperty: (...args) => mockCreateProperty(...args),
  updateProperty: vi.fn(),
  deleteProperty: (...args) => mockDeleteProperty(...args),
}))

const sampleProperty = {
  id: 'p1',
  user_id: 'user-1',
  name: 'サンライズ大手町',
  rent: 128000,
  area: '東京都千代田区',
  layout: '1LDK',
}

describe('PropertyList', () => {
  beforeEach(() => {
    vi.clearAllMocks()
    mockUseAuth.mockReturnValue({ user: { id: 'user-1', email: 'user@example.com' }, signOut: mockSignOut })
  })

  it('Supabaseから取得した物件をカードとして表示する', async () => {
    mockFetchProperties.mockResolvedValue([sampleProperty])

    render(
      <MemoryRouter>
        <PropertyList />
      </MemoryRouter>,
    )

    expect(await screen.findByText('サンライズ大手町')).toBeInTheDocument()
    expect(screen.getByText('家賃 128,000円 / 月')).toBeInTheDocument()
    expect(screen.getByText('東京都千代田区')).toBeInTheDocument()
    expect(screen.getByText('1LDK')).toBeInTheDocument()
  })

  it('物件が0件のときは空状態のメッセージを表示する', async () => {
    mockFetchProperties.mockResolvedValue([])

    render(
      <MemoryRouter>
        <PropertyList />
      </MemoryRouter>,
    )

    expect(await screen.findByText('登録されている物件はありません。')).toBeInTheDocument()
  })

  it('取得に失敗したらエラーメッセージを表示する', async () => {
    mockFetchProperties.mockRejectedValue(new Error('network error'))

    render(
      <MemoryRouter>
        <PropertyList />
      </MemoryRouter>,
    )

    expect(await screen.findByText('物件の取得に失敗しました。')).toBeInTheDocument()
  })

  it('新規登録フォームからcreatePropertyを呼び出し、一覧に追加する', async () => {
    mockFetchProperties.mockResolvedValue([])
    mockCreateProperty.mockResolvedValue({ id: 'p2', ...sampleProperty, name: '新しい物件' })
    const userInteraction = userEvent.setup()

    render(
      <MemoryRouter>
        <PropertyList />
      </MemoryRouter>,
    )

    await waitFor(() => expect(mockFetchProperties).toHaveBeenCalled())

    await userInteraction.click(screen.getByText('物件を登録'))
    await userInteraction.type(screen.getByLabelText('物件名'), '新しい物件')
    await userInteraction.type(screen.getByLabelText('家賃（円）'), '100000')
    await userInteraction.type(screen.getByLabelText('エリア名'), '東京都')
    await userInteraction.type(screen.getByLabelText('間取り'), '2LDK')
    await userInteraction.click(screen.getByText('保存する'))

    await waitFor(() =>
      expect(mockCreateProperty).toHaveBeenCalledWith({
        userId: 'user-1',
        name: '新しい物件',
        rent: 100000,
        area: '東京都',
        layout: '2LDK',
      }),
    )
    expect(await screen.findByText('新しい物件')).toBeInTheDocument()
  })

  it('削除ボタンでdeletePropertyを呼び出し、一覧から取り除く', async () => {
    mockFetchProperties.mockResolvedValue([sampleProperty])
    mockDeleteProperty.mockResolvedValue(undefined)
    vi.spyOn(window, 'confirm').mockReturnValue(true)
    const userInteraction = userEvent.setup()

    render(
      <MemoryRouter>
        <PropertyList />
      </MemoryRouter>,
    )

    await screen.findByText('サンライズ大手町')
    await userInteraction.click(screen.getByText('削除'))

    await waitFor(() => expect(mockDeleteProperty).toHaveBeenCalledWith('p1'))
    expect(screen.queryByText('サンライズ大手町')).not.toBeInTheDocument()
  })

  it('ログアウトボタン押下でsignOutを呼び、ログイン画面へ遷移する', async () => {
    mockFetchProperties.mockResolvedValue([])
    const userInteraction = userEvent.setup()

    render(
      <MemoryRouter>
        <PropertyList />
      </MemoryRouter>,
    )

    await waitFor(() => expect(mockFetchProperties).toHaveBeenCalled())
    await userInteraction.click(screen.getByText('ログアウト'))

    expect(mockSignOut).toHaveBeenCalled()
    expect(mockNavigate).toHaveBeenCalledWith('/login', { replace: true })
  })
})
