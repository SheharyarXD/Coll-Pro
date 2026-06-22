import { useState, useEffect, useCallback } from "react";
import { apiClient, handleApiError } from "@/lib/api";
import { ApiResponse, ApiError } from "@/types/api";

export interface UseApiOptions {
  immediate?: boolean;
  onSuccess?: (data: any) => void;
  onError?: (error: ApiError) => void;
}

export interface UseApiState<T> {
  data: T | null;
  loading: boolean;
  error: ApiError | null;
  refetch: () => Promise<void>;
}

export function useApi<T>(
  url: string,
  options: UseApiOptions = {},
): UseApiState<T> {
  const { immediate = true, onSuccess, onError } = options;

  const [data, setData] = useState<T | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<ApiError | null>(null);

  const fetchData = useCallback(async () => {
    setLoading(true);
    setError(null);

    try {
      const response: ApiResponse<T> = await apiClient.get(url);

      if (response.success && response.data) {
        setData(response.data);
        onSuccess?.(response.data);
      } else {
        const apiError = handleApiError(response);
        setError(apiError);
        onError?.(apiError);
      }
    } catch (err) {
      const apiError: ApiError = {
        code: "NETWORK_ERROR",
        message: err instanceof Error ? err.message : "Network error occurred",
      };
      setError(apiError);
      onError?.(apiError);
    } finally {
      setLoading(false);
    }
  }, [url, onSuccess, onError]);

  useEffect(() => {
    if (immediate) {
      fetchData();
    }
  }, [fetchData, immediate]);

  return {
    data,
    loading,
    error,
    refetch: fetchData,
  };
}

// Hook for mutations (POST, PUT, DELETE)
export interface UseMutationOptions<T> {
  onSuccess?: (data: T) => void;
  onError?: (error: ApiError) => void;
}

export interface UseMutationState<T> {
  mutate: (data?: any) => Promise<void>;
  loading: boolean;
  error: ApiError | null;
  data: T | null;
}

export function useMutation<T>(
  url: string,
  method: "POST" | "PUT" | "DELETE" | "PATCH" = "POST",
  options: UseMutationOptions<T> = {},
): UseMutationState<T> {
  const { onSuccess, onError } = options;

  const [data, setData] = useState<T | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<ApiError | null>(null);

  const mutate = useCallback(
    async (requestData?: any) => {
      setLoading(true);
      setError(null);

      try {
        let response: ApiResponse<T>;

        switch (method) {
          case "POST":
            response = await apiClient.post(url, requestData);
            break;
          case "PUT":
            response = await apiClient.put(url, requestData);
            break;
          case "DELETE":
            response = await apiClient.delete(url);
            break;
          case "PATCH":
            response = await apiClient.patch(url, requestData);
            break;
          default:
            throw new Error(`Unsupported method: ${method}`);
        }

        if (response.success && response.data) {
          setData(response.data);
          onSuccess?.(response.data);
        } else {
          const apiError = handleApiError(response);
          setError(apiError);
          onError?.(apiError);
        }
      } catch (err) {
        const apiError: ApiError = {
          code: "NETWORK_ERROR",
          message:
            err instanceof Error ? err.message : "Network error occurred",
        };
        setError(apiError);
        onError?.(apiError);
      } finally {
        setLoading(false);
      }
    },
    [url, method, onSuccess, onError],
  );

  return {
    mutate,
    loading,
    error,
    data,
  };
}
