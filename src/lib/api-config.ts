export const API_BASE_URL = (process.env.NEXT_PUBLIC_API_BASE_URL || (typeof window !== "undefined" ? `http://${window.location.hostname}:5201` : "http://localhost:5201")).replace(/\/api(\/v1)?\/?$/, "");

export const REFRESH_COOKIE_NAME = "engine_refresh_token";
