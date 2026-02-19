import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useApi, useTags } from '../hooks/useApi'
import { CreateLogRequest } from '../types'

function LogCreatePage() {
  const navigate = useNavigate()
  const { createLog, loading, error } = useApi()
  const { tags, loading: tagsLoading } = useTags()

  const [formData, setFormData] = useState<CreateLogRequest>({
    date: new Date().toISOString().split('T')[0],
    event_text: '',
    emotion_text: '',
    reason_text: '',
    relationship_tag_ids: [],
    emotion_tag_ids: [],
  })

  const [success, setSuccess] = useState<string | null>(null)

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target
    setFormData(prev => ({ ...prev, [name]: value }))
  }

  const handleTagChange = (tagId: number, type: 'relationship' | 'emotion', checked: boolean) => {
    const field = type === 'relationship' ? 'relationship_tag_ids' : 'emotion_tag_ids'

    setFormData(prev => ({
      ...prev,
      [field]: checked
        ? [...prev[field], tagId]
        : prev[field].filter(id => id !== tagId)
    }))
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setSuccess(null)

    try {
      await createLog(formData)
      setSuccess('ログが作成されました！')

      // Reset form
      setFormData({
        date: new Date().toISOString().split('T')[0],
        event_text: '',
        emotion_text: '',
        reason_text: '',
        relationship_tag_ids: [],
        emotion_tag_ids: [],
      })

      // Navigate to list after 2 seconds
      setTimeout(() => {
        navigate('/')
      }, 2000)
    } catch (err) {
      // Error handled by useApi hook
    }
  }

  if (tagsLoading) {
    return <div className="loading">タグを読み込み中...</div>
  }

  if (!tags) {
    return <div className="error">タグの読み込みに失敗しました</div>
  }

  return (
    <div>
      <h2>ログ作成</h2>

      {success && <div className="success">{success}</div>}
      {error && <div className="error">{error}</div>}

      <form onSubmit={handleSubmit}>
        <div className="form-group">
          <label htmlFor="date">日付</label>
          <input
            type="date"
            id="date"
            name="date"
            value={formData.date}
            onChange={handleInputChange}
            max={new Date().toISOString().split('T')[0]}
            required
          />
        </div>

        <div className="form-group">
          <label htmlFor="event_text">今日あった出来事</label>
          <textarea
            id="event_text"
            name="event_text"
            value={formData.event_text}
            onChange={handleInputChange}
            placeholder="どんな出来事がありましたか？"
            required
          />
          <div className="hints">
            <h4>ヒント:</h4>
            <ul>
              <li>どんなやり取りがありましたか？</li>
              <li>印象に残った一言は？</li>
            </ul>
          </div>
        </div>

        <div className="form-group">
          <label htmlFor="emotion_text">そのときどう感じたか</label>
          <textarea
            id="emotion_text"
            name="emotion_text"
            value={formData.emotion_text}
            onChange={handleInputChange}
            placeholder="どのような感情を感じましたか？"
            required
          />
          <div className="hints">
            <h4>ヒント:</h4>
            <ul>
              <li>嬉しい / イラッとした / 不安になった など</li>
              <li>体の反応はありましたか？</li>
            </ul>
          </div>
        </div>

        <div className="form-group">
          <label htmlFor="reason_text">なぜそう感じたか</label>
          <textarea
            id="reason_text"
            name="reason_text"
            value={formData.reason_text}
            onChange={handleInputChange}
            placeholder="なぜそのように感じたのでしょうか？"
            required
          />
          <div className="hints">
            <h4>ヒント:</h4>
            <ul>
              <li>何を期待していましたか？</li>
              <li>何が傷つきましたか？</li>
              <li>過去の経験と関係ありますか？</li>
            </ul>
          </div>
        </div>

        <div className="form-group">
          <label>人間関係タグ（複数選択可）</label>
          <div className="checkbox-group">
            {tags.relationship_tags.map(tag => (
              <div key={tag.id} className="checkbox-item">
                <input
                  type="checkbox"
                  id={`rel-${tag.id}`}
                  checked={formData.relationship_tag_ids.includes(tag.id)}
                  onChange={(e) => handleTagChange(tag.id, 'relationship', e.target.checked)}
                />
                <label htmlFor={`rel-${tag.id}`}>{tag.name}</label>
              </div>
            ))}
          </div>
        </div>

        <div className="form-group">
          <label>感情タグ（複数選択可）</label>
          <div className="checkbox-group">
            {tags.emotion_tags.map(tag => (
              <div key={tag.id} className="checkbox-item">
                <input
                  type="checkbox"
                  id={`emo-${tag.id}`}
                  checked={formData.emotion_tag_ids.includes(tag.id)}
                  onChange={(e) => handleTagChange(tag.id, 'emotion', e.target.checked)}
                />
                <label htmlFor={`emo-${tag.id}`}>{tag.name}</label>
              </div>
            ))}
          </div>
        </div>

        <button type="submit" className="btn btn-primary" disabled={loading}>
          {loading ? '作成中...' : 'ログを作成'}
        </button>
      </form>
    </div>
  )
}

export default LogCreatePage