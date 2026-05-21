import type { User } from "@/types/auth"

export const ADMIN_ROLES = ["ADMIN", "ADMINISTRATOR"] as const

export function isAdminUser(user: User | null): boolean {
  if (!user) return false
  return user.roleNames.some((role) => ADMIN_ROLES.includes(role as any))
}

export function isRegularUser(user: User | null): boolean {
  if (!user) return false
  return user.roleNames.includes("USER")
}

