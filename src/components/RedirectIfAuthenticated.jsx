import { Navigate } from 'react-router-dom'
import { useAuth } from '../contexts/AuthContext'

// ログイン済みの場合はログイン・会員登録画面から物件一覧へリダイレクトする
export default function RedirectIfAuthenticated({ children }) {
  const { user, loading } = useAuth()

  if (loading) {
    return null
  }

  if (user) {
    return <Navigate to="/properties" replace />
  }

  return children
}
