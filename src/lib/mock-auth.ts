export const DEMO_EMAIL = "tuquocchung@gmail.com"
export const DEMO_PASSWORD = "123456"
const AUTH_STORAGE_KEY = "techmarket-auth-user"

export type MockAuthUser = {
  email: string
  name: string
}

export function signInWithEmailPassword(email: string, password: string) {
  const isValid =
    email.trim().toLowerCase() === DEMO_EMAIL && password === DEMO_PASSWORD

  if (!isValid) {
    return null
  }

  const user: MockAuthUser = {
    email: DEMO_EMAIL,
    name: "Từ Quốc Chung",
  }

  localStorage.setItem(AUTH_STORAGE_KEY, JSON.stringify(user))
  return user
}

export function signOutMockUser() {
  localStorage.removeItem(AUTH_STORAGE_KEY)
}

export function getMockAuthUser(): MockAuthUser | null {
  const stored = localStorage.getItem(AUTH_STORAGE_KEY)

  if (!stored) {
    return null
  }

  try {
    return JSON.parse(stored) as MockAuthUser
  } catch {
    localStorage.removeItem(AUTH_STORAGE_KEY)
    return null
  }
}

export function isMockAuthenticated() {
  return Boolean(getMockAuthUser())
}
