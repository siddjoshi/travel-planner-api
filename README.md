# Travel Planner API

Repo 2 of the Travel Planner demo.

This API receives trip-planning requests from the Web UI, creates a deterministic itinerary, and composes static recommendations from the Recommendation Engine.

## Run

Start the Recommendation Engine first, then run:

```bash
npm install
npm run dev
```

The API runs on `http://localhost:3000` by default.

## Environment

See `.env.example`.

- `PORT` defaults to `3000`.
- `ALLOWED_ORIGIN` defaults to `http://localhost:5173`.
- `RECOMMENDATION_API_BASE_URL` defaults to `http://localhost:4000`.

## Endpoints

### `GET /health`

Returns service health.

### `POST /api/trips/plan`

Request:

```json
{
  "origin": "Seattle",
  "destination": "Tokyo",
  "startDate": "2026-09-10",
  "endDate": "2026-09-17",
  "budget": 2500,
  "interests": ["food", "culture"],
  "tripStyle": "balanced"
}
```

`tripStyle` is optional. Allowed values are `relaxed`, `balanced`, and `packed`; omitted requests default to `balanced`. Invalid values return `400` with `invalid_trip_plan_request` details.

Response contains:

- generated trip ID
- selected or defaulted `tripStyle`
- duration
- estimated budget
- day-by-day itinerary
- grouped static recommendations from Repo 3
- demo-only disclaimer

Example response excerpt:

```json
{
  "tripStyle": "balanced",
  "summary": "A 8-day static demo itinerary from Seattle to Tokyo with a focus on food, culture.",
  "recommendationSource": "static-demo-data"
}
```
