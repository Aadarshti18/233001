import { useEffect, useMemo, useState } from 'react'
import {
  AppBar,
  Box,
  Button,
  Chip,
  Container,
  CssBaseline,
  Divider,
  FormControl,
  InputLabel,
  LinearProgress,
  MenuItem,
  Paper,
  Select,
  Stack,
  Tab,
  Tabs,
  TextField,
  Toolbar,
  Typography,
  Alert,
  Snackbar,
} from '@mui/material'
import NotificationsActiveIcon from '@mui/icons-material/NotificationsActive'
import ArticleIcon from '@mui/icons-material/Article'
import RefreshIcon from '@mui/icons-material/Refresh'
import {
  fetchNotifications,
  sortPriority,
  countByType,
} from './api.js'

const TYPES = ['All', 'Placement', 'Result', 'Event']

function NotificationItem({ notification, viewed, onMarkViewed }) {
  return (
    <Paper elevation={2} sx={{ p: 2, borderLeft: viewed ? '4px solid transparent' : '4px solid #1976d2' }}>
      <Stack direction="row" justifyContent="space-between" alignItems="center" spacing={2}>
        <Box>
          <Stack direction="row" spacing={1} alignItems="center">
            <Chip label={notification.Type} color={notification.Type === 'Placement' ? 'primary' : notification.Type === 'Result' ? 'success' : 'info'} size="small" />
            {!viewed && <Chip label="New" color="warning" size="small" />}
          </Stack>
          <Typography variant="h6" sx={{ mt: 1, fontWeight: viewed ? 500 : 700 }}>
            {notification.Message}
          </Typography>
          <Typography variant="body2" color="text.secondary">
            {new Date(notification.Timestamp).toLocaleString()}
          </Typography>
          <Typography variant="caption" color="text.secondary">
            ID: {notification.ID}
          </Typography>
        </Box>
        <Button variant="outlined" onClick={() => onMarkViewed(notification.ID)}>
          {viewed ? 'Viewed' : 'Mark as Viewed'}
        </Button>
      </Stack>
    </Paper>
  )
}

function NotificationList({ notifications, viewedIds, onMarkViewed }) {
  if (notifications.length === 0) {
    return <Alert severity="info">No notifications found for this filter.</Alert>
  }

  return (
    <Stack spacing={2}>
      {notifications.map((notification) => (
        <NotificationItem
          key={notification.ID}
          notification={notification}
          viewed={viewedIds.includes(notification.ID)}
          onMarkViewed={onMarkViewed}
        />
      ))}
    </Stack>
  )
}

export default function App() {
  const [currentTab, setCurrentTab] = useState('all')
  const [filterType, setFilterType] = useState('All')
  const [notifications, setNotifications] = useState([])
  const [topNotifications, setTopNotifications] = useState([])
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [viewedIds, setViewedIds] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem('viewedNotifications') || '[]')
    } catch {
      return []
    }
  })
  const [page, setPage] = useState(1)
  const [limit, setLimit] = useState(10)
  const [topN, setTopN] = useState(10)
  const [snackbar, setSnackbar] = useState('')

  const filteredNotifications = useMemo(() => {
    if (filterType === 'All') return notifications
    return notifications.filter((item) => item.Type === filterType)
  }, [notifications, filterType])

  const summary = useMemo(() => countByType(notifications), [notifications])

  useEffect(() => {
    async function load() {
      setLoading(true)
      setError('')
      try {
        const data = await fetchNotifications({ limit, page, notification_type: filterType === 'All' ? '' : filterType })
        setNotifications(data)
        if (currentTab === 'priority') {
          setTopNotifications(sortPriority(data, topN))
        }
      } catch (err) {
        setError(err.message || 'Unable to load notifications')
      } finally {
        setLoading(false)
      }
    }
    load()
  }, [filterType, limit, page, currentTab, topN])

  useEffect(() => {
    if (currentTab === 'priority') {
      setTopNotifications(sortPriority(filteredNotifications, topN))
    }
  }, [filteredNotifications, currentTab, topN])

  const handleViewed = (id) => {
    setViewedIds((prev) => {
      const next = prev.includes(id) ? prev : [...prev, id]
      localStorage.setItem('viewedNotifications', JSON.stringify(next))
      return next
    })
  }

  const handleTabChange = (event, value) => {
    setCurrentTab(value)
    setPage(1)
  }

  return (
    <Box sx={{ minHeight: '100vh', background: '#f4f6fb' }}>
      <CssBaseline />
      <AppBar position="sticky" color="primary" elevation={3}>
        <Toolbar>
          <NotificationsActiveIcon sx={{ mr: 1 }} />
          <Typography variant="h6" sx={{ flexGrow: 1 }}>
            Campus Notification Dashboard
          </Typography>
          <Button color="inherit" startIcon={<RefreshIcon />} onClick={() => window.location.reload()}>
            Refresh
          </Button>
        </Toolbar>
      </AppBar>

      <Container maxWidth="lg" sx={{ py: 4 }}>
        <Paper sx={{ p: { xs: 2, md: 3 }, mb: 3 }}>
          <Typography variant="h4" gutterBottom>
            Notification Center
          </Typography>
          <Typography variant="body1" color="text.secondary">
            View all notifications and the current top priority notifications. Unread alerts are highlighted, and you can filter by type for rapid triage.
          </Typography>
        </Paper>

        <Paper sx={{ mb: 3 }}>
          <Tabs value={currentTab} onChange={handleTabChange} indicatorColor="primary" textColor="primary" variant="fullWidth">
            <Tab value="all" label="All Notifications" icon={<ArticleIcon />} iconPosition="start" />
            <Tab value="priority" label="Priority Notifications" icon={<NotificationsActiveIcon />} iconPosition="start" />
          </Tabs>
        </Paper>

        <Box sx={{ display: 'grid', gap: 3, gridTemplateColumns: { xs: '1fr', lg: '320px 1fr' } }}>
          <Paper sx={{ p: 3, position: 'sticky', top: 24, alignSelf: 'start' }}>
            <Stack spacing={2}>
              <Typography variant="h6">Filters</Typography>
              <FormControl fullWidth>
                <InputLabel>Type</InputLabel>
                <Select value={filterType} label="Type" onChange={(event) => setFilterType(event.target.value)}>
                  {TYPES.map((type) => (
                    <MenuItem key={type} value={type}>
                      {type}
                    </MenuItem>
                  ))}
                </Select>
              </FormControl>
              <TextField label="Page" type="number" inputProps={{ min: 1 }} value={page} onChange={(event) => setPage(Math.max(1, Number(event.target.value)))} />
              <TextField label="Page Size" type="number" inputProps={{ min: 5, max: 50 }} value={limit} onChange={(event) => setLimit(Math.max(5, Math.min(50, Number(event.target.value))))} />
              {currentTab === 'priority' && (
                <TextField label="Top n" type="number" inputProps={{ min: 3, max: 20 }} value={topN} onChange={(event) => setTopN(Math.max(3, Math.min(20, Number(event.target.value))))} />
              )}
              <Divider />
              <Typography variant="subtitle1">Summary</Typography>
              <Stack direction="row" spacing={1} flexWrap="wrap">
                <Chip label={`Placement: ${summary.Placement}`} color="primary" />
                <Chip label={`Result: ${summary.Result}`} color="success" />
                <Chip label={`Event: ${summary.Event}`} color="info" />
              </Stack>
              <Button variant="outlined" onClick={() => setViewedIds([])}>
                Clear Viewed History
              </Button>
            </Stack>
          </Paper>

          <Box>
            <Paper sx={{ p: 3, mb: 3 }}>
              <Stack direction={{ xs: 'column', sm: 'row' }} justifyContent="space-between" alignItems="center" spacing={2}>
                <Box>
                  <Typography variant="h6">{currentTab === 'all' ? 'All Notifications' : 'Priority Notifications'}</Typography>
                  <Typography variant="body2" color="text.secondary">
                    {currentTab === 'all'
                      ? 'Notifications are fetched from the API with paging and type filter.'
                      : 'Showing the top ranked notifications by type weight and recency.'}
                  </Typography>
                </Box>
                <Button variant="contained" onClick={() => setSnackbar('Use the filter pane to adjust results')}>
                  Info
                </Button>
              </Stack>
            </Paper>

            {loading && <LinearProgress />}

            <Box sx={{ opacity: loading ? 0.5 : 1, pointerEvents: loading ? 'none' : 'auto' }}>
              {error ? (
                <Alert severity="error">{error}</Alert>
              ) : currentTab === 'all' ? (
                <NotificationList notifications={filteredNotifications} viewedIds={viewedIds} onMarkViewed={handleViewed} />
              ) : (
                <NotificationList notifications={topNotifications} viewedIds={viewedIds} onMarkViewed={handleViewed} />
              )}
            </Box>
          </Box>
        </Box>
      </Container>

      <Snackbar open={!!snackbar} autoHideDuration={3000} onClose={() => setSnackbar('')} message={snackbar} />
    </Box>
  )
}
