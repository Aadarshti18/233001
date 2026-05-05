const TYPE_WEIGHTS = {
  Placement: 3,
  Result: 2,
  Event: 1,
};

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
];

function getTypeWeight(type) {
  return TYPE_WEIGHTS[type] ?? 0;
}

function normalizeTimestamp(timestamp) {
  const time = Date.parse(timestamp);
  return Number.isNaN(time) ? 0 : time;
}

function getNotificationScore(notification) {
  const typeScore = getTypeWeight(notification.Type) * 1e12;
  const timeScore = normalizeTimestamp(notification.Timestamp);
  return typeScore + timeScore;
}

class MinHeap {
  constructor(compare) {
    this.compare = compare;
    this.heap = [];
  }

  size() {
    return this.heap.length;
  }

  peek() {
    return this.heap[0];
  }

  push(value) {
    this.heap.push(value);
    this._siftUp(this.heap.length - 1);
  }

  pop() {
    const root = this.peek();
    const last = this.heap.pop();
    if (this.heap.length > 0) {
      this.heap[0] = last;
      this._siftDown(0);
    }
    return root;
  }

  _siftUp(index) {
    while (index > 0) {
      const parent = Math.floor((index - 1) / 2);
      if (this.compare(this.heap[index], this.heap[parent]) >= 0) return;
      [this.heap[parent], this.heap[index]] = [this.heap[index], this.heap[parent]];
      index = parent;
    }
  }

  _siftDown(index) {
    const length = this.heap.length;
    while (true) {
      let left = 2 * index + 1;
      let right = 2 * index + 2;
      let smallest = index;

      if (left < length && this.compare(this.heap[left], this.heap[smallest]) < 0) {
        smallest = left;
      }
      if (right < length && this.compare(this.heap[right], this.heap[smallest]) < 0) {
        smallest = right;
      }
      if (smallest === index) return;

      [this.heap[index], this.heap[smallest]] = [this.heap[smallest], this.heap[index]];
      index = smallest;
    }
  }
}

export function getTopNotifications(notifications, topN = 10) {
  if (!Array.isArray(notifications)) return [];
  const heap = new MinHeap((a, b) => a.score - b.score);

  for (const notification of notifications) {
    heap.push({ notification, score: getNotificationScore(notification) });
    if (heap.size() > topN) {
      heap.pop();
    }
  }

  const result = [];
  while (heap.size() > 0) {
    result.push(heap.pop().notification);
  }

  return result.reverse();
}

export async function fetchNotifications(apiUrl, token) {
  try {
    const headers = {
      Accept: 'application/json',
    };
    if (token) {
      headers.Authorization = `Bearer ${token}`;
    }

    const response = await fetch(apiUrl, { headers });
    if (!response.ok) {
      throw new Error(`Fetch failed: ${response.status} ${response.statusText}`);
    }
    const data = await response.json();
    return Array.isArray(data.notifications) ? data.notifications : [];
  } catch (error) {
    console.warn('Notification fetch failed:', error.message);
    return SAMPLE_NOTIFICATIONS;
  }
}

export const DEFAULT_NOTIFICATION_API_URL =
  import.meta.env.VITE_NOTIF_API_URL || 'http://20.207.122.201/evaluation-service/notifications';

export const SAMPLE_NOTIFICATIONS_LIST = SAMPLE_NOTIFICATIONS;
