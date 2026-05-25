import axios, {
  AxiosError,
  type AxiosInstance,
  type AxiosRequestConfig,
  type InternalAxiosRequestConfig,
} from "axios";
import { API_BASE_URL, HTTP_STATUS } from "@/constants";
import { clearAuth, setTokens } from "@/store/slices/authSlice";
import { AUTH_SKIP_URLS } from "./auth/publicAPI";
import type { ApiError } from "@/types/auth";
import { store } from "@/store/store";
interface FailedRequest {
  resolve: (token: string) => void;
  reject: (error: unknown) => void;
}

let isRefreshing = false;
let failedQueue: FailedRequest[] = [];

const processQueue = (error: unknown, token: string | null = null) => {
  failedQueue.forEach(({ resolve, reject }) => {
    if (error) reject(error);
    else resolve(token as string);
  });
  failedQueue = [];
};

const axiosInstance: AxiosInstance = axios.create({
  baseURL: API_BASE_URL,
  timeout: 15000,
  withCredentials: true,
  headers: {
    "Content-Type": "application/json",
    Accept: "application/json",
  },
});

axiosInstance.interceptors.request.use(
  (config: InternalAxiosRequestConfig) => {
    const { accessToken } = store.getState().auth;
    if (accessToken && config.headers) {
      config.headers.Authorization = `Bearer ${accessToken}`;
    }
    return config;
  },
  (error) => Promise.reject(error),
);

const isSkipRefreshUrl = (url?: string): boolean => {
  if (!url) return false;
  return AUTH_SKIP_URLS.some((skipUrl) => url.includes(skipUrl));
};

const normalizeError = (error: AxiosError): ApiError => {
  const data = error.response?.data as ApiError | undefined;
  return {
    code: data?.code ?? String(error.response?.status ?? "UNKNOWN"),
    message: data?.message ?? "Đã có lỗi xảy ra, vui lòng thử lại sau",
    path: data?.path ?? "",
    timestamp: data?.timestamp ?? "",
  };
};

axiosInstance.interceptors.response.use(
  (response) => response,

  async (error: AxiosError) => {
    const originalRequest = error.config as AxiosRequestConfig & {
      _retry?: boolean;
    };
    if (!error.response) {
      return Promise.reject({
        code: "NETWORK_ERROR",
        message: "Không thể kết nối đến máy chủ, vui lòng kiểm tra mạng",
        path: "",
        timestamp: "",
      } as ApiError);
    }

    const status = error.response.status;
    if (status !== HTTP_STATUS.UNAUTHORIZED) {
      return Promise.reject(normalizeError(error));
    }

    if (isSkipRefreshUrl(originalRequest.url)) {
      return Promise.reject(normalizeError(error));
    }

    if (originalRequest._retry) {
      return Promise.reject(normalizeError(error));
    }

    originalRequest._retry = true;
    if (isRefreshing) {
      return new Promise<string>((resolve, reject) => {
        failedQueue.push({ resolve, reject });
      })
        .then((token) => {
          if (originalRequest.headers) {
            originalRequest.headers.Authorization = `Bearer ${token}`;
          }
          return axiosInstance(originalRequest);
        })
        .catch((err) => Promise.reject(err));
    }

    isRefreshing = true;

    try {
      const response = await axios.post(
        `${API_BASE_URL}/auth/refresh-token`,
        {},
        { withCredentials: true },
      );
      const newAccessToken = response.data?.data?.[0]?.accessToken;
      const user = response.data?.data?.[0]?.user;

      if (!newAccessToken) {
        throw new Error("No access token in refresh response");
      }

      store.dispatch(setTokens({ accessToken: newAccessToken, user }));

      if (originalRequest.headers) {
        originalRequest.headers.Authorization = `Bearer ${newAccessToken}`;
      }

      processQueue(null, newAccessToken);
      return axiosInstance(originalRequest);
    } catch (refreshError) {
      processQueue(refreshError, null);
      store.dispatch(clearAuth());
      window.dispatchEvent(new CustomEvent("auth:logout"));

      return Promise.reject(refreshError);
    } finally {
      isRefreshing = false;
    }
  },
);

export const axiosAuthInstance = axiosInstance;
export default axiosInstance;
