import axios, { AxiosError } from "axios";
import { API_BASE_URL, TOKEN_STORAGE_KEY, USER_STORAGE_KEY } from "../../constants";
import type { ApiErrorBody } from "../../types";

export const axiosInstance = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    "Content-Type": "application/json",
  },
});

// Attach the JWT (if present) to every outgoing request.
axiosInstance.interceptors.request.use((config) => {
  const token = localStorage.getItem(TOKEN_STORAGE_KEY);
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

// Normalize backend errors (utils/error_handlers.py: { success: false, error, details? })
// into a single Error with a human-readable message, and force a redirect to /login
// on 401 so an expired/invalid token can never leave the user stuck on a broken page.
axiosInstance.interceptors.response.use(
  (response) => response,
  (error: AxiosError<ApiErrorBody>) => {
    const status = error.response?.status;
    const backendMessage = error.response?.data?.error;

    if (status === 401) {
      localStorage.removeItem(TOKEN_STORAGE_KEY);
      localStorage.removeItem(USER_STORAGE_KEY);
      if (window.location.pathname !== "/auth/login") {
        window.location.href = "/auth/login";
      }
    }

    const message =
      backendMessage ??
      (error.code === "ERR_NETWORK"
        ? "تعذّر الاتصال بالخادم. تأكد من تشغيل الـ Backend."
        : "حدث خطأ غير متوقع. حاول مرة أخرى.");

    return Promise.reject(new Error(message));
  }
);
