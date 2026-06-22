import { ApiError, ApiRequestConfig, ApiResponse } from "../types/api";

// Base API URL from environment variables
const API_BASE_URL =
  import.meta.env.VITE_API_BASE_URL || "http://localhost:3000/api";
const API_TIMEOUT = parseInt(import.meta.env.VITE_API_TIMEOUT || "30000");

// API Client Class
class ApiClient {
  private baseURL: string;
  private timeout: number;

  constructor(baseURL: string = API_BASE_URL, timeout: number = API_TIMEOUT) {
    this.baseURL = baseURL;
    this.timeout = timeout;
  }

  private async request<T>(config: ApiRequestConfig): Promise<ApiResponse<T>> {
    const { method, url, data, params, headers = {} } = config;

    // Build URL with parameters
    // Ensure we correctly join paths so that base path segments (e.g., "/api") are not dropped.
    // Cases handled:
    // - Absolute URLs (http/https) -> use as-is
    // - Relative URLs with or without leading slash -> append to baseURL as a directory
    const isAbsolute = /^https?:\/\//i.test(url);
    const baseAsDir = this.baseURL.endsWith("/") ? this.baseURL : `${this.baseURL}/`;
    const relativePath = url.startsWith("/") ? url.slice(1) : url;
    const urlWithParams = new URL(isAbsolute ? url : `${baseAsDir}${relativePath}`);
    if (params) {
      Object.entries(params).forEach(([key, value]) => {
        if (value !== undefined && value !== null) {
          urlWithParams.searchParams.append(key, String(value));
        }
      });
    }
    const token = getCookie("token");
    if (token) {
      // Remove any quotes and extra whitespace
      const cleanedToken = token.replace(/^["']?(.*?)["']?$/, "$1").trim();
      headers.Authorization = `Bearer ${cleanedToken}`;
    }
    
    // Check if data is FormData - if so, don't set Content-Type (browser will set it with boundary)
    const isFormData = data instanceof FormData;
    
    // Default headers
    const defaultHeaders: Record<string, string> = {
      Accept: "application/json",
      locale: localStorage.getItem("locale") || "en",
      ...headers,
    };
    
    // Only set Content-Type for non-FormData requests
    if (!isFormData) {
      defaultHeaders["Content-Type"] = "application/json";
    }

    try {
      const controller = new AbortController();
      const timeoutId = setTimeout(() => controller.abort(), this.timeout);

      const response = await fetch(urlWithParams.toString(), {
        method,
        headers: defaultHeaders,
        body: data ? (isFormData ? data : JSON.stringify(data)) : undefined,
        signal: controller.signal,
        // include credentials so cookies (token) are sent for cross-origin requests
        credentials: "include",
      });

      clearTimeout(timeoutId);

      const responseData = await response.json();

      if (!response.ok) {
        throw new Error(responseData.message || `HTTP ${response.status}`);
      }

      return {
        success: true,
        data: responseData,
        statusCode: response.status,
      };
    } catch (error) {
      console.error("API Request Error:", error);

      return {
        success: false,
        error:
          error instanceof Error ? error.message : "An unknown error occurred",
        statusCode: 500,
      };
    }
  }

  async get<T>(
    url: string,
    params?: Record<string, any>,
  ): Promise<ApiResponse<T>> {
    return this.request<T>({ method: "GET", url, params });
  }

  async post<T>(
    url: string,
    data?: any,
    config?: { params?: Record<string, any>; headers?: Record<string, string> },
  ): Promise<ApiResponse<T>> {
    return this.request<T>({ 
      method: "POST", 
      url, 
      data, 
      params: config?.params,
      headers: config?.headers 
    });
  }

  async put<T>(
    url: string,
    data?: any,
    params?: Record<string, any>,
  ): Promise<ApiResponse<T>> {
    return this.request<T>({ method: "PUT", url, data, params });
  }

  async delete<T>(
    url: string,
    params?: Record<string, any>,
  ): Promise<ApiResponse<T>> {
    return this.request<T>({ method: "DELETE", url, params });
  }

  async patch<T>(
    url: string,
    data?: any,
    params?: Record<string, any>,
  ): Promise<ApiResponse<T>> {
    return this.request<T>({ method: "PATCH", url, data, params });
  }
}

// Create and export API client instance
export const apiClient = new ApiClient();

// Helper function to handle API errors
export const handleApiError = (response: ApiResponse): ApiError => {
  return {
    code: response.statusCode?.toString() || "UNKNOWN_ERROR",
    message: response.error || "An unknown error occurred",
    details: response.data,
  };
};
export const getCookie = (name: string): string | null => {
  const cookies = document.cookie.split(";");
  for (let c of cookies) {
    const [key, value] = c.trim().split("=");
    if (key === name) return value;
  }
  return null;
};
// Mock API responses for development
export const mockApiResponse = <T>(
  data: T,
  delay: number = 1000,
): Promise<ApiResponse<T>> => {
  return new Promise((resolve) => {
    setTimeout(() => {
      resolve({
        success: true,
        data,
        statusCode: 200,
      });
    }, delay);
  });
};

// Export default API client
export default apiClient;
