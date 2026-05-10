# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Dev Commands

Both servers must run simultaneously in separate terminals.

```bash
# Terminal 1 — backend (port 3001, auto-restarts on change)
cd server && npm run dev

# Terminal 2 — frontend (port 5173, HMR)
cd client && npm run dev
```

Production:
```bash
cd server && npm start
cd client && npm run build   # outputs to client/dist/
cd client && npm run preview
```

## Architecture

This is a two-process monorepo. The frontend **never calls OpenWeatherMap directly** — it only talks to the backend, which keeps the API key server-side.

```
Browser (5173) → Vite proxy /api/* → Express (3001) → OpenWeatherMap API
```

The Vite dev proxy (`client/vite.config.js`) rewrites `/api/*` requests to `http://localhost:3001`, so the frontend uses relative paths like `fetch('/api/weather?city=London')` with no hardcoded port.

### Backend (`server/`)

- **`src/index.js`** — entry point; mounts CORS (origin locked to `http://localhost:5173`), JSON body parser, and the weather router at `/api/weather`
- **`src/routes/weather.js`** — `GET /api/weather?city=` validates the query param, delegates to the service, maps thrown errors to HTTP status codes
- **`src/services/openweather.js`** — the only file that knows about OWM; calls the `Current Weather Data` endpoint with `units=metric`, normalizes the raw response into `{ city, country, temperature, description, humidity, windSpeed, iconCode }`, and throws structured errors with a `.status` property for 401/404

All files use ES modules (`"type": "module"` in `server/package.json`).

### Frontend (`client/src/`)

- **`api/weather.js`** — single `getWeather(city)` function; throws with the error message from the backend JSON on non-OK responses
- **`App.jsx`** — owns all state (`weather`, `loading`, `error`); passes `onSearch` down to `SearchBar`, renders `WeatherCard` when data is available
- **`components/WeatherIcon.jsx`** — renders the OWM icon CDN URL (`img/wn/{iconCode}@2x.png`)
- All styling is in `src/styles/App.css` (no CSS modules or Tailwind)

### Environment

`server/.env` (not committed) must contain:
```
OPENWEATHER_API_KEY=<key>
PORT=3001
```

OWM free-tier keys can take up to 2 hours to activate after registration.

## API Contract

```
GET /api/weather?city={cityName}
```

Success `200`:
```json
{ "city", "country", "temperature", "description", "humidity", "windSpeed", "iconCode" }
```

Errors: `400` missing city · `404` city not found · `401` bad API key · `500` OWM/network failure
