# BroadRiver Disconnected App Demo

Full-stack demo app for managing BroadRiver users, groups, and audit logs in a disconnected/local storage mode.

## Project Structure

- `client/` - React + Vite frontend
- `server/` - Node.js + Express backend
- `server/storage/` - Excel workbook storage
- `server/data/` - JSON fallback storage

## Local Development

```bash
npm run install-all
npm run build
npm start
```

The server uses `process.env.PORT || 5000` and serves the React production build from `client/dist`.

## APIs

- `GET /api/dashboard`
- `GET /api/users`
- `GET /api/groups`
- `GET /api/logs`
- `POST /api/users`
- `PUT /api/users/:email`
- `DELETE /api/users/:email`

## Storage

The backend creates `server/storage/broadriver_users.xlsx` automatically when the app starts or the first API request is made. The workbook includes `Users`, `Groups`, and `Logs` sheets.

If Excel writing fails, the backend writes a JSON fallback file to `server/data/broadriver_users.json` and records the storage failure in the activity log.

## Render Deployment

1. Push code to GitHub
2. Create new Render Web Service
3. Connect GitHub repo
4. Build command: `npm run build`
5. Start command: `npm start`
6. Environment: Node
7. Deploy and open public URL
