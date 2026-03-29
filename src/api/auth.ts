import { apiClient, buildApiErrorMessage } from "./client";
import AsyncStorage from "@react-native-async-storage/async-storage";

export interface UserMe {
  id: number;
  email: string;
  username: string;
  first_name: string;
  last_name: string;
  phone_number: string;
  role: "DONOR" | "HOSPITAL" | "ADMIN";
  is_phone_verified: boolean;
  is_email_verified: boolean;
}

export interface TokenResponse {
  access: string;
  refresh: string;
}

export interface LoginPayload {
  email: string;
  password: string;
}

export interface RegisterPayload {
  email: string;
  password: string;
  first_name: string;
  last_name: string;
  phone_number: string;
  role: "DONOR" | "HOSPITAL";
}

export const authApi = {
  async login(email: string, password: string): Promise<TokenResponse> {
    try {
      const normalizedEmail = email.trim().toLowerCase();
      const response = await apiClient.post<TokenResponse>("/auth/token/", {
        email: normalizedEmail,
        password,
      });
      const tokens = response.data;

      await AsyncStorage.setItem("access_token", tokens.access);
      await AsyncStorage.setItem("refresh_token", tokens.refresh);

      return tokens;
    } catch (error) {
      const msg = await buildApiErrorMessage(error);
      throw new Error(msg);
    }
  },

  async register(payload: RegisterPayload): Promise<Partial<UserMe>> {
    try {
      const normalizedPayload = {
        ...payload,
        email: payload.email.trim().toLowerCase(),
      };
      const response = await apiClient.post<Partial<UserMe>>("/auth/register/", normalizedPayload);
      return response.data;
    } catch (error) {
      const msg = await buildApiErrorMessage(error);
      throw new Error(msg);
    }
  },

  async getMe(): Promise<UserMe> {
    try {
      const response = await apiClient.get<UserMe>("/auth/me/");
      return response.data;
    } catch (error) {
      const msg = await buildApiErrorMessage(error);
      throw new Error(msg);
    }
  },

  async updateMe(payload: Partial<UserMe>): Promise<UserMe> {
    try {
      const response = await apiClient.patch<UserMe>("/auth/me/", payload);
      return response.data;
    } catch (error) {
      const msg = await buildApiErrorMessage(error);
      throw new Error(msg);
    }
  },

  async logout(): Promise<void> {
    try {
      await AsyncStorage.removeItem("access_token");
      await AsyncStorage.removeItem("refresh_token");
      await AsyncStorage.removeItem("user_data");
    } catch (error) {
      console.error("[Auth] Logout error:", error);
      // Don't throw on logout, just ensure tokens are removed
    }
  },
};
