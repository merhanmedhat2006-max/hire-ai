import { axiosInstance } from "./axiosInstance";
import type { TokenResponse, User } from "../../types";

export interface LoginPayload {
  email: string;
  password: string;
}

export interface RegisterPayload {
  full_name: string;
  email: string;
  password: string;
}

export const AuthService = {
  async login(payload: LoginPayload): Promise<TokenResponse> {
    const { data } = await axiosInstance.post<TokenResponse>("/auth/login", payload);
    return data;
  },

  async register(payload: RegisterPayload): Promise<TokenResponse> {
    const { data } = await axiosInstance.post<TokenResponse>("/auth/register", payload);
    return data;
  },

  async me(): Promise<User> {
    const { data } = await axiosInstance.get<User>("/auth/me");
    return data;
  },
};
