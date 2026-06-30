export interface DashboardStats {
  pendingTotal: number;
  approvedTotal: number;
  rejectedTotal: number;
  totalTasks: number;
  priorityDistribution: {
    low: number;
    normal: number;
    high: number;
    urgent: number;
  };
}

export interface ActivityItem {
  taskId: string;
  taskTitle: string;
  status: 'approved' | 'rejected';
  reviewedBy: string;
  reviewedAt: string;
}
