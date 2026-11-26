# Smart Task Manager — MERN Stack

A full-stack task manager built with React + Vite, Node.js, Express, MongoDB Atlas and JWT authentication.

## Features
- Register and sign in with hashed passwords (bcrypt)
- JWT-protected API routes
- Each account can access only its own tasks
- Create, edit, delete and complete tasks
- Search, status filter and priority labels
- Dashboard statistics and responsive layout
- Ready for GitHub, Render (API) and Vercel (client)

## Requirements
- Node.js 20+
- MongoDB Atlas database (or local MongoDB)

## 1. Configure the backend

```bash
cd server
npm install
```

Copy `.env.example` to `.env` and fill in:
- `MONGO_URI`: MongoDB connection string
- `JWT_SECRET`: a long random secret (at least 32 characters)
- `CLIENT_URL`: `http://localhost:5173`

Start the API:

```bash
npm run dev
```

API runs at `http://localhost:5000`.

## 2. Configure the frontend

In a second terminal:

```bash
cd client
npm install
```

Copy `client/.env.example` to `client/.env`:

```env
VITE_API_URL=http://localhost:5000/api
```

Start Vite:

```bash
npm run dev
```

Open `http://localhost:5173`.

## 3. GitHub

Create an empty repository, then from this project root:

```bash
git init
git add .
git commit -m "Build Smart Task Manager MERN application"
git branch -M main
git remote add origin https://github.com/YOUR_USERNAME/smart-task-manager.git
git push -u origin main
```

Do not commit `.env` files.

## 4. Deploy the backend to Render

Create a new Web Service connected to your GitHub repository:

- Root Directory: `server`
- Build Command: `npm install`
- Start Command: `npm start`

Set environment variables in Render:
- `MONGO_URI` = your Atlas connection string
- `JWT_SECRET` = a long random secret
- `CLIENT_URL` = your deployed Vercel URL
- `NODE_ENV` = `production`

Render provides the API URL, e.g. `https://your-api.onrender.com`.

## 5. Deploy the frontend to Vercel

Import the same GitHub repository into Vercel:

- Root Directory: `client`
- Framework: Vite
- Build Command: `npm run build`
- Output Directory: `dist`

Set:
- `VITE_API_URL` = `https://your-api.onrender.com/api`

Deploy. If you change environment variables, redeploy the frontend.

After deployment, update the backend `CLIENT_URL` to your exact Vercel URL and redeploy/restart the API.

## API routes

All task routes require `Authorization: Bearer <token>`.

| Method | Route | Purpose |
|---|---|---|
| POST | `/api/auth/register` | Create account |
| POST | `/api/auth/login` | Sign in |
| GET | `/api/auth/me` | Current account |
| GET | `/api/tasks` | List own tasks |
| POST | `/api/tasks` | Create task |
| PUT | `/api/tasks/:id` | Update own task |
| DELETE | `/api/tasks/:id` | Delete own task |

Health check: `GET /api/health`

## Notes
- MongoDB Atlas Network Access must allow connections from your deployment environment. For production, use an appropriately restricted network policy where possible.
- This is a portfolio/demo application. Review security, rate limiting, logging, backups and operational requirements before production use.
