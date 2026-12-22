import axios from "axios";

import { useAuthStore } from "@/stores/auth-store";

const API_BASE_URL = (
  process.env.NEXT_PUBLIC_API_URL ||
  (typeof window !== "undefined" && window.location.hostname !== "localhost"
    ? `http://${window.location.hostname}:5201`
    : "http://127.0.0.1:5201")
).replace(/\/api(\/v1)?\/?$/, "");

// Create an Axios instance
export const api = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    "Content-Type": "application/json",
  },
});

// Add a request interceptor to attach the access token
api.interceptors.request.use(
  (config) => {
    // We access the token from the Zustand store directly
    const token = useAuthStore.getState().accessToken;

    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }

    return config;
  },
  (error) => {
    return Promise.reject(error);
  },
);

// Add a response interceptor to handle global errors (like 401 Unauthorized)
api.interceptors.response.use(
  (response) => {
    return response;
  },
  (error) => {
    // If the server returns a 401 Unauthorized, we should clear the auth state
    if (error.response && error.response.status === 401) {
      // Don't auto-logout on the login route itself
      if (!error.config.url.includes("/auth/login")) {
        useAuthStore.getState().logout();

        // In a real app, you might want to redirect to /auth/login here,
        // but Next.js App Router client components handle redirects via useRouter.
        // It's safer to let the ProtectedRoute wrapper handle the redirect once state changes.
      }
    }

    return Promise.reject(error);
  },
);
