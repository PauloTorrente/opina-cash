import React, { createContext, useState, useEffect, useContext } from 'react';
import axios from 'axios';
import { API_BASE_URL } from '../config/apiBaseUrl';
import {
  attachAxiosAuth, clearSession, getCsrfToken, refreshSession, setCsrfToken,
} from '../services/authSession';

const AuthContext = createContext();

// Session tokens (access token in memory, refresh token persisted, csrf
// token in memory) live in services/authSession.js — see the long note there
// about Safari blocking the backend's third-party cookies. Re-exported here
// so existing `import { setCsrfToken, getCsrfToken } from AuthContext` keep
// working.
export { setCsrfToken, getCsrfToken };

// Shared client for authenticated calls: cookies ride along where the
// browser allows them (withCredentials), and attachAxiosAuth adds the
// Bearer/CSRF headers plus one refresh-and-retry on 401 for everyone else.
const client = axios.create({ baseURL: API_BASE_URL, withCredentials: true });
attachAxiosAuth(client);

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const initializeUser = async () => {
      try {
        // If /users/me 401s and we hold a stored refresh token (Safari
        // path), the client's interceptor refreshes and retries once.
        const userResponse = await client.get('/users/me');
        setUser(userResponse.data);
        // A page reload wipes the in-memory csrf/access tokens even though
        // the session survived. Re-prime them so the first save/submit
        // after a reload doesn't fail once first.
        if (!getCsrfToken()) {
          try { await refreshSession(); } catch { /* non-fatal */ }
        }
      } catch (error) {
        // No valid session — stay logged out.
        setUser(null);
      } finally {
        setLoading(false);
      }
    };

    initializeUser();
  }, []);

  // Re-fetches the current profile and swaps it into `user` — used after
  // login, and anywhere else the server-side profile just changed under
  // us (e.g. the wallet balance right after a paid survey response).
  const refreshUser = async () => {
    const userResponse = await client.get('/users/me');
    setUser(userResponse.data);
    return userResponse.data;
  };

  // Called after the login request has already set the auth cookies —
  // fetches the profile to populate `user` (role included).
  const login = async () => {
    try {
      await refreshUser();
      return '/';
    } catch (error) {
      console.error('Login error:', error);
      throw error;
    }
  };

  const logout = async () => {
    try {
      await client.post('/auth/logout');
    } catch (error) {
      console.error('Error calling logout endpoint:', error);
    }
    clearSession();
    setUser(null);
  };

  // Refreshes the access token cookie using the refresh token cookie, and
  // updates the in-memory csrfToken to match the freshly issued one.
  const refreshToken = async () => {
    try {
      await refreshSession();
    } catch (error) {
      await logout();
      throw error;
    }
  };

  const authFetch = async (url, options = {}) => {
    try {
      return await client({ ...options, url });
    } catch (error) {
      // 401 means the access token itself expired; 403 is what the backend
      // sends for a stale/missing CSRF token (see auth.user.middleware.js) —
      // which happens whenever the access token (and the csrfToken cookie
      // tied to its 1h lifetime, see auth.session.controller.js) outlives
      // how long the user spent on the page before submitting. Both are
      // fixed the same way: refresh, which reissues a matching csrfToken
      // cookie, then retry once.
      const status = error.response?.status;
      if (status === 401 || status === 403) {
        await refreshToken();
        return client({ ...options, url });
      }
      throw error;
    }
  };

  return (
    <AuthContext.Provider value={{
      user,
      login,
      logout,
      loading,
      authFetch,
      refreshUser
    }}>
      {children}
    </AuthContext.Provider>
  );
};

// Custom hook to use the auth context
export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};

export default AuthContext;
