import { axiosInstance } from "./axiosInstance";
import type { Employee, EmployeeListResponse, EmployeeRunTaskResult, EmployeeStatus } from "../../types";

export interface ListEmployeesParams {
  skip?: number;
  limit?: number;
}

export const EmployeeService = {
  async create(description: string): Promise<Employee> {
    const { data } = await axiosInstance.post<Employee>("/employees/create", { description });
    return data;
  },

  async hire(employee_id: string): Promise<Employee> {
    const { data } = await axiosInstance.post<Employee>("/employees/hire", { employee_id });
    return data;
  },

  async list(params: ListEmployeesParams = {}): Promise<EmployeeListResponse> {
    const { data } = await axiosInstance.get<EmployeeListResponse>("/employees", {
      params: { skip: params.skip ?? 0, limit: params.limit ?? 50 },
    });
    return data;
  },

  async getById(id: string): Promise<Employee> {
    const { data } = await axiosInstance.get<Employee>(`/employees/${id}`);
    return data;
  },

  async updateStatus(id: string, status: EmployeeStatus): Promise<Employee> {
    const { data } = await axiosInstance.patch<Employee>(`/employees/${id}/status`, { status });
    return data;
  },

  async remove(id: string): Promise<void> {
    await axiosInstance.delete(`/employees/${id}`);
  },

  async runTask(id: string, task_type: string = "generic_task", params: Record<string, unknown> = {}): Promise<EmployeeRunTaskResult> {
    const { data } = await axiosInstance.post<EmployeeRunTaskResult>(`/employees/${id}/run`, {
      task_type,
      params,
    });
    return data;
  },
};
