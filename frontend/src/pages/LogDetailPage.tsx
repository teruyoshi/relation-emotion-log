import { useState, useEffect } from 'react'
import { useParams, Link } from 'react-router-dom'
import { useApi } from '../hooks/useApi'
import { LogWithTags } from '../types'

function LogDetailPage() {
  const { id } = useParams<{ id: string }>()
  const { getLogById, loading, error } = useApi()
  const [log, setLog] = useState<LogWithTags | null>(null)

  useEffect(() => {
    if (id) {
      fetchLog(parseInt(id, 10))
    }
  }, [id])

  const fetchLog = async (logId: number) => {
    try {
      const data = await getLogById(logId)
      setLog(data)
    } catch (err) {
      // Error handled by useApi hook
    }
  }

  if (loading) {
    return <div className="loading">読み込み中...</div>
  }

  if (error) {
    return (
      <div>
        <div className="error">{error}</div>
        <Link to="/" className="btn btn-secondary">
          一覧に戻る
        </Link>
      </div>
    )
  }

  if (!log) {
    return (
      <div>
        <div className="error">ログが見つかりませんでした</div>
        <Link to="/" className="btn btn-secondary">
          一覧に戻る
        </Link>
      </div>
    )
  }

  return (
    <div>
      <div style={{ marginBottom: '20px' }}>
        <Link to="/" className="btn btn-secondary">
          ← 一覧に戻る
        </Link>
      </div>

      <div className="log-item">
        <h2>{log.date}</h2>

        <div className="log-tags">
          {log.relationship_tags.map(tag => (
            <span key={tag.id} className="tag relationship">
              {tag.name}
            </span>
          ))}
          {log.emotion_tags.map(tag => (
            <span key={tag.id} className="tag emotion">
              {tag.name}
            </span>
          ))}
        </div>

        <div style={{ marginTop: '30px' }}>
          <h3>今日あった出来事</h3>
          <div style={{
            backgroundColor: '#f8f9fa',
            padding: '15px',
            borderRadius: '4px',
            border: '1px solid #dee2e6',
            whiteSpace: 'pre-wrap',
            lineHeight: '1.6'
          }}>
            {log.event_text}
          </div>
        </div>

        <div style={{ marginTop: '30px' }}>
          <h3>そのときどう感じたか</h3>
          <div style={{
            backgroundColor: '#fff3cd',
            padding: '15px',
            borderRadius: '4px',
            border: '1px solid #ffeaa7',
            whiteSpace: 'pre-wrap',
            lineHeight: '1.6'
          }}>
            {log.emotion_text}
          </div>
        </div>

        <div style={{ marginTop: '30px' }}>
          <h3>なぜそう感じたか</h3>
          <div style={{
            backgroundColor: '#d4edda',
            padding: '15px',
            borderRadius: '4px',
            border: '1px solid #c3e6cb',
            whiteSpace: 'pre-wrap',
            lineHeight: '1.6'
          }}>
            {log.reason_text}
          </div>
        </div>

        <div style={{ marginTop: '30px', fontSize: '14px', color: '#666' }}>
          <p>作成日時: {new Date(log.created_at).toLocaleString('ja-JP')}</p>
        </div>
      </div>
    </div>
  )
}

export default LogDetailPage