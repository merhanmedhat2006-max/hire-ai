import { axiosInstance } from "./axiosInstance";
import type {
  IntegrationConnectResponse,
  IntegrationProvider,
  IntegrationStatusResponse,
} from "../../types";

export const IntegrationService = {
  async getStatus(): Promise<IntegrationStatusResponse> {
    const { data } = await axiosInstance.get<IntegrationStatusResponse>("/integrations/status");
    return data;
  },

  async getConnectUrl(provider: IntegrationProvider): Promise<IntegrationConnectResponse> {
    const { data } = await axiosInstance.get<IntegrationConnectResponse>(
      `/integrations/${provider}/connect`
    );
    return data;
  },

  async disconnect(provider: IntegrationProvider): Promise<void> {
    await axiosInstance.delete(`/integrations/${provider}`);
  },
};
