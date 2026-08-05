import { axiosInstance } from "./axiosInstance";
import type { ActivityLogListResponse } from "../../types";

export interface ListActivityParams {
  skip?: number;
  limit?: number;
}

export const ActivityService = {
  async list(params: ListActivityParams = {}): Promise<ActivityLogListResponse> {
    const { data } = await axiosInstance.get<ActivityLogListResponse>("/activity", {
      params: { skip: params.skip ?? 0, limit: params.limit ?? 50 },
    });
    return data;
  },
};
