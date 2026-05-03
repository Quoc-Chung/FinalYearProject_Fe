import axiosInstance from "@/api/axiosInstance";
import type { ApiResponse, User } from "@/types/auth";

export interface UpdateUserRequest {
  fullName?: string;
  phone?: string;
  bio?: string;
  addressId?: number;
  avatar?: File;
}

export const updateUserApi = async (
  payload: UpdateUserRequest
): Promise<ApiResponse<User>> => {
  const formData = new FormData();

  if (payload.fullName !== undefined) {
    formData.append("fullName", payload.fullName);
  }
  if (payload.phone !== undefined) {
    formData.append("phone", payload.phone);
  }
  if (payload.bio !== undefined) {
    formData.append("bio", payload.bio);
  }
  if (payload.addressId !== undefined) {
    formData.append("addressId", String(payload.addressId));
  }
  if (payload.avatar) {
    formData.append("avatar", payload.avatar);
  }

  const response = await axiosInstance.put<ApiResponse<User>>(
    "/user/me",
    formData,
    {
      headers: {
        "Content-Type": "multipart/form-data",
      },
    }
  );

  return response.data;
};
