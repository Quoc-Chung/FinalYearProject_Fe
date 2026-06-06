import axiosInstance from "@/api/axiosInstance";
import { useAppSelector } from "@/store/index";

export interface SearchHistoryRequest {
  keyword: string;
  resultCount?: number;
}

export interface ApiResponse<T> {
  status: {
    code: string;
    message: string;
    label: string;
  };
  data: T;
}

const searchHistoryAPI = {
  saveSearch: async (data: SearchHistoryRequest): Promise<ApiResponse<unknown>> => {
    const response = await axiosInstance.post<ApiResponse<unknown>>(
      "/search-history",
      data
    );
    return response.data;
  },

  getRecentSearches: async (limit: number = 10): Promise<string[]> => {
    const response = await axiosInstance.get<ApiResponse<string[]>>(
      `/search-history/recent?limit=${limit}`
    );
    if (response.data.status.code === "200" && Array.isArray(response.data.data)) {
      return response.data.data;
    }
    return [];
  },

  clearSearchHistory: async (): Promise<boolean> => {
    try {
      const response = await axiosInstance.delete<ApiResponse<null>>(
        "/search-history"
      );
      return response.data.status.code === "200";
    } catch {
      return false;
    }
  },
};

export default searchHistoryAPI;
