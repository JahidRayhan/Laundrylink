import { apiClient } from "./client";
import { ApiResponse, User } from "../types";

export interface AuthPayload {
  token: string;
  user: User;
}

export const authApi = {
  login: (email: string, password: string) =>
    apiClient.post<ApiResponse<AuthPayload>>("/auth/login", { email, password }),

  registerShopOwner: (payload: {
    fullName: string;
    email: string;
    phone: string;
    password: string;
  }) =>
    apiClient.post<ApiResponse<AuthPayload>>("/auth/register", {
      ...payload,
      role: "shop_owner",
    }),

  me: () => apiClient.get<ApiResponse<User>>("/auth/me"),
};
