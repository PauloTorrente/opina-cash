// Single source of truth for the backend's base URL — every API call in
// this app used to hardcode 'https://enova-backend.onrender.com/api'
// directly (11 places, 9 files), which meant there was no way to ever
// test against a local backend: npm run dev always talked to production.
// VITE_API_BASE_URL (set in .env, gitignored) overrides this for local
// dev; the production build falls back to Render when that var isn't set.
export const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || 'https://enova-backend.onrender.com/api';
