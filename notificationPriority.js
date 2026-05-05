#!/usr/bin/env node
import { fileURLToPath } from 'url';

/**
 * notificationPriority.js
 *
 * Computes the top N priority notifications using type weight and recency.
 * Designed to work with a protected API and with a continuous update model.
 */

const TYPE_WEIGHTS = {
  Placement: 3,
  Result: 2,
  Event: 1,
};

const DEFAULT_API_URL = 'http://20.207.122.201/evaluation-service/notifications';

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
    this._siftUp(this.size() - 1);
  }

  pop() {
    const root = this.peek();
    const last = this.heap.pop();
    if (this.size() > 0) {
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
    const length = this.size();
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

function getTopNotifications(notifications, topN = 10) {
  if (!Array.isArray(notifications)) return [];
  const heap = new MinHeap((a, b) => a.score - b.score);

  for (const notification of notifications) {
    const score = getNotificationScore(notification);
    heap.push({ notification, score });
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

async function fetchNotifications(apiUrl, token) {
  const headers = {
    'Accept': 'application/json',
  };
  if (token) {
    headers.Authorization = `Bearer ${token}`;
  }

  const response = await fetch(apiUrl, { headers });
  if (!response.ok) {
    throw new Error(`Fetch failed: ${response.status} ${response.statusText}`);
  }
  return response.json();
}

function formatNotification(notification) {
  return `${notification.ID} | ${notification.Type} | ${notification.Message} | ${notification.Timestamp}`;
}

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

async function run() {
  const topN = Number(process.argv[2] ?? 10);
  const apiUrl = process.env.NOTIF_API_URL ?? DEFAULT_API_URL;
  const token = process.env.NOTIF_API_TOKEN;

  let payload;
  try {
    payload = await fetchNotifications(apiUrl, token);
    console.log(`Fetched ${payload.notifications?.length ?? 0} notifications from API.`);
  } catch (error) {
    console.warn(`API fetch failed, using sample notifications. ${error.message}`);
    payload = { notifications: SAMPLE_NOTIFICATIONS };
  }

  const topNotifications = getTopNotifications(payload.notifications, topN);
  console.log(`Top ${topNotifications.length} notifications:`);
  topNotifications.forEach((notification, index) => {
    console.log(`${index + 1}. ${formatNotification(notification)}`);
  });
  return topNotifications;
}

export {
  getNotificationScore,
  getTopNotifications,
  fetchNotifications,
  run,
};

const currentFilePath = fileURLToPath(import.meta.url);
if (process.argv[1] === currentFilePath) {
  run().catch((error) => {
    console.error(error);
    process.exit(1);
  });
}
