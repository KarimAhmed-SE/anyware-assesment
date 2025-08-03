import api from "./api";
import type { User } from "../types";

export interface LoginCredentials {
  login: string;
  password: string;
}

export interface RegisterData {
  username: string;
  email: string;
  password: string;
  firstName: string;
  lastName: string;
  role?: string;
}

export interface AuthResponse {
  success: boolean;
  token: string;
  user: User;
}

const authAPI = {
  login: (credentials: LoginCredentials) =>
    api.post<AuthResponse>("/auth/login", credentials),

  register: (userData: RegisterData) =>
    api.post<AuthResponse>("/auth/register", userData),

  demoLogin: (role: "user" | "admin" = "user") =>
    api.post<AuthResponse>("/auth/demo-login", { role }),

  validateToken: () => api.get("/auth/validate"),
};

export default authAPI;
