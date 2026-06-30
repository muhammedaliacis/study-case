export type Priority = "low" | "normal" | "high" | "urgent";
export type TaskStatus = "pending" | "approved" | "rejected";
export type Category = "technical-support" | "leave-request" | "purchase" | "other";
export type SortOrder = "asc" | "desc";

export interface Task {
  id: string;
  title: string;
  description: string;
  priority: Priority;
  category: Category;
  status: TaskStatus;
  createdBy: string;
  createdByName: string;
  createdAt: string;
  updatedAt: string;
  reviewedBy?: string;
  reviewedAt?: string;
  rejectionReason?: string;
}

export interface TaskFilters {
  status: TaskStatus | "all";
  priority: Priority | "all";
  category: Category | "all";
  search: string;
  sortOrder: SortOrder;
}

export interface PaginatedResponse<T> {
  data: T[];
  total: number;
  page: number;
  limit: number;
  totalPages: number;
}

export interface GetTasksParams {
  status?: TaskStatus | "all";
  priority?: Priority | "all";
  category?: Category | "all";
  search?: string;
  sortOrder?: SortOrder;
  page?: number;
  limit?: number;
}

export interface ApproveTaskParams {
  taskId: string;
}

export interface RejectTaskParams {
  taskId: string;
  rejectionReason: string;
}

export const CATEGORIES: Category[] = [
  "technical-support",
  "leave-request",
  "purchase",
  "other",
];

export const PRIORITIES: Priority[] = ["low", "normal", "high", "urgent"];

export const STATUSES: TaskStatus[] = ["pending", "approved", "rejected"];