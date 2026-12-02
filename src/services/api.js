import axios from 'axios';
import { API_BASE_URL } from '../config/apiBaseUrl';
import { setSession } from './authSession';

export const registerUser = async (userData) => {
  const response = await axios.post(`${API_BASE_URL}/auth/register`, userData);
  return response.data;
};

// Turns an axios error into an Error with .status and .code (the backend's
// stable error code), so screens can show the right message instead of
// matching on axios's "Request failed with status code 401".
const toApiError = (error, fallback) => {
  const err = new Error(error.response?.data?.message || fallback);
  err.status = error.response?.status ?? 0; // 0 = network error / no response
  err.code = error.response?.data?.code || (error.response ? 'HTTP_' + error.response.status : 'NETWORK_ERROR');
  err.retryAfterSeconds = error.response?.data?.retryAfterSeconds;
  return err;
};

export const loginUser = async (credentials) => {
  try {
    // withCredentials so the browser stores the httpOnly auth cookies where
    // it allows them; the tokens also come back in the body for Safari.
    const response = await axios.post(
      `${API_BASE_URL}/auth/login`,
      { email: (credentials.email || '').trim(), password: credentials.password },
      { withCredentials: true, timeout: 30000 }
    );
    setSession({
      accessToken: response.data.accessToken,
      refreshToken: response.data.refreshToken,
      csrfToken: response.data.csrfToken,
    });
    return response.data;
  } catch (error) {
    throw toApiError(error, 'Login failed');
  }
};

export const requestPasswordReset = async (email) => {
  try {
    const response = await axios.post(`${API_BASE_URL}/auth/forgot-password`, { email: (email || '').trim() }, { timeout: 30000 });
    return response.data;
  } catch (error) {
    throw toApiError(error, 'Falha ao solicitar redefinição de senha');
  }
};

export const resetPassword = async (token, newPassword) => {
  try {
    const response = await axios.post(`${API_BASE_URL}/auth/reset-password`, { token, newPassword }, { timeout: 30000 });
    return response.data;
  } catch (error) {
    throw toApiError(error, 'Falha ao redefinir senha');
  }
};


export const resendConfirmation = async (email) => {
  try {
    const response = await axios.post(`${API_BASE_URL}/auth/resend-confirmation`, { email: (email || '').trim() }, { timeout: 30000 });
    return response.data;
  } catch (error) {
    throw toApiError(error, 'Could not resend confirmation');
  }
};
