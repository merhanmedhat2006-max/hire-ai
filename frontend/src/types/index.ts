// Types mirror the backend Pydantic schemas exactly (schemas/*.py in the FastAPI project).
// Keep these in sync with the backend contract — they are the single source of truth
// for what the API actually sends and accepts.

export type EmployeeStatus = "pending" | "hired" | "paused" | "archived";

export interface User {
  id: string;
  full_name: string;
  email: string;
  is_active: boolean;
  created_at: string;
}

export interface TokenResponse {
  access_token: string;
  token_type: string;
  expires_in_minutes: number;
  user: User;
}

export interface Employee {
  id: string;
  name: string;
  department: string;
  role: string;
  goal: string;
  responsibilities: string[];
  daily_tasks: string[];
  weekly_tasks: string[];
  required_tools: string[];
  permissions: string[];
  status: EmployeeStatus;
  raw_description?: string | null;
  created_at: string;
  updated_at: string;
  hired_at?: string | null;
}

export interface EmployeeListResponse {
  total: number;
  items: Employee[];
}

export type ActivityAction =
  | "employee_created"
  | "employee_hired"
  | "employee_deleted"
  | "employee_status_changed"
  | "task_executed"
  | "task_failed"
  | "post_generated"
  | "post_published"
  | "comment_replied"
  | "email_sent"
  | "report_generated"
  | "integration_connected"
  | "integration_disconnected";

export interface ActivityLog {
  id: string;
  user_id?: string | null;
  action: ActivityAction;
  entity_type: string;
  entity_id?: string | null;
  description: string;
  extra_data: Record<string, unknown>;
  created_at: string;
}

export interface ActivityLogListResponse {
  total: number;
  skip: number;
  limit: number;
  items: ActivityLog[];
}

export interface DashboardStats {
  total_employees: number;
  employees_by_status: Record<string, number>;
  total_tasks: number;
  recently_created_employees: Employee[];
  recently_hired_employees: Employee[];
}

export interface UserSettings {
  id: string;
  user_id: string;
  language: string;
  theme: string;
  notifications_enabled: boolean;
  extra_preferences: Record<string, unknown>;
  created_at: string;
  updated_at: string;
}

export interface UserSettingsUpdate {
  language?: string;
  theme?: string;
  notifications_enabled?: boolean;
  extra_preferences?: Record<string, unknown>;
}

export type IntegrationProvider = "facebook" | "instagram" | "gmail" | "google_calendar" | "google_drive";

export interface IntegrationStatusItem {
  provider: IntegrationProvider;
  is_connected: boolean;
  account_name?: string | null;
  account_id?: string | null;
  connected_at?: string | null;
}

export interface IntegrationStatusResponse {
  items: IntegrationStatusItem[];
}

export interface IntegrationConnectResponse {
  authorization_url: string;
}

export interface EmployeeRunTaskResult {
  success: boolean;
  task_type: string;
  status: "success" | "blocked" | "failed" | "unknown";
  description: string;
  extra_data: Record<string, unknown>;
}

// Uniform shape of an API error, as produced by utils/error_handlers.py
export interface ApiErrorBody {
  success: false;
  error: string;
  details?: unknown;
}
