import axios from "axios";

// Set VITE_API_URL to override; production builds fall back to the deployed backend
export const API_URL =
  import.meta.env.VITE_API_URL ||
  (import.meta.env.DEV
    ? "http://localhost:3000/api"
    : "https://socialinkbackend.onrender.com/api");

// Socket.IO server lives at the API origin, without the /api path
export const SOCKET_URL = API_URL.replace(/\/api\/?$/, "");

// The JWT is also kept here and sent as a Bearer token, because browsers that
// block third-party cookies (e.g. Safari) never send the backend's auth cookie.
const TOKEN_KEY = "socialink-token";
export const getAuthToken = () => localStorage.getItem(TOKEN_KEY);
export const setAuthToken = (token) => {
  if (token) localStorage.setItem(TOKEN_KEY, token);
  else localStorage.removeItem(TOKEN_KEY);
};

export const axiosInstance = axios.create({
  baseURL: API_URL,
  withCredentials: true,
  headers: {
    "Content-Type": "application/json",
  },
});

axiosInstance.interceptors.request.use((config) => {
  const token = getAuthToken();
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

axiosInstance.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      setAuthToken(null);
    }
    return Promise.reject(error);
  }
);
