import axios, { AxiosInstance } from "axios";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { Platform } from "react-native";
import Constants from "expo-constants";

function normalizeBaseUrl(value: string): string {
  return value.replace(/\/+$/, "");
}

function getAltBaseUrls(primary: string): string[] {
  const hostUri = Constants.expoConfig?.hostUri || "";
  const host = hostUri.split(":")[0];
  const looksLikeIp = /^\d+\.\d+\.\d+\.\d+$/.test(host);

  const candidates = [
    primary,
    "http://10.0.2.2:8000/api",
    looksLikeIp ? `http://${host}:8000/api` : "",
    "http://127.0.0.1:8000/api",
  ]
    .filter(Boolean)
    .map((item) => normalizeBaseUrl(item));

  return [...new Set(candidates)];
}

function resolveApiBaseUrl(): string {
  const env =
    (globalThis as { process?: { env?: Record<string, string | undefined> } }).process?.env || {};
  const envUrl = env.EXPO_PUBLIC_API_BASE_URL?.trim();
  if (envUrl) {
    console.log("[ApiClient] Using env var API_BASE_URL:", envUrl);
    return normalizeBaseUrl(envUrl);
  }

  if (Platform.OS === "android") {
    const url = "https://blood-link-zeta.vercel.app/api";
    console.log("[ApiClient] Using Vercel backend URL:", url);
    return url;
  }

  const hostUri = Constants.expoConfig?.hostUri || "";
  const host = hostUri.split(":")[0];
  const looksLikeIp = /^\d+\.\d+\.\d+\.\d+$/.test(host);
  if (looksLikeIp) {
    const url = `http://${host}:8000/api`;
    console.log("[ApiClient] Using LAN IP from hostUri:", url);
    return url;
  }

  const url = "http://127.0.0.1:8000/api";
  console.log("[ApiClient] Using localhost fallback:", url);
  return url;
}

const API_BASE_URL = resolveApiBaseUrl();
console.log("[ApiClient] Resolved API_BASE_URL:", API_BASE_URL);

let refreshInFlight: Promise<string> | null = null;
let refreshLock: Promise<void> | null = null;

// Recursive error field normalization (matches web app pattern)
function normalizeErrorField(value: unknown): string[] {
  if (typeof value === "string") {
    return [value];
  }
  if (Array.isArray(value)) {
    return value.map((item) => String(item));
  }
  if (value && typeof value === "object") {
    return Object.entries(value as Record<string, unknown>).flatMap(([key, nested]) =>
      normalizeErrorField(nested).map((msg) => `${key}: ${msg}`)
    );
  }
  return [];
}

// Enhanced error message building (matches web app pattern)
export async function buildApiErrorMessage(error: unknown): Promise<string> {
  if (axios.isAxiosError(error)) {
    const data = error.response?.data as Record<string, unknown> | undefined;
    
    if (data) {
      // Try to extract detail field first
      const detail = typeof data.detail === "string" ? data.detail : null;
      
      // Then build messages from other fields
      const messages = Object.entries(data)
        .filter(([key]) => key !== "detail")
        .flatMap(([key, value]) => normalizeErrorField(value).map((msg) => `${key}: ${msg}`));

      const parts = [detail, ...messages].filter(Boolean) as string[];
      if (parts.length) {
        return parts.join(" | ");
      }
    }

    return error.message || "Request failed";
  }
  return "An unexpected error occurred";
}

class ApiClient {
  private client: AxiosInstance;

  constructor() {
    this.client = axios.create({
      baseURL: API_BASE_URL,
      timeout: 30000,
      headers: {
        "Content-Type": "application/json",
      },
    });

    this.client.interceptors.request.use(async (config) => {
      const token = await AsyncStorage.getItem("access_token");
      if (token) {
        config.headers.Authorization = `Bearer ${token}`;
      }
      console.log("[ApiClient] Request:", config.method?.toUpperCase(), config.url);
      return config;
    });

    this.client.interceptors.response.use(
      (response) => {
        console.log("[ApiClient] Response:", response.status, response.config.url);
        return response;
      },
      async (error) => {
        console.error("[ApiClient] Error Response:", {
          status: error.response?.status,
          url: error.config?.url,
          data: error.response?.data,
          message: error.message,
        });

        const originalRequest = error.config;

        // Retry with alternate base URLs on network failure
        if (!error.response && originalRequest && !originalRequest._networkRetry) {
          originalRequest._networkRetry = true;
          const altBases = getAltBaseUrls(API_BASE_URL);

          for (const base of altBases) {
            if (normalizeBaseUrl(base) === normalizeBaseUrl(originalRequest.baseURL || API_BASE_URL)) {
              continue;
            }
            try {
              console.log("[ApiClient] Network retry using base URL:", base);
              return await this.client.request({
                ...originalRequest,
                baseURL: base,
              });
            } catch {
              // Try next candidate base URL
            }
          }
        }

        // Handle 401 with token refresh (with proper deduplication)
        if (error.response?.status === 401 && !originalRequest._retry) {
          originalRequest._retry = true;

          try {
            const refreshToken = await AsyncStorage.getItem("refresh_token");
            if (!refreshToken) {
              throw new Error("Session expired. Please sign in again.");
            }

            // Deduplicate refresh token requests
            if (!refreshInFlight) {
              refreshInFlight = this.refreshAccessToken(refreshToken);
            }

            const newAccessToken = await refreshInFlight;
            await AsyncStorage.setItem("access_token", newAccessToken);
            originalRequest.headers.Authorization = `Bearer ${newAccessToken}`;
            
            return this.client(originalRequest);
          } catch (refreshError) {
            await AsyncStorage.removeItem("access_token");
            await AsyncStorage.removeItem("refresh_token");
            throw refreshError;
          } finally {
            refreshInFlight = null;
          }
        }

        throw error;
      }
    );
  }

  private async refreshAccessToken(refreshToken: string): Promise<string> {
    try {
      const response = await this.client.post<{ access: string; refresh?: string }>(
        "/auth/token/refresh/",
        { refresh: refreshToken }
      );
      
      // Update refresh token if provided
      if (response.data.refresh) {
        await AsyncStorage.setItem("refresh_token", response.data.refresh);
      }
      
      return response.data.access;
    } catch (error) {
      // Clear session on refresh failure
      await AsyncStorage.removeItem("access_token");
      await AsyncStorage.removeItem("refresh_token");
      throw error;
    }
  }

  public getInstance(): AxiosInstance {
    return this.client;
  }
}

export const apiClient = new ApiClient().getInstance();
