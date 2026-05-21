import axiosInstance from "@/api/axiosInstance";
import type {
  ApiResponse,
  AuthTokens,
  ChangePasswordRequest,
  ForgotPasswordRequest,
  LoginRequest,
  RegisterRequest,
  ResetPasswordRequest,
  User,
} from "@/types/auth";


export const registerApi = async (
  payload: RegisterRequest,
): Promise<Pick<User, "userId" | "email" | "fullName">> => {
  const { data } = await axiosInstance.post<
    ApiResponse<Pick<User, "userId" | "email" | "fullName">>
  >("/auth/register", payload);
  return data.data[0];
};


export const loginApi = async (payload: LoginRequest): Promise<AuthTokens> => {
  const { data } = await axiosInstance.post<ApiResponse<AuthTokens>>(
    "/auth/login",
    payload,
  );
  return data.data[0];
};


export const refreshTokenApi = async (): Promise<AuthTokens> => {
  const { data } = await axiosInstance.post<ApiResponse<AuthTokens>>(
    "/auth/refresh-token",
  );
  return data.data[0];
};


export const logoutApi = async (): Promise<void> => {
  await axiosInstance.post("/auth/logout");
};


export const forgotPasswordApi = async (
  payload: ForgotPasswordRequest,
): Promise<string> => {
  const { data } = await axiosInstance.post<ApiResponse<string>>(
    "/auth/forgot-password",
    payload,
  ); 
  return data.data[0];
};


export const resetPasswordApi = async (
  payload: ResetPasswordRequest,
): Promise<string> => {
  const { data } = await axiosInstance.post<ApiResponse<string>>(
    "/auth/reset-password",
    payload,
  );
  return data.data[0];
};

export const changePasswordApi = async (
  payload: ChangePasswordRequest,
): Promise<string> => {
  const { data } = await axiosInstance.post<ApiResponse<string>>(
    "/auth/change-password",
    payload,
  );
  return data.data[0];
};


export type SocialProvider = "google" | "facebook";


export const getSocialLoginUrl = async (
  provider: SocialProvider,
): Promise<string> => {
  const { data } = await axiosInstance.get<ApiResponse<string>>(
    `/auth/social-login`,
    { params: { login_type: provider } },
  );

  const url = data?.data?.[0]; 
  if (!url) throw new Error("Không lấy được URL đăng nhập");
  return url;
};
