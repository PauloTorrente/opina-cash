import axios from 'axios';
import { API_BASE_URL } from '../config/apiBaseUrl';

// ─────────────────────────────────────────────────────────────────────────────
// Session transport with a Safari-proof fallback.
//
// The backend sets httpOnly cookies on enova-backend.onrender.com. That's a
// different *site* than opinacash.com, so for the browser they are
// third-party cookies — and Safari (every iPhone, including the in-app
// browser WhatsApp opens) blocks ALL third-party cookies by default. Result:
// /auth/login succeeded, but the very next call (/users/me) arrived with no
// cookie, got 401, and the user saw "Error al iniciar sesión".
//
// Fix: the backend now also returns the tokens in the login/refresh body.
// We keep the access token in memory and send it as `Authorization: Bearer`
// on every API call (fetch and axios). The refresh token is persisted in
// localStorage so a reload / reopening the link keeps the session.
// Cookies still work as before wherever the browser allows them.
//
// Definitive fix (removes the need for any of this): serve the API from a
// subdomain of the site, e.g. api.opinacash.com → cookies become first-party.
// ─────────────────────────────────────────────────────────────────────────────

const REFRESH_KEY = 'oc_rt';

let accessTokenMemory = null;
let csrfTokenMemory = null;
let refreshInFlight = null;

const storage = {
  get() {
    try { return window.localStorage.getItem(REFRESH_KEY); } catch { return null; }
  },
  set(value) {
    try {
      if (value) window.localStorage.setItem(REFRESH_KEY, value);
      else window.localStorage.removeItem(REFRESH_KEY);
    } catch { /* private mode / storage disabled — memory-only session */ }
  },
};

export const getAccessToken = () => accessTokenMemory;
export const getCsrfToken = () => csrfTokenMemory;
export const setCsrfToken = (token) => { csrfTokenMemory = token || null; };

export const setSession = ({ accessToken, refreshToken, csrfToken } = {}) => {
  if (accessToken !== undefined) accessTokenMemory = accessToken || null;
  if (csrfToken !== undefined) csrfTokenMemory = csrfToken || null;
  if (refreshToken) storage.set(refreshToken);
};

export const clearSession = () => {
  accessTokenMemory = null;
  csrfTokenMemory = null;
  storage.set(null);
};

const isApiUrl = (url) => typeof url === 'string' && url.startsWith(API_BASE_URL);
const isRefreshUrl = (url) => typeof url === 'string' && url.includes('/auth/refresh-token');
const isAuthEntryUrl = (url) =>
  typeof url === 'string' && /\/auth\/(login|register|forgot-password|reset-password|logout)/.test(url);

// Uses the ORIGINAL fetch so it never goes through our own wrapper.
let nativeFetch = typeof window !== 'undefined' ? window.fetch.bind(window) : null;

// Gets a fresh access token. Sends the stored refresh token in the body
// (works without cookies); the refresh cookie, if present, rides along too.
// Concurrent callers share one request.
export const refreshSession = () => {
  if (refreshInFlight) return refreshInFlight;

  refreshInFlight = (async () => {
    const stored = storage.get();
    const res = await nativeFetch(`${API_BASE_URL}/auth/refresh-token`, {
      method: 'POST',
      credentials: 'include',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(stored ? { refreshToken: stored } : {}),
    });
    if (!res.ok) {
      if (res.status === 401 || res.status === 400) clearSession();
      const err = new Error(`Refresh failed (${res.status})`);
      err.status = res.status;
      throw err;
    }
    const data = await res.json();
    setSession({ accessToken: data.accessToken, csrfToken: data.csrfToken });
    return data;
  })().finally(() => { refreshInFlight = null; });

  return refreshInFlight;
};

const hasHeader = (headers, name) => {
  if (!headers) return false;
  if (typeof Headers !== 'undefined' && headers instanceof Headers) return headers.has(name);
  return Object.keys(headers).some((k) => k.toLowerCase() === name.toLowerCase());
};

const withAuthHeaders = (headers, token = accessTokenMemory) => {
  if (!token || hasHeader(headers, 'Authorization')) return headers;
  if (typeof Headers !== 'undefined' && headers instanceof Headers) {
    const h = new Headers(headers);
    h.set('Authorization', `Bearer ${token}`);
    return h;
  }
  return { ...(headers || {}), Authorization: `Bearer ${token}` };
};

// ── Transient-failure retry (reads only) ──────────────────────────────────────
// Render's free tier sleeps; the first request after a while, or a mobile
// network blip, can fail with a network error or 502/503. GET requests
// are safe to repeat, so they're retried twice with backoff. Writes (POST/
// PATCH/...) are NEVER retried automatically — the user retries those, and
// the backend makes a repeated survey submission harmless anyway.
const RETRY_DELAYS_MS = [1500, 4000];
// 502/503 = proxy can't reach the app yet (cold start, deploy). 504 is the
// backend's own "this request took too long" — retrying would just wait
// again, so it is deliberately not retried.
const isTransientStatus = (status) => status === 502 || status === 503;
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

const fetchWithRetry = async (doFetch, method) => {
  const idempotent = method === 'GET' || method === 'HEAD';
  for (let attempt = 0; ; attempt++) {
    try {
      const res = await doFetch();
      if (idempotent && isTransientStatus(res.status) && attempt < RETRY_DELAYS_MS.length) {
        await sleep(RETRY_DELAYS_MS[attempt]);
        continue;
      }
      return res;
    } catch (err) {
      if (!idempotent || err?.name === 'AbortError' || attempt >= RETRY_DELAYS_MS.length) throw err;
      await sleep(RETRY_DELAYS_MS[attempt]);
    }
  }
};

let installed = false;

// Call once at startup (main.jsx). Patches window.fetch and the global axios
// instance so EVERY existing API call gets the Bearer fallback and one
// automatic refresh-and-retry on 401 — without editing each call site.
export const installAuthTransport = () => {
  if (installed || typeof window === 'undefined') return;
  installed = true;
  nativeFetch = window.fetch.bind(window);

  window.fetch = async (input, init = {}) => {
    const url = typeof input === 'string' ? input : input?.url;
    if (!isApiUrl(url) || typeof input !== 'string') return nativeFetch(input, init);

    const method = String(init.method || 'GET').toUpperCase();
    const send = (token) => fetchWithRetry(
      () => nativeFetch(input, { ...init, headers: withAuthHeaders(init.headers, token) }),
      method
    );
    const sentWith = accessTokenMemory;
    const res = await send(sentWith);

    if (res.status === 401 && !isRefreshUrl(url) && !isAuthEntryUrl(url) && (storage.get() || accessTokenMemory)) {
      try {
        // If another request already renewed the session while this one was
        // in flight, just retry with the new token — don't refresh again.
        if (!accessTokenMemory || accessTokenMemory === sentWith) {
          await refreshSession();
        }
        return send(accessTokenMemory);
      } catch {
        return res;
      }
    }
    return res;
  };

  attachAxiosAuth(axios);
};

// Adds Bearer + CSRF headers and a single refresh-and-retry on 401 to an
// axios instance (global axios or one made with axios.create).
export const attachAxiosAuth = (instance) => {
  instance.interceptors.request.use((config) => {
    const fullUrl = config.baseURL ? `${config.baseURL}${config.url || ''}` : config.url;
    if (isApiUrl(fullUrl) || config.baseURL === API_BASE_URL) {
      config.headers = config.headers || {};
      if (accessTokenMemory && !config.headers.Authorization) {
        config.headers.Authorization = `Bearer ${accessTokenMemory}`;
      }
      config.__ocSentWith = accessTokenMemory;
      const method = config.method?.toUpperCase();
      if (method && !['GET', 'HEAD', 'OPTIONS'].includes(method) && csrfTokenMemory && !config.headers['X-CSRF-Token']) {
        config.headers['X-CSRF-Token'] = csrfTokenMemory;
      }
    }
    return config;
  });

  instance.interceptors.response.use(undefined, async (error) => {
    const config = error.config;
    const status = error.response?.status;

    // Transient failure on a read → retry with backoff (see fetchWithRetry).
    const method = String(config?.method || 'get').toUpperCase();
    if (config && (method === 'GET' || method === 'HEAD') && (!error.response || isTransientStatus(status))
        && error.code !== 'ERR_CANCELED') {
      config.__ocAttempt = (config.__ocAttempt || 0) + 1;
      if (config.__ocAttempt <= RETRY_DELAYS_MS.length) {
        await sleep(RETRY_DELAYS_MS[config.__ocAttempt - 1]);
        return instance(config);
      }
    }
    const fullUrl = config ? (config.baseURL ? `${config.baseURL}${config.url || ''}` : config.url) : '';
    if (
      config && status === 401 && !config.__ocRetried &&
      !isRefreshUrl(fullUrl) && !isAuthEntryUrl(fullUrl) &&
      (storage.get() || accessTokenMemory)
    ) {
      config.__ocRetried = true;
      try {
        // Session already renewed by a concurrent request → just retry.
        if (!accessTokenMemory || accessTokenMemory === config.__ocSentWith) {
          await refreshSession();
        }
        if (config.headers) {
          delete config.headers.Authorization;
          delete config.headers['X-CSRF-Token'];
        }
        return instance(config);
      } catch {
        /* fall through to original error */
      }
    }
    return Promise.reject(error);
  });
};
