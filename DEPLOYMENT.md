# Deployment quick reference

## Render API
- Root directory: `server`
- Build command: `npm install`
- Start command: `npm start`
- Variables: `MONGO_URI`, `JWT_SECRET` (32+ chars), `CLIENT_URL` (your Vercel URL), `NODE_ENV=production`

## Vercel client
- Root directory: `client`
- Build command: `npm run build`
- Output directory: `dist`
- Variable: `VITE_API_URL=https://YOUR-RENDER-SERVICE.onrender.com/api`

Set the backend `CLIENT_URL` to the exact deployed Vercel origin. For local development use `http://localhost:5173`.
