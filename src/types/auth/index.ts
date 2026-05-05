export interface ApiStatus {
    code: string
    message: string
    label: string
  }
  
  export interface ApiResponse<T = unknown> {
    data: T[]
    extraData: Record<string, unknown>
    page: unknown | null
    status: ApiStatus
  }
  
  export interface ApiError {
    code: string
    message: string
    path: string
    timestamp: string
  }
  

  export interface User {
    userId: number
    email: string
    fullName: string
    phone: string | null
    bio: string | null
    avatarUrl: string | null
    status: "ACTIVE" | "INACTIVE" | "BANNED"
    trustScore: number
    isFirstLogin: boolean
    addressLine: string | null
    defaultAddressId: number | null
    createdAt: string
    updatedAt: string
    deletedAt: string | null,
    roleNames: ("USER" | "ADMIN" | "ADMINISTRATOR")[] 
  }
  
  export interface AuthTokens {
    accessToken: string
    tokenType: string
    expiresIn: number
    user: User
  }
  
  export interface LoginRequest {
    email: string
    password: string
  }
  
  export interface RegisterRequest {
    email: string
    fullName: string
    password: string
    confirmPassword: string
  }
  
  export interface ForgotPasswordRequest {
    email: string
  }
  
  export interface ResetPasswordRequest {
    token: string
    newPassword: string
    confirmPassword: string
  }
  
  export interface ChangePasswordRequest {
    currentPassword: string
    newPassword: string
    confirmPassword: string
  }


  export interface AddAddressRequest {
    province: string;
    ward: string;
    addressDetail: string;
    addressLine?: string;
    isDefault?: boolean;
  }

  export interface Address {
    addressId: number
    userId: number
    province: string
    ward: string
    addressDetail: string
    addressLine: string
    isDefault: boolean
    createdAt: string
  }
  
  export interface AuthState {
    user: User | null
    accessToken: string | null
    isAuthenticated: boolean
    isLoading: boolean
    error: string | null
  }
  