# Stage 2 Notification UI

This subdirectory contains a responsive React frontend for the notification application.

## Features

- Two pages via tabs: All Notifications and Priority Notifications
- Notification type filter and pagination
- Top `n` priority view with type and recency ranking
- Visual distinction between new and already viewed notifications using local storage
- Material UI styling only

## Run locally

```bash
cd stage2
npm install
npm run dev
```

Open `http://localhost:3000` in your browser.

If the API is protected, copy `.env.example` to `.env` and add `VITE_API_TOKEN`.

## API

The app calls `http://20.207.122.201/evaluation-service/notifications` with these query parameters:

- `limit`
- `page`
- `notification_type`

If the API is protected, add `VITE_API_TOKEN` to a `.env` file in this folder.
