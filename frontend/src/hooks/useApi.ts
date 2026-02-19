import { useState, useEffect } from 'react'
import { LogWithTags, CreateLogRequest, LogFilter, MonthlyStats, TagsResponse } from '../types'

const API_BASE = '/api'

export function useApi() {
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const apiCall = async <T>(url: string, options?: RequestInit): Promise<T> => {
    setLoading(true)
    setError(null)

    try {
      const response = await fetch(`${API_BASE}${url}`, {
        headers: {
          'Content-Type': 'application/json',
          ...options?.headers,
        },
        ...options,
      })

      if (!response.ok) {
        const errorData = await response.json().catch(() => ({ error: 'Unknown error' }))
        throw new Error(errorData.error || `HTTP ${response.status}`)
      }

      const data = await response.json()
      return data
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Unknown error occurred'
      setError(message)
      throw new Error(message)
    } finally {
      setLoading(false)
    }
  }

  const createLog = (data: CreateLogRequest) =>
    apiCall<LogWithTags>('/logs', {
      method: 'POST',
      body: JSON.stringify(data),
    })

  const getLogs = (filter?: LogFilter) => {
    const params = new URLSearchParams()

    if (filter?.relationship_tag_ids?.length) {
      params.append('relationship_tag_ids', filter.relationship_tag_ids.join(','))
    }

    if (filter?.emotion_tag_ids?.length) {
      params.append('emotion_tag_ids', filter.emotion_tag_ids.join(','))
    }

    if (filter?.month) {
      params.append('month', filter.month)
    }

    const queryString = params.toString()
    return apiCall<LogWithTags[]>(`/logs${queryString ? `?${queryString}` : ''}`)
  }

  const getLogById = (id: number) =>
    apiCall<LogWithTags>(`/logs/${id}`)

  const getMonthlyStats = (month: string) =>
    apiCall<MonthlyStats>(`/stats/monthly?month=${month}`)

  const getAllTags = () =>
    apiCall<TagsResponse>('/tags')

  return {
    loading,
    error,
    createLog,
    getLogs,
    getLogById,
    getMonthlyStats,
    getAllTags,
  }
}

export function useTags() {
  const [tags, setTags] = useState<TagsResponse | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    const fetchTags = async () => {
      try {
        setLoading(true)
        setError(null)
        const response = await fetch(`${API_BASE}/tags`)

        if (!response.ok) {
          const errorData = await response.json().catch(() => ({ error: 'Unknown error' }))
          throw new Error(errorData.error || `HTTP ${response.status}`)
        }

        const data = await response.json()
        setTags(data)
      } catch (err) {
        const message = err instanceof Error ? err.message : 'Failed to load tags'
        setError(message)
      } finally {
        setLoading(false)
      }
    }

    fetchTags()
  }, [])

  return { tags, loading, error }
}