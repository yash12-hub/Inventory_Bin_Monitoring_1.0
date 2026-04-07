# Inventory Bin Monitoring (Frontend)

React + Vite + Tailwind frontend wired to Spring Boot backend APIs.

## Implemented Scope

- Add/edit/delete brands and series via backend APIs
- Stock add/sell flows with backend persistence
- Auto-order controls, transaction history, revenue views
- Notifications fetched from backend and mark-read support
- Dashboard metrics and filters driven by API-backed inventory state

## Tech

- React (Vite)
- Tailwind CSS `3.3.3` (stable)

## Run

```powershell
npm install
npm run dev
```

## API Base URL

Frontend uses `VITE_API_BASE_URL` (defaults to `http://localhost:8081/api`).

Create `.env` if needed:

```powershell
VITE_API_BASE_URL=http://localhost:8081/api
```

## Build

```powershell
npm run build
```

## Notes

- Start backend first so frontend can sync data.
- If backend is down, action calls will show API error messages in UI.
