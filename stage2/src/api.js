const API_BASE = 'http://20.207.122.201/evaluation-service/notifications'

const SAMPLE_NOTIFICATIONS = [
  {
    ID: 'a1',
    Type: 'Placement',
    Message: 'CSX Corporation hiring',
    Timestamp: '2026-05-05T08:30:00Z',
  },
  {
    ID: 'b2',
    Type: 'Result',
    Message: 'Mid-sem exam results available',
    Timestamp: '2026-05-05T09:15:00Z',
  },
  {
    ID: 'c3',
    Type: 'Event',
    Message: 'Campus clean-up event today',
    Timestamp: '2026-05-05T10:00:00Z',
  },
  {
    ID: 'd4',
    Type: 'Placement',
    Message: 'Interview slot confirmed',
    Timestamp: '2026-05-05T07:55:00Z',
  },
  {
    ID: 'e5',
    Type: 'Result',
    Message: 'Project evaluation released',
    Timestamp: '2026-05-04T20:22:00Z',
  },
]

const TYPE_WEIGHTS = {
  Placement: 3,
  Result: 2,
  Event: 1,
}

function getScore(notification) {
  const typeScore = TYPE_WEIGHTS[notification.Type] ?? 0
  const timeScore = Date.parse(notification.Timestamp) || 0
  return typeScore * 1e12 + timeScore
}

export async function fetchNotifications({ limit = 10, page = 1, notification_type = '' } = {}) {
  const params = new URLSearchParams()
  params.set('limit', String(limit))
  params.set('page', String(page))
  if (notification_type) {
    params.set('notification_type', notification_type)
  }

  const token = import.meta.env.VITE_API_TOKEN
  const headers = {
    Accept: 'application/json',
  }
  if (token) {
    headers.Authorization = `Bearer ${token}`
  }

  try {
    const response = await fetch(`${API_BASE}?${params.toString()}`, { headers })
    if (!response.ok) {
      throw new Error(`${response.status} ${response.statusText}`)
    }
    const data = await response.json()
    if (Array.isArray(data.notifications)) {
      return data.notifications
    }
    if (Array.isArray(data)) {
      return data
    }
    return []
  } catch (error) {
    console.warn('API fetch failed:', error.message)
    return SAMPLE_NOTIFICATIONS
  }
}

export function sortPriority(notifications, topN = 10) {
  return [...notifications]
    .sort((a, b) => getScore(b) - getScore(a))
    .slice(0, topN)
}

export function countByType(notifications) {
  return notifications.reduce(
    (acc, item) => ({
      ...acc,
      [item.Type]: (acc[item.Type] || 0) + 1,
    }),
    { Placement: 0, Result: 0, Event: 0 },
  )
}
