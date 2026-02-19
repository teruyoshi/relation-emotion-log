import { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'
import { useApi, useTags } from '../hooks/useApi'
import { LogWithTags, LogFilter } from '../types'

function LogListPage() {
  const { getLogs, loading, error } = useApi()
  const { tags } = useTags()
  const [logs, setLogs] = useState<LogWithTags[]>([])

  const [filter, setFilter] = useState<LogFilter>({
    relationship_tag_ids: [],
    emotion_tag_ids: [],
    month: '',
  })

  useEffect(() => {
    fetchLogs()
  }, [])

  const fetchLogs = async (appliedFilter?: LogFilter) => {
    try {
      const data = await getLogs(appliedFilter)
      setLogs(data)
    } catch (err) {
      // Error handled by useApi hook
    }
  }

  const handleFilterChange = (type: 'relationship' | 'emotion', tagId: number, checked: boolean) => {
    const field = type === 'relationship' ? 'relationship_tag_ids' : 'emotion_tag_ids'

    setFilter(prev => ({
      ...prev,
      [field]: checked
        ? [...prev[field], tagId]
        : prev[field].filter(id => id !== tagId)
    }))
  }

  const handleMonthChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setFilter(prev => ({ ...prev, month: e.target.value }))
  }

  const applyFilter = () => {
    fetchLogs(filter)
  }

  const clearFilter = () => {
    const clearedFilter: LogFilter = {
      relationship_tag_ids: [],
      emotion_tag_ids: [],
      month: '',
    }
    setFilter(clearedFilter)
    fetchLogs(clearedFilter)
  }

  const truncateText = (text: string, maxLength: number = 100) => {
    return text.length > maxLength ? text.substring(0, maxLength) + '...' : text
  }

  return (
    <div>
      <h2>ログ一覧</h2>

      {tags && (
        <div className="filter-section">
          <h3>フィルタ</h3>

          <div className="form-group">
            <label>月指定 (YYYY-MM)</label>
            <input
              type="month"
              value={filter.month}
              onChange={handleMonthChange}
            />
          </div>

          <div className="form-group">
            <label>人間関係タグ</label>
            <div className="checkbox-group">
              {tags.relationship_tags.map(tag => (
                <div key={tag.id} className="checkbox-item">
                  <input
                    type="checkbox"
                    id={`filter-rel-${tag.id}`}
                    checked={filter.relationship_tag_ids.includes(tag.id)}
                    onChange={(e) => handleFilterChange('relationship', tag.id, e.target.checked)}
                  />
                  <label htmlFor={`filter-rel-${tag.id}`}>{tag.name}</label>
                </div>
              ))}
            </div>
          </div>

          <div className="form-group">
            <label>感情タグ</label>
            <div className="checkbox-group">
              {tags.emotion_tags.map(tag => (
                <div key={tag.id} className="checkbox-item">
                  <input
                    type="checkbox"
                    id={`filter-emo-${tag.id}`}
                    checked={filter.emotion_tag_ids.includes(tag.id)}
                    onChange={(e) => handleFilterChange('emotion', tag.id, e.target.checked)}
                  />
                  <label htmlFor={`filter-emo-${tag.id}`}>{tag.name}</label>
                </div>
              ))}
            </div>
          </div>

          <div style={{ display: 'flex', gap: '10px', marginTop: '15px' }}>
            <button className="btn btn-primary" onClick={applyFilter}>
              フィルタを適用
            </button>
            <button className="btn btn-secondary" onClick={clearFilter}>
              クリア
            </button>
          </div>
        </div>
      )}

      {error && <div className="error">{error}</div>}

      {loading ? (
        <div className="loading">読み込み中...</div>
      ) : (
        <div>
          <p>{logs.length}件のログ</p>

          {logs.length === 0 ? (
            <p>ログが見つかりませんでした。</p>
          ) : (
            logs.map(log => (
              <div key={log.id} className="log-item">
                <h3>
                  <Link to={`/logs/${log.id}`}>{log.date}</Link>
                </h3>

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

                <p><strong>出来事:</strong> {truncateText(log.event_text)}</p>
                <p><strong>感情:</strong> {truncateText(log.emotion_text)}</p>

                <small style={{ color: '#666' }}>
                  作成日時: {new Date(log.created_at).toLocaleString('ja-JP')}
                </small>
              </div>
            ))
          )}
        </div>
      )}
    </div>
  )
}

export default LogListPage