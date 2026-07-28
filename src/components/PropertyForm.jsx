import { useState } from 'react'
import './PropertyForm.css'

// 物件の新規登録・編集で共通して使うフォーム
export default function PropertyForm({ initialValues, onSubmit, onCancel, submitting }) {
  const [name, setName] = useState(initialValues?.name ?? '')
  const [rent, setRent] = useState(initialValues?.rent ?? '')
  const [area, setArea] = useState(initialValues?.area ?? '')
  const [layout, setLayout] = useState(initialValues?.layout ?? '')
  const [error, setError] = useState('')

  const isEditMode = Boolean(initialValues)

  const handleSubmit = async (event) => {
    event.preventDefault()
    setError('')

    try {
      await onSubmit({ name, rent: Number(rent), area, layout })
    } catch (submitError) {
      setError(submitError.message)
    }
  }

  return (
    <form className="property-form" onSubmit={handleSubmit}>
      <h2>{isEditMode ? '物件を編集' : '物件を新規登録'}</h2>

      <label htmlFor="property-name">物件名</label>
      <input
        id="property-name"
        value={name}
        onChange={(event) => setName(event.target.value)}
        required
      />

      <label htmlFor="property-rent">家賃（円）</label>
      <input
        id="property-rent"
        type="number"
        min="0"
        value={rent}
        onChange={(event) => setRent(event.target.value)}
        required
      />

      <label htmlFor="property-area">エリア名</label>
      <input
        id="property-area"
        value={area}
        onChange={(event) => setArea(event.target.value)}
        required
      />

      <label htmlFor="property-layout">間取り</label>
      <input
        id="property-layout"
        placeholder="例: 1LDK"
        value={layout}
        onChange={(event) => setLayout(event.target.value)}
        required
      />

      {error && <p className="property-form-error">{error}</p>}

      <div className="property-form-actions">
        <button type="button" className="secondary-button" onClick={onCancel} disabled={submitting}>
          キャンセル
        </button>
        <button type="submit" disabled={submitting}>
          {submitting ? '保存中...' : '保存する'}
        </button>
      </div>
    </form>
  )
}
