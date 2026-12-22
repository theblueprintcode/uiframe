export const API_BASE_URL = (
  process.env.NEXT_PUBLIC_API_BASE_URL ||
  (typeof window !== "undefined" && window.location.hostname !== "localhost"
    ? `http://${window.location.hostname}:5201`
    : "http://127.0.0.1:5201")
).replace(/\/api(\/v1)?\/?$/, "");

export const REFRESH_COOKIE_NAME = "engine_refresh_token";
