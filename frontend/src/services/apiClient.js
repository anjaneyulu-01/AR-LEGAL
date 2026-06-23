import axios from 'axios';
import toast from 'react-hot-toast';

const apiClient = axios.create({
  baseURL: import.meta.env.VITE_API_URL || '/api/v1',
  withCredentials: true,
  headers: { 'Content-Type': 'application/json' },
});

// Attach bearer token (cookie auth is also supported by the backend).
apiClient.interceptors.request.use((config) => {
  const token = localStorage.getItem('ar_token');
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

// Normalise errors + global 401 handling.
apiClient.interceptors.response.use(
  (response) => response,
  (error) => {
    const status = error.response?.status;
    const message = error.response?.data?.message || error.message || 'Something went wrong';

    if (status === 401 && !error.config?.skipAuthRedirect) {
      localStorage.removeItem('ar_token');
      if (!window.location.pathname.startsWith('/login')) {
        window.location.assign('/login');
      }
    }
    return Promise.reject({ ...error, message, status });
  }
);

/** Thin helper that returns the `data` envelope payload directly. */
export const request = async (promise) => {
  const res = await promise;
  return res.data; // { success, message, data, meta }
};

export const notifyError = (err) => toast.error(err?.message || 'Request failed');

export default apiClient;
