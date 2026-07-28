import { renderHook, waitFor, act } from '@testing-library/react'
import { describe, expect, it, vi, beforeEach } from 'vitest'
import { AuthProvider, useAuth } from './AuthContext'

// Supabaseクライアントをモックして、実際のネットワーク通信は行わない
vi.mock('../supabaseClient', () => {
  const unsubscribe = vi.fn()
  return {
    supabase: {
      auth: {
        getSession: vi.fn().mockResolvedValue({ data: { session: null } }),
        onAuthStateChange: vi.fn().mockReturnValue({
          data: { subscription: { unsubscribe } },
        }),
        signUp: vi.fn().mockResolvedValue({ data: {}, error: null }),
        signInWithPassword: vi.fn().mockResolvedValue({ data: {}, error: null }),
        signOut: vi.fn().mockResolvedValue({ error: null }),
      },
    },
  }
})

import { supabase } from '../supabaseClient'

describe('AuthContext', () => {
  beforeEach(() => {
    vi.clearAllMocks()
    supabase.auth.getSession.mockResolvedValue({ data: { session: null } })
  })

  it('初期状態はloading中で、セッション取得後にloadingがfalseになる', async () => {
    const { result } = renderHook(() => useAuth(), { wrapper: AuthProvider })

    expect(result.current.loading).toBe(true)

    await waitFor(() => expect(result.current.loading).toBe(false))
    expect(result.current.user).toBeNull()
  })

  it('取得したセッションからuserを導出する', async () => {
    const fakeUser = { id: 'user-1', email: 'test@example.com' }
    supabase.auth.getSession.mockResolvedValue({
      data: { session: { user: fakeUser } },
    })

    const { result } = renderHook(() => useAuth(), { wrapper: AuthProvider })

    await waitFor(() => expect(result.current.loading).toBe(false))
    expect(result.current.user).toEqual(fakeUser)
  })

  it('signIn/signUp/signOutがSupabaseの対応するAPIを呼び出す', async () => {
    const { result } = renderHook(() => useAuth(), { wrapper: AuthProvider })
    await waitFor(() => expect(result.current.loading).toBe(false))

    await act(async () => {
      await result.current.signIn('a@example.com', 'password')
    })
    expect(supabase.auth.signInWithPassword).toHaveBeenCalledWith({
      email: 'a@example.com',
      password: 'password',
    })

    await act(async () => {
      await result.current.signUp('b@example.com', 'password')
    })
    expect(supabase.auth.signUp).toHaveBeenCalledWith({
      email: 'b@example.com',
      password: 'password',
    })

    await act(async () => {
      await result.current.signOut()
    })
    expect(supabase.auth.signOut).toHaveBeenCalled()
  })
})
