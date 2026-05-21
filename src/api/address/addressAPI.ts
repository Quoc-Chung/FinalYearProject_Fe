import type { Address, ApiResponse } from "@/types/auth";
import addressData from "@/utils/address/address.json";
import axiosInstance from "@/api/axiosInstance";

export interface Province {
  province_code: string;
  name: string;
}

export interface Ward {
  ward_name: string;
  ward_code: string;
  province_code: string;
  province_name: string;
}

export interface AddAddressRequest {
  province: string;
  ward: string;
  addressDetail: string;
  addressLine?: string;
  isDefault?: boolean;
}

export const getProvincesApi = async (): Promise<Province[]> => {
  const provinces = (
    addressData as Array<{ province_code: string; name: string; ward?: Ward[] }>
  ).map(({ province_code, name }) => ({ province_code, name }));
  return provinces;
};

export const getWardsApi = async (provinceCode: string): Promise<Ward[]> => {
  const province = (
    addressData as Array<{ province_code: string; name: string; ward?: Ward[] }>
  ).find((p) => p.province_code === provinceCode);
  return province?.ward ?? [];
};

export const addAddressApi = async (
  payload: AddAddressRequest,
): Promise<{ status: { code: string; message: string; label: string }; data: Address[] }> => {
  const formData = new FormData();
  formData.append("province", payload.province);
  formData.append("ward", payload.ward);
  formData.append("addressDetail", payload.addressDetail);
  if (payload.addressLine) {
    formData.append("addressLine", payload.addressLine);
  }
  if (payload.isDefault !== undefined) {
    formData.append("isDefault", String(payload.isDefault));
  }

  const response = await axiosInstance.post<{ status: { code: string; message: string; label: string }; data: Address[] }>(
    "/address/add",
    formData,
    {
      headers: {
        "Content-Type": "multipart/form-data",
      },
    },
  );
  return response.data;
};

export const getUserAddressesApi = async (
  userId: number,
): Promise<{ status: { code: string; message: string; label: string }; data: Address[] }> => {
  const response = await axiosInstance.get<{ status: { code: string; message: string; label: string }; data: Address[] }>(
    `/address/user/${userId}`,
  );
  return response.data;
};
