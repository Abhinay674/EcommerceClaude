# Deployment Guide

## Architecture
- **Frontend**: React + Vite → Vercel (free)
- **Backend**: Node.js + Express → Render (free)
- **Database**: MongoDB Atlas (free tier, 512MB)

---

## Step 1 — MongoDB Atlas (Database)

1. Go to https://mongodb.com/atlas and sign up free
2. Create a free **M0** cluster (any region)
3. Under **Database Access** → Add user: `ecommerceUser` / strong password
4. Under **Network Access** → Add IP: `0.0.0.0/0` (allow from anywhere)
5. Click **Connect** → **Drivers** → copy your connection string:
   ```
   mongodb+srv://ecommerceUser:<password>@cluster0.xxxxx.mongodb.net/ecommerce?retryWrites=true&w=majority
   ```
6. Update `backend/.env` with this URI

---

## Step 2 — Seed the Database

Once you have your Atlas URI set in `backend/.env`:
```bash
cd backend
npm install
npm run seed
```
This inserts all 40 products (10 per category) into MongoDB.

---

## Step 3 — Deploy Backend to Render

1. Go to https://render.com and sign up (GitHub login recommended)
2. Push this repo to GitHub:
   ```bash
   git remote add origin https://github.com/YOUR_USERNAME/ecommerce-claude.git
   git push -u origin main
   ```
3. On Render → **New Web Service** → Connect your GitHub repo
4. Settings:
   - **Root Directory**: `backend`
   - **Build Command**: `npm install`
   - **Start Command**: `npm start`
   - **Instance Type**: Free
5. Under **Environment Variables** add:
   - `MONGO_URI` → your Atlas connection string
   - `CLIENT_URL` → `https://your-app.vercel.app` (set after Vercel deploy)
   - `PORT` → `5000`
6. Deploy — note your Render URL e.g. `https://ecommerce-claude-api.onrender.com`

---

## Step 4 — Deploy Frontend to Vercel

1. Go to https://vercel.com and sign up (GitHub login)
2. **Add New Project** → Import your GitHub repo
3. Settings:
   - **Root Directory**: `frontend`
   - **Framework Preset**: Vite
   - **Build Command**: `npm run build`
   - **Output Directory**: `dist`
4. Under **Environment Variables** add:
   - `VITE_API_URL` → `https://your-render-url.onrender.com/api`
5. Deploy!

---

## Step 5 — Update CORS

After both are deployed, go back to Render → your service → Environment Variables:
- Update `CLIENT_URL` to your Vercel URL (e.g. `https://ecommerce-claude.vercel.app`)
- Render will auto-redeploy

---

## Local Development

### Backend
```bash
cd backend
npm install
cp .env.example .env   # Add your MONGO_URI
npm run dev            # Starts on http://localhost:5000
npm run seed           # Seed 40 products
```

### Frontend
```bash
cd frontend
npm install
npm run dev            # Starts on http://localhost:5173
```

The frontend proxies `/api` to `http://localhost:5000` automatically via Vite config.
