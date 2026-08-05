import { axiosInstance } from "./axiosInstance";
import type { DashboardStats } from "../../types";

export const StatsService = {
  async getDashboard(): Promise<DashboardStats> {
    const { data } = await axiosInstance.get<DashboardStats>("/stats/dashboard");
    return data;
  },
};
