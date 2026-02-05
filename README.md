# Futuristic X Clone (Full Stack)

This app includes a React frontend and an Express + Postgres backend with JWT auth, posts, and likes.

## Prerequisites
- Node.js 18+
- Postgres 14+

## Backend setup
1. Copy `server/.env.example` to `server/.env` and fill in `DATABASE_URL` and `JWT_SECRET`.
2. Create the database and tables:
   - Create DB: `createdb futuristic_x`
   - Apply schema: `psql "$DATABASE_URL" -f server/schema.sql`
3. Install dependencies and start the API:
   - `cd server`
   - `npm install`
   - `npm run dev`

The API runs on `http://localhost:5000` and the frontend expects `VITE_API_URL` pointing to it.

## Frontend setup
1. Copy `.env.example` to `.env` and set `VITE_API_URL` if needed.
2. Install dependencies and run the client:
   - `npm install`
   - `npm run dev`

## Available endpoints
- `POST /auth/register`
- `POST /auth/login`
- `GET /me`
- `GET /posts`
- `POST /posts`
- `POST /posts/:id/like`
- `DELETE /posts/:id/like`
