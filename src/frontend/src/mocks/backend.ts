import type { backendInterface } from "../backend";
import { UserStatus } from "../backend";

const BASE_TS = BigInt(1744070400) * BigInt(1_000_000_000);
const DAY_NS = BigInt(86_400_000_000_000);

const sampleUsers = [
  { id: BigInt(0), name: "Alice Johnson", email: "alice@acme.com", status: UserStatus.active, joinDate: BASE_TS - BigInt(28) * DAY_NS, lastLogin: BASE_TS - DAY_NS },
  { id: BigInt(1), name: "Bob Martinez", email: "bob@techcorp.com", status: UserStatus.active, joinDate: BASE_TS - BigInt(27) * DAY_NS, lastLogin: BASE_TS - BigInt(2) * DAY_NS },
  { id: BigInt(2), name: "Carol White", email: "carol@startup.io", status: UserStatus.inactive, joinDate: BASE_TS - BigInt(26) * DAY_NS, lastLogin: undefined },
  { id: BigInt(3), name: "David Lee", email: "david@enterprise.com", status: UserStatus.active, joinDate: BASE_TS - BigInt(25) * DAY_NS, lastLogin: BASE_TS - BigInt(3) * DAY_NS },
  { id: BigInt(4), name: "Eva Chen", email: "eva@consulting.co", status: UserStatus.active, joinDate: BASE_TS - BigInt(24) * DAY_NS, lastLogin: BASE_TS - DAY_NS },
  { id: BigInt(5), name: "Frank Wilson", email: "frank@retail.com", status: UserStatus.inactive, joinDate: BASE_TS - BigInt(23) * DAY_NS, lastLogin: undefined },
  { id: BigInt(6), name: "Grace Kim", email: "grace@saas.dev", status: UserStatus.active, joinDate: BASE_TS - BigInt(22) * DAY_NS, lastLogin: BASE_TS - BigInt(4) * DAY_NS },
  { id: BigInt(7), name: "Henry Brown", email: "henry@fintech.io", status: UserStatus.active, joinDate: BASE_TS - BigInt(21) * DAY_NS, lastLogin: BASE_TS - DAY_NS },
  { id: BigInt(8), name: "Iris Davis", email: "iris@media.net", status: UserStatus.inactive, joinDate: BASE_TS - BigInt(20) * DAY_NS, lastLogin: undefined },
  { id: BigInt(9), name: "James Taylor", email: "james@logistics.com", status: UserStatus.active, joinDate: BASE_TS - BigInt(18) * DAY_NS, lastLogin: BASE_TS - BigInt(2) * DAY_NS },
];

const sampleRevenue = [
  { id: BigInt(0), customerName: "Acme Corp", amount: BigInt(12500), date: BASE_TS - DAY_NS },
  { id: BigInt(1), customerName: "TechCorp Inc", amount: BigInt(8750), date: BASE_TS - DAY_NS },
  { id: BigInt(2), customerName: "Startup IO", amount: BigInt(15000), date: BASE_TS - BigInt(2) * DAY_NS },
  { id: BigInt(3), customerName: "Enterprise Solutions", amount: BigInt(32000), date: BASE_TS - BigInt(2) * DAY_NS },
  { id: BigInt(4), customerName: "Consulting Co", amount: BigInt(6500), date: BASE_TS - BigInt(3) * DAY_NS },
  { id: BigInt(5), customerName: "Retail Plus", amount: BigInt(22000), date: BASE_TS - BigInt(3) * DAY_NS },
  { id: BigInt(6), customerName: "SaaS Dev Ltd", amount: BigInt(9800), date: BASE_TS - BigInt(4) * DAY_NS },
  { id: BigInt(7), customerName: "Fintech IO", amount: BigInt(18500), date: BASE_TS - BigInt(4) * DAY_NS },
];

export const mockBackend: backendInterface = {
  addRevenueEntry: async (customerName, amount, date) => ({
    id: BigInt(99),
    customerName,
    amount,
    date,
  }),
  createUser: async (name, email) => ({
    id: BigInt(99),
    name,
    email,
    status: UserStatus.active,
    joinDate: BASE_TS,
    lastLogin: undefined,
  }),
  deleteUser: async () => true,
  getBusinessMetrics: async () => ({
    averageOrderValue: BigInt(17256),
    activeUsers: BigInt(15),
    userAcquisitionTrend: [
      { date: BASE_TS - BigInt(6) * DAY_NS, newUsers: BigInt(2) },
      { date: BASE_TS - BigInt(5) * DAY_NS, newUsers: BigInt(1) },
      { date: BASE_TS - BigInt(4) * DAY_NS, newUsers: BigInt(3) },
      { date: BASE_TS - BigInt(3) * DAY_NS, newUsers: BigInt(2) },
      { date: BASE_TS - BigInt(2) * DAY_NS, newUsers: BigInt(4) },
      { date: BASE_TS - DAY_NS, newUsers: BigInt(2) },
      { date: BASE_TS, newUsers: BigInt(1) },
    ],
    totalUsers: BigInt(20),
    newUsersThisWeek: BigInt(5),
    churnRate: 0.12,
  }),
  getDailyRevenueTotals: async () => [
    { date: BASE_TS - BigInt(6) * DAY_NS, total: BigInt(28500) },
    { date: BASE_TS - BigInt(5) * DAY_NS, total: BigInt(19200) },
    { date: BASE_TS - BigInt(4) * DAY_NS, total: BigInt(34700) },
    { date: BASE_TS - BigInt(3) * DAY_NS, total: BigInt(22000) },
    { date: BASE_TS - BigInt(2) * DAY_NS, total: BigInt(47000) },
    { date: BASE_TS - DAY_NS, total: BigInt(21250) },
    { date: BASE_TS, total: BigInt(15000) },
  ],
  getRevenueSummary: async () => ({
    today: BigInt(21250),
    thisWeek: BigInt(187650),
    thisMonth: BigInt(712300),
  }),
  getTopTransactions: async () => sampleRevenue,
  getUser: async (id) => sampleUsers.find((u) => u.id === id) ?? null,
  listUsers: async (offset, limit, filterStatus, search) => {
    let filtered = sampleUsers;
    if (filterStatus !== null) {
      filtered = filtered.filter((u) => u.status === filterStatus);
    }
    if (search !== null && search !== "") {
      const s = search.toLowerCase();
      filtered = filtered.filter(
        (u) => u.name.toLowerCase().includes(s) || u.email.toLowerCase().includes(s)
      );
    }
    const start = Number(offset);
    const end = start + Number(limit);
    return {
      total: BigInt(filtered.length),
      offset,
      limit,
      users: filtered.slice(start, end),
    };
  },
  recordUserLogin: async () => true,
  updateUser: async () => true,
};
