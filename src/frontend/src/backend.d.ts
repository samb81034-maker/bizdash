import type { Principal } from "@icp-sdk/core/principal";
export interface Some<T> {
    __kind__: "Some";
    value: T;
}
export interface None {
    __kind__: "None";
}
export type Option<T> = Some<T> | None;
export interface DailyTotal {
    total: bigint;
    date: Timestamp;
}
export type UserId = bigint;
export type Timestamp = bigint;
export interface BusinessMetrics {
    averageOrderValue: bigint;
    activeUsers: bigint;
    userAcquisitionTrend: Array<DailyAcquisition>;
    totalUsers: bigint;
    newUsersThisWeek: bigint;
    churnRate: number;
}
export interface User {
    id: UserId;
    status: UserStatus;
    joinDate: Timestamp;
    name: string;
    email: string;
    lastLogin?: Timestamp;
}
export type RevenueId = bigint;
export interface DailyAcquisition {
    date: bigint;
    newUsers: bigint;
}
export interface RevenueEntry {
    id: RevenueId;
    customerName: string;
    date: Timestamp;
    amount: bigint;
}
export interface RevenueSummary {
    today: bigint;
    thisWeek: bigint;
    thisMonth: bigint;
}
export interface PaginatedUsers {
    total: bigint;
    offset: bigint;
    limit: bigint;
    users: Array<User>;
}
export enum UserStatus {
    active = "active",
    inactive = "inactive"
}
export interface backendInterface {
    addRevenueEntry(customerName: string, amount: bigint, date: bigint): Promise<RevenueEntry>;
    createUser(name: string, email: string): Promise<User>;
    deleteUser(id: UserId): Promise<boolean>;
    getBusinessMetrics(): Promise<BusinessMetrics>;
    getDailyRevenueTotals(): Promise<Array<DailyTotal>>;
    getRevenueSummary(): Promise<RevenueSummary>;
    getTopTransactions(): Promise<Array<RevenueEntry>>;
    getUser(id: UserId): Promise<User | null>;
    listUsers(offset: bigint, limit: bigint, filterStatus: UserStatus | null, search: string | null): Promise<PaginatedUsers>;
    recordUserLogin(id: UserId): Promise<boolean>;
    updateUser(id: UserId, name: string, email: string, status: UserStatus): Promise<boolean>;
}
