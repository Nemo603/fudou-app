import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useAuth } from '../contexts/AuthContext'
import { createProperty, deleteProperty, fetchProperties, updateProperty } from '../api/properties'
import PropertyForm from '../components/PropertyForm'
import './PropertyList.css'

export default function PropertyList() {
  const { user, signOut } = useAuth()
  const navigate = useNavigate()

  const [properties, setProperties] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [submitting, setSubmitting] = useState(false)
  // null: 非表示 / 'create': 新規登録フォーム / 物件オブジェクト: そのオブジェクトの編集フォーム
  const [formTarget, setFormTarget] = useState(null)

  useEffect(() => {
    loadProperties()
  }, [])

  const loadProperties = async () => {
    setLoading(true)
    setError('')

    try {
      const data = await fetchProperties()
      setProperties(data)
    } catch {
      setError('物件の取得に失敗しました。')
    } finally {
      setLoading(false)
    }
  }

  const handleLogout = async () => {
    await signOut()
    navigate('/login', { replace: true })
  }

  const handleCreate = async (values) => {
    setSubmitting(true)
    try {
      const created = await createProperty({ userId: user.id, ...values })
      setProperties((prev) => [created, ...prev])
      setFormTarget(null)
    } finally {
      setSubmitting(false)
    }
  }

  const handleUpdate = async (values) => {
    setSubmitting(true)
    try {
      const updated = await updateProperty(formTarget.id, values)
      setProperties((prev) => prev.map((property) => (property.id === updated.id ? updated : property)))
      setFormTarget(null)
    } finally {
      setSubmitting(false)
    }
  }

  const handleDelete = async (id) => {
    if (!window.confirm('この物件を削除しますか？')) return

    try {
      await deleteProperty(id)
      setProperties((prev) => prev.filter((property) => property.id !== id))
    } catch {
      setError('物件の削除に失敗しました。')
    }
  }

  const isFormOpen = formTarget !== null
  const isCreateMode = formTarget === 'create'

  return (
    <div className="property-page">
      <header className="property-header">
        <div>
          <h1>物件一覧</h1>
          <p className="property-user">{user?.email}</p>
        </div>
        <div className="property-header-actions">
          <button className="primary-button" onClick={() => setFormTarget('create')}>
            物件を登録
          </button>
          <button className="logout-button" onClick={handleLogout}>
            ログアウト
          </button>
        </div>
      </header>

      {isFormOpen && (
        <PropertyForm
          initialValues={isCreateMode ? null : formTarget}
          submitting={submitting}
          onCancel={() => setFormTarget(null)}
          onSubmit={isCreateMode ? handleCreate : handleUpdate}
        />
      )}

      {error && <p className="property-error">{error}</p>}

      {loading ? (
        <p className="property-status">読み込み中...</p>
      ) : properties.length === 0 ? (
        <p className="property-status">登録されている物件はありません。</p>
      ) : (
        <div className="property-grid">
          {properties.map((property) => (
            <div className="property-card" key={property.id}>
              <h2 className="property-name">{property.name}</h2>
              <p className="property-rent">家賃 {property.rent.toLocaleString()}円 / 月</p>
              <p className="property-area">{property.area}</p>
              <p className="property-layout">{property.layout}</p>
              <div className="property-card-actions">
                <button onClick={() => setFormTarget(property)}>編集</button>
                <button className="danger-button" onClick={() => handleDelete(property.id)}>
                  削除
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}
