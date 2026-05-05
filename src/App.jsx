import { useEffect, useState } from 'react'
import './App.css'
import {
  fetchNotifications,
  getTopNotifications,
  DEFAULT_NOTIFICATION_API_URL,
} from './notificationPriority'

function App() {
  const [notifications, setNotifications] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)

  useEffect(() => {
    async function load() {
      setLoading(true)
      setError(null)
      try {
        const token = import.meta.env.VITE_NOTIF_API_TOKEN
        const apiUrl = DEFAULT_NOTIFICATION_API_URL
        const allNotifications = await fetchNotifications(apiUrl, token)
        const topNotifications = getTopNotifications(allNotifications, 10)
        setNotifications(topNotifications)
      } catch (err) {
        setError(err.message || 'Failed to load notifications')
      } finally {
        setLoading(false)
      }
    }
    load()
  }, [])

  return (
    <main className="notification-app">
      <header className="hero-card">
        <h1>Priority Notification Inbox</h1>
        <p>
          Top 10 important unread notifications are ranked by type and recency.
        </p>
      </header>

      <section className="notification-panel">
        {loading ? (
          <div className="status">Loading notifications…</div>
        ) : error ? (
          <div className="status error">{error}</div>
        ) : (
          <>
            <div className="status success">
              Showing the top {notifications.length} notifications
            </div>
            <ol className="notification-list">
              {notifications.map((notification) => (
                <li key={notification.ID} className="notification-item">
                  <div className="notification-top">
                    <span className="notification-type">{notification.Type}</span>
                    <span className="notification-time">
                      {new Date(notification.Timestamp).toLocaleString()}
                    </span>
                  </div>
                  <div className="notification-message">{notification.Message}</div>
                  <div className="notification-id">ID: {notification.ID}</div>
                </li>
              ))}
            </ol>
          </>
        )}
      </section>
    </main>
  )
}

export default App
