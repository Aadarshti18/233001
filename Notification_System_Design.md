# Stage 1

## Priority Inbox Design

This solution implements a Priority Inbox that always returns the top `n` most important unread notifications using a combined score based on notification type weight and recency.

### Priority strategy

1. `Placement` notifications are most important.
2. `Result` notifications are next.
3. `Event` notifications are the least important in this ranking.
4. Newer notifications should rank above older notifications for the same type.

### Scoring model

Each notification receives a numeric score defined by:

- `typeWeight`: `Placement = 3`, `Result = 2`, `Event = 1`
- `timeScore`: timestamp epoch milliseconds
- `score = typeWeight * 1e12 + timeScore`

This ensures type weight is the dominant factor while preserving recency ordering inside each type bucket.

## Implementation notes

- The code is in `notificationPriority.js`.
- `getTopNotifications(notifications, topN = 10)` returns the highest-priority notifications in descending order.
- A min-heap of size `topN` maintains the current top notifications efficiently while new notifications arrive.

## Handling continuous updates

To maintain the top `n` efficiently:

- Process each notification exactly once.
- Insert it into a min-heap keyed by score.
- If the heap exceeds `n`, remove the lowest-priority notification.

This gives O(m log n) runtime for `m` notifications and constant memory growth for the top `n` items.

## Protected API handling

- The API endpoint is `http://20.207.122.201/evaluation-service/notifications`.
- The script supports `NOTIF_API_TOKEN` for protected requests via `Authorization: Bearer <token>`.
- If the API request fails, the script falls back to sample notifications for local validation.

## Usage

Run the script from the repository root:

```bash
node notificationPriority.js 10
```

To use the protected route with a token:

```bash
NOTIF_API_TOKEN="your-token" node notificationPriority.js 10
```

## Output

The script prints the top notifications in priority order with their ID, type, message, and timestamp.

## Why this works

- Maintains the top notifications as a continually updated set.
- Uses type weighting plus recency for clear priority ranking.
- Avoids storing notifications in a database.
- Works as a backend-only solution without any UI.
