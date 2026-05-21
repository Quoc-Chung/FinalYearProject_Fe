export interface UserPreferences {
    // sở thích 
    interests: string[] 
    // vị trí 
    location: string | null

    // thông báo
    notifications: Record<string, boolean>
  }
  const KEY = (userId: number) => `techsell_prefs_${userId}`

  export function savePreferences(userId: number, prefs: UserPreferences): void {
    localStorage.setItem(KEY(userId), JSON.stringify(prefs))
  }
  
  export function loadPreferences(userId: number): UserPreferences | null {
    const raw = localStorage.getItem(KEY(userId))
    if (!raw) return null
    try {
      return JSON.parse(raw) as UserPreferences
    } catch {
      return null
    }
  }


  