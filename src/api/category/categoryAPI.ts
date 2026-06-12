import axiosInstance from "@/api/axiosInstance";

export interface Category {
  categoryId: number;
  parentId: number | null;
  parentName: string | null;
  name: string;
  iconUrl: string | null;
  isActive: boolean;
  childrens?: Category[];
}

export interface CategoryTree extends Category {
  childrens: Category[];
}

export interface CategoryStats {
  categoryId: number;
  categoryName: string;
  postCount: number;
  approvedCount: number;
  soldCount: number;
  pendingCount: number;
  percentage: number;
}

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

export interface CategoryFormData {
  name: string;
  parentId?: number | null;
  isActive: boolean;
  logo?: File | null;
}

const categoryAPI = {
  getAllTree: async (searchText?: string, page?: number, size?: number): Promise<ApiResponse<CategoryTree[]>> => {
    const params = new URLSearchParams();
    if (searchText) params.append("searchText", searchText);
    if (page !== undefined) params.append("page", String(page));
    if (size !== undefined) params.append("size", String(size));
    const queryString = params.toString();
    const response = await axiosInstance.get<ApiResponse<CategoryTree[]>>(
      `/category/getAllTreeData${queryString ? `?${queryString}` : ""}`
    );
    return response.data;
  },

  getRootCategories: async (): Promise<ApiResponse<Category[]>> => {
    const response = await axiosInstance.get<ApiResponse<Category[]>>(
      "/category/root/active"
    );
    return response.data;
  },

  add: async (data: CategoryFormData): Promise<ApiResponse<Category[]>> => {
    const formData = new FormData();
    formData.append("name", data.name);
    formData.append("isActive", String(data.isActive));
    if (data.parentId !== undefined && data.parentId !== null) {
      formData.append("parentId", String(data.parentId));
    }
    if (data.logo) {
      formData.append("logo", data.logo);
    }

    const response = await axiosInstance.post<ApiResponse<Category[]>>(
      "/category/add",
      formData,
      {
        headers: {
          "Content-Type": "multipart/form-data",
        },
      }
    );
    return response.data;
  },

  update: async (
    categoryId: number,
    data: CategoryFormData
  ): Promise<ApiResponse<Category[]>> => {
    const formData = new FormData();
    formData.append("name", data.name);
    formData.append("isActive", String(data.isActive));
    if (data.parentId !== undefined && data.parentId !== null) {
      formData.append("parentId", String(data.parentId));
    } else {
      formData.append("parentId", "");
    }
    if (data.logo) {
      formData.append("logo", data.logo);
    }

    const response = await axiosInstance.put<ApiResponse<Category[]>>(
      `/category/edit/${categoryId}`,
      formData,
      {
        headers: {
          "Content-Type": "multipart/form-data",
        },
      }
    );
    return response.data;
  },

  delete: async (categoryId: number): Promise<ApiResponse<string[]>> => {
    const response = await axiosInstance.delete<ApiResponse<string[]>>(
      `/category/delete/${categoryId}`
    );
    return response.data;
  },

  getCategoryPostStats: async (): Promise<ApiResponse<CategoryStats[]>> => {
    const response = await axiosInstance.get<ApiResponse<CategoryStats[]>>(
      "/category/post-stats"
    );
    return response.data;
  },
};

export default categoryAPI;
