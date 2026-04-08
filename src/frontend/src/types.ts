export type UserStatus = { active: null } | { inactive: null };

export interface User {
  id: bigint;
  name: string;
  email: string;
  status: UserStatus;
  joinDate: bigint;
  lastLogin: [] | [bigint];
}

export interface RevenueEntry {
  id: bigint;
  date: bigint;
  customerName: string;
  amount: bigint;
}

export interface DailyTotal {
  date: bigint;
  total: bigint;
}

export interface RevenueSummary {
  today: bigint;
  thisWeek: bigint;
  thisMonth: bigint;
}

export interface DailyAcquisition {
  date: bigint;
  newUsers: bigint;
}

export interface BusinessMetrics {
  totalUsers: bigint;
  activeUsers: bigint;
  newUsersThisWeek: bigint;
  churnRate: number;
  averageOrderValue: bigint;
  userAcquisitionTrend: DailyAcquisition[];
}

export interface PaginatedUsers {
  users: User[];
  total: bigint;
  offset: bigint;
  limit: bigint;
}
