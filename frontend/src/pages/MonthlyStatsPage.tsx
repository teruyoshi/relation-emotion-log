import { useState, useEffect } from 'react'
import { useApi } from '../hooks/useApi'
import { MonthlyStats } from '../types'

function MonthlyStatsPage() {
  const { getMonthlyStats, loading, error } = useApi()
  const [stats, setStats] = useState<MonthlyStats | null>(null)
  const [selectedMonth, setSelectedMonth] = useState('')

  useEffect(() => {
    // デフォルトで現在の月を設定
    const now = new Date()
    const currentMonth = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}`
    setSelectedMonth(currentMonth)
    fetchStats(currentMonth)
  }, [])

  const fetchStats = async (month: string) => {
    try {
      const data = await getMonthlyStats(month)
      setStats(data)
    } catch (err) {
      // Error handled by useApi hook
    }
  }

  const handleMonthChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const month = e.target.value
    setSelectedMonth(month)
    if (month) {
      fetchStats(month)
    }
  }

  // すべての人間関係タグと感情タグを取得
  const relationshipTags = stats ? Object.keys(stats.stats).sort() : []
  const emotionTags = stats ? Array.from(
    new Set(
      Object.values(stats.stats).flatMap(emotionMap => Object.keys(emotionMap))
    )
  ).sort() : []

  const getCount = (relationshipTag: string, emotionTag: string): number => {
    return stats?.stats[relationshipTag]?.[emotionTag] || 0
  }

  const getTotalForRelationship = (relationshipTag: string): number => {
    if (!stats) return 0
    return Object.values(stats.stats[relationshipTag] || {}).reduce((sum, count) => sum + count, 0)
  }

  const getTotalForEmotion = (emotionTag: string): number => {
    if (!stats) return 0
    return relationshipTags.reduce((sum, relTag) => {
      return sum + (stats.stats[relTag]?.[emotionTag] || 0)
    }, 0)
  }

  const getGrandTotal = (): number => {
    if (!stats) return 0
    return relationshipTags.reduce((sum, relTag) => sum + getTotalForRelationship(relTag), 0)
  }

  return (
    <div>
      <h2>月別集計</h2>

      <div className="form-group" style={{ maxWidth: '300px' }}>
        <label htmlFor="month">月を選択</label>
        <input
          type="month"
          id="month"
          value={selectedMonth}
          onChange={handleMonthChange}
        />
      </div>

      {error && <div className="error">{error}</div>}

      {loading ? (
        <div className="loading">読み込み中...</div>
      ) : stats ? (
        <div>
          <h3>{stats.month} の集計結果</h3>

          {relationshipTags.length === 0 ? (
            <p>この月にはログがありません。</p>
          ) : (
            <div style={{ overflowX: 'auto' }}>
              <table className="stats-table">
                <thead>
                  <tr>
                    <th>人間関係</th>
                    {emotionTags.map(emotion => (
                      <th key={emotion}>{emotion}</th>
                    ))}
                    <th>合計</th>
                  </tr>
                </thead>
                <tbody>
                  {relationshipTags.map(relationship => (
                    <tr key={relationship}>
                      <td style={{ fontWeight: 'bold' }}>{relationship}</td>
                      {emotionTags.map(emotion => {
                        const count = getCount(relationship, emotion)
                        return (
                          <td
                            key={emotion}
                            style={{
                              backgroundColor: count > 0 ? '#e3f2fd' : 'transparent',
                              fontWeight: count > 0 ? 'bold' : 'normal'
                            }}
                          >
                            {count > 0 ? count : '-'}
                          </td>
                        )
                      })}
                      <td style={{ fontWeight: 'bold', backgroundColor: '#f5f5f5' }}>
                        {getTotalForRelationship(relationship)}
                      </td>
                    </tr>
                  ))}
                  <tr style={{ backgroundColor: '#f8f9fa', fontWeight: 'bold' }}>
                    <td>合計</td>
                    {emotionTags.map(emotion => (
                      <td key={emotion}>{getTotalForEmotion(emotion)}</td>
                    ))}
                    <td style={{ backgroundColor: '#e9ecef' }}>{getGrandTotal()}</td>
                  </tr>
                </tbody>
              </table>
            </div>
          )}

          {relationshipTags.length > 0 && (
            <div style={{ marginTop: '30px' }}>
              <h4>分析のヒント</h4>
              <ul style={{ color: '#666', fontSize: '14px' }}>
                <li>どの人間関係で多く感情が動いていますか？</li>
                <li>特定の感情が多く現れている関係はありますか？</li>
                <li>バランスの取れていない関係はありませんか？</li>
                <li>前月と比較してどのような変化がありますか？</li>
              </ul>
            </div>
          )}
        </div>
      ) : (
        <p>月を選択してください。</p>
      )}
    </div>
  )
}

export default MonthlyStatsPage