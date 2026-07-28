import { useNavigate } from 'react-router-dom'
import { useAuth } from '../contexts/AuthContext'
import './PropertyList.css'

// 物件一覧のダミーデータ（バックエンドAPIは未接続）
const DUMMY_PROPERTIES = [
  { id: 1, name: 'サンライズ大手町', rent: 128000, area: '東京都千代田区' },
  { id: 2, name: 'グランデ横浜みなとみらい', rent: 145000, area: '神奈川県横浜市' },
  { id: 3, name: 'パークハイム梅田', rent: 98000, area: '大阪府大阪市' },
  { id: 4, name: 'リバーサイド名古屋栄', rent: 87000, area: '愛知県名古屋市' },
  { id: 5, name: 'コーポ札幌中央', rent: 62000, area: '北海道札幌市' },
  { id: 6, name: 'メゾン福岡天神', rent: 79000, area: '福岡県福岡市' },
]

export default function PropertyList() {
  const { user, signOut } = useAuth()
  const navigate = useNavigate()

  const handleLogout = async () => {
    await signOut()
    navigate('/login', { replace: true })
  }

  return (
    <div className="property-page">
      <header className="property-header">
        <div>
          <h1>物件一覧</h1>
          <p className="property-user">{user?.email}</p>
        </div>
        <button className="logout-button" onClick={handleLogout}>
          ログアウト
        </button>
      </header>

      <div className="property-grid">
        {DUMMY_PROPERTIES.map((property) => (
          <div className="property-card" key={property.id}>
            <h2 className="property-name">{property.name}</h2>
            <p className="property-rent">家賃 {property.rent.toLocaleString()}円 / 月</p>
            <p className="property-area">{property.area}</p>
          </div>
        ))}
      </div>
    </div>
  )
}
