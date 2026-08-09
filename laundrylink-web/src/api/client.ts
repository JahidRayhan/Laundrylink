import axios from "axios";

// Point this at your backend. Vite exposes env vars prefixed with VITE_.
// Falls back to localhost:5000 for local development against the backend
// built earlier.
const baseURL = import.meta.env.VITE_API_URL || "http://localhost:5000/api";

export const apiClient = axios.create({ baseURL });

apiClient.interceptors.request.use((config) => {
  const token = localStorage.getItem("laundrylink_token");
  if (token && config.headers) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

// On a 401, the token is invalid/expired - clear it and bounce to login.
// Kept intentionally simple for the prototype rather than a refresh-token flow.
apiClient.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      localStorage.removeItem("laundrylink_token");
      localStorage.removeItem("laundrylink_user");
      if (window.location.pathname !== "/login") {
        window.location.href = "/login";
      }
    }
    return Promise.reject(error);
  }
);
