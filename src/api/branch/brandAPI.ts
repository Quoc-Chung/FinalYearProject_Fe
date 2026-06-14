import axiosInstance from "@/api/axiosInstance";

export interface Brand {
  brandId: number;
  categoryId: number;
  categoryName: string;
  name: string;
  logoUrl: string | null;
  isActive: boolean;
}


// mã thương hiệu , teen thương hiệu (cột này hiển thị avatar trofn và tên thương hiêu bên cạnh ), tên danh mục, trạng thái (dufng banner trong shadcn hien)er thij , thao tasc thi gom them , sua , xoa, xem (Dufng chung 1 dialog) 

export interface ApiResponse<T> {
  status: {
    code: string;
    message: string;
    label: string;
  };
  data: T;
  page: unknown | null;
  extraData: Record<string, unknown>;
}

export interface PageInfo {
  total_pages: number;
  has_next: boolean;
  has_previous: boolean;
  current_page: number;
  total_elements: number;
}

export interface BrandApiResponse extends ApiResponse<Brand[]> {
  page: PageInfo | null;
}

export interface BrandFormData {
  categoryId: number;
  name: string;
  isActive: boolean;
  logo?: File | null;
}

const brandAPI = {
  getAll: async (page?: number, size?: number, searchText?: string): Promise<BrandApiResponse> => {
  const params = new URLSearchParams();
  if (page !== undefined) params.append("page", String(page));
  if (size !== undefined) params.append("size", String(size));
  if (searchText) params.append("searchText", searchText);  
  const queryString = params.toString();
  const url = queryString ? `/brand/getAllData?${queryString}` : "/brand/getAllData";
  const response = await axiosInstance.get<BrandApiResponse>(url);
  return response.data;
},
  getAllData: async (): Promise<Brand[]> => {
    const response = await axiosInstance.get<{ status: any; data: Brand[] }>("/brand/get-all-brand");
    return response.data.data || [];
  },

  add: async (data: BrandFormData): Promise<ApiResponse<Brand[]>> => {
    const formData = new FormData();
    formData.append("categoryId", String(data.categoryId));
    formData.append("name", data.name);
    formData.append("isActive", String(data.isActive));
    if (data.logo) {
      formData.append("logo", data.logo);
    }

    const response = await axiosInstance.post<ApiResponse<Brand[]>>("/brand/add", formData, {
      headers: {
        "Content-Type": "multipart/form-data",
      },
    });
    return response.data;
  },

  update: async (brandId: number, data: BrandFormData): Promise<ApiResponse<Brand[]>> => {
    const formData = new FormData();
    formData.append("categoryId", String(data.categoryId));
    formData.append("name", data.name);
    formData.append("isActive", String(data.isActive));
    if (data.logo) {
      formData.append("logo", data.logo);
    }

    const response = await axiosInstance.put<ApiResponse<Brand[]>>(`/brand/edit/${brandId}`, formData, {
      headers: {
        "Content-Type": "multipart/form-data",
      },
    });
    return response.data;
  },

  delete: async (brandId: number): Promise<ApiResponse<string[]>> => {
    const response = await axiosInstance.delete<ApiResponse<string[]>>(`/brand/delete/${brandId}`);
    return response.data;
  },
};

export default brandAPI;
