export const API_BASE_URL = import.meta.env.VITE_API_BASE_URL ?? "http://localhost:8000/api"

export const API_SOCKET_URL = import.meta.env.VITE_API_SOCKET_URL ?? "http://localhost:8000"

export const TOKEN_KEY = "techmarket_access_token"

export const TOKEN_REFRESH_THRESHOLD_MS = 60 * 1000

export const HTTP_STATUS = {
  UNAUTHORIZED: 401,
  FORBIDDEN: 403,
  CONFLICT: 409,
} as const
