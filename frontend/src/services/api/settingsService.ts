import { axiosInstance } from "./axiosInstance";
import type { UserSettings, UserSettingsUpdate } from "../../types";

export const SettingsService = {
  async get(): Promise<UserSettings> {
    const { data } = await axiosInstance.get<UserSettings>("/settings");
    return data;
  },

  async update(payload: UserSettingsUpdate): Promise<UserSettings> {
    const { data } = await axiosInstance.put<UserSettings>("/settings", payload);
    return data;
  },
};
