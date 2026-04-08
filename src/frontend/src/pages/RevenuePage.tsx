import { PageLoader } from "@/components/LoadingSpinner";
import { StatCard } from "@/components/StatCard";
import { Skeleton } from "@/components/ui/skeleton";
import {
  useDailyRevenueTotals,
  useRevenueSummary,
  useTopTransactions,
} from "@/hooks/use-backend";
import type { DailyTotal, RevenueEntry } from "@/types";
import { DollarSign } from "lucide-react";
import {
  CartesianGrid,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";

// ─── Formatters ───────────────────────────────────────────────────────────────

function centsToUSD(cents: bigint): string {
  const dollars = Number(cents) / 100;
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
    minimumFractionDigits: 0,
    maximumFractionDigits: 0,
  }).format(dollars);
}

function formatDate(nanoseconds: bigint): string {
  const ms = Number(nanoseconds / 1_000_000n);
  return new Date(ms).toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
  });
}

// ─── Chart ────────────────────────────────────────────────────────────────────

interface ChartDataPoint {
  label: string;
  amount: number;
}

function buildChartData(dailyTotals: DailyTotal[]): ChartDataPoint[] {
  return [...dailyTotals]
    .sort((a, b) => (a.date < b.date ? -1 : 1))
    .slice(-30)
    .map((d) => ({
      label: formatDate(d.date),
      amount: Number(d.total) / 100,
    }));
}

interface CustomTooltipProps {
  active?: boolean;
  payload?: Array<{ value: number }>;
  label?: string;
}

function RevenueTooltip({ active, payload, label }: CustomTooltipProps) {
  if (!active || !payload?.length) return null;
  return (
    <div className="rounded-lg border border-border bg-card px-3 py-2 shadow-lg">
      <p className="text-xs font-medium text-muted-foreground">{label}</p>
      <p className="mt-0.5 font-display text-sm font-semibold text-primary">
        {new Intl.NumberFormat("en-US", {
          style: "currency",
          currency: "USD",
          minimumFractionDigits: 0,
        }).format(payload[0].value)}
      </p>
    </div>
  );
}

function RevenueChart({ data }: { data: ChartDataPoint[] }) {
  const tickCount = Math.min(data.length, 8);
  const step = Math.max(1, Math.floor(data.length / tickCount));
  const ticks = data
    .filter((_, i) => i % step === 0 || i === data.length - 1)
    .map((d) => d.label);

  return (
    <ResponsiveContainer width="100%" height={280}>
      <LineChart data={data} margin={{ top: 8, right: 16, left: 0, bottom: 0 }}>
        <defs>
          <linearGradient id="revenueGrad" x1="0" y1="0" x2="0" y2="1">
            <stop
              offset="5%"
              stopColor="oklch(0.75 0.15 190)"
              stopOpacity={0.3}
            />
            <stop
              offset="95%"
              stopColor="oklch(0.75 0.15 190)"
              stopOpacity={0}
            />
          </linearGradient>
        </defs>
        <CartesianGrid
          strokeDasharray="3 3"
          stroke="oklch(0.28 0.02 260)"
          vertical={false}
        />
        <XAxis
          dataKey="label"
          ticks={ticks}
          tick={{ fill: "oklch(0.55 0.01 260)", fontSize: 11 }}
          axisLine={{ stroke: "oklch(0.28 0.02 260)" }}
          tickLine={false}
        />
        <YAxis
          tickFormatter={(v: number) =>
            v >= 1000 ? `$${(v / 1000).toFixed(0)}k` : `$${v}`
          }
          tick={{ fill: "oklch(0.55 0.01 260)", fontSize: 11 }}
          axisLine={false}
          tickLine={false}
          width={56}
        />
        <Tooltip content={<RevenueTooltip />} />
        <Line
          type="monotone"
          dataKey="amount"
          stroke="oklch(0.75 0.15 190)"
          strokeWidth={2.5}
          dot={false}
          activeDot={{
            r: 5,
            fill: "oklch(0.75 0.15 190)",
            stroke: "oklch(0.18 0.014 260)",
            strokeWidth: 2,
          }}
        />
      </LineChart>
    </ResponsiveContainer>
  );
}

const CHART_SKELETON_BARS = [
  { id: "s1", h: 35 },
  { id: "s2", h: 55 },
  { id: "s3", h: 45 },
  { id: "s4", h: 70 },
  { id: "s5", h: 40 },
  { id: "s6", h: 60 },
  { id: "s7", h: 80 },
  { id: "s8", h: 50 },
  { id: "s9", h: 65 },
  { id: "s10", h: 75 },
  { id: "s11", h: 45 },
  { id: "s12", h: 55 },
  { id: "s13", h: 68 },
  { id: "s14", h: 42 },
  { id: "s15", h: 72 },
  { id: "s16", h: 58 },
  { id: "s17", h: 38 },
  { id: "s18", h: 62 },
  { id: "s19", h: 78 },
  { id: "s20", h: 48 },
];

function ChartSkeleton() {
  return (
    <div className="flex h-[280px] flex-col gap-3 pt-2">
      <div className="flex flex-1 items-end gap-1.5 px-14 pb-6">
        {CHART_SKELETON_BARS.map(({ id, h }) => (
          <Skeleton
            key={id}
            className="flex-1 rounded-sm"
            style={{ height: `${h}%` }}
          />
        ))}
      </div>
    </div>
  );
}

// ─── Transactions Table ────────────────────────────────────────────────────────

function TransactionsTable({ entries }: { entries: RevenueEntry[] }) {
  return (
    <div className="overflow-x-auto">
      <table className="w-full text-sm">
        <thead>
          <tr className="border-b border-border">
            <th className="pb-3 text-left text-xs font-medium uppercase tracking-wider text-muted-foreground">
              Date
            </th>
            <th className="pb-3 text-left text-xs font-medium uppercase tracking-wider text-muted-foreground">
              Customer
            </th>
            <th className="pb-3 text-right text-xs font-medium uppercase tracking-wider text-muted-foreground">
              Amount
            </th>
          </tr>
        </thead>
        <tbody>
          {entries.map((entry) => (
            <tr
              key={entry.id.toString()}
              data-ocid="transaction-row"
              className="border-b border-border/50 transition-colors last:border-0 hover:bg-muted/30"
            >
              <td className="py-3 text-muted-foreground">
                {formatDate(entry.date)}
              </td>
              <td className="py-3 font-medium text-foreground">
                {entry.customerName}
              </td>
              <td className="py-3 text-right font-display font-semibold text-primary">
                {centsToUSD(entry.amount)}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

function TransactionsSkeleton() {
  return (
    <div className="space-y-3">
      {["tx-a", "tx-b", "tx-c", "tx-d", "tx-e", "tx-f", "tx-g", "tx-h"].map(
        (k) => (
          <div key={k} className="flex items-center gap-4">
            <Skeleton className="h-4 w-20" />
            <Skeleton className="h-4 flex-1" />
            <Skeleton className="h-4 w-16" />
          </div>
        ),
      )}
    </div>
  );
}

// ─── Page ─────────────────────────────────────────────────────────────────────

export default function RevenuePage() {
  const summary = useRevenueSummary();
  const dailyTotals = useDailyRevenueTotals();
  const topTransactions = useTopTransactions();

  const summaryLoading = summary.isLoading || summary.isFetching;
  const chartLoading = dailyTotals.isLoading || dailyTotals.isFetching;
  const txLoading = topTransactions.isLoading || topTransactions.isFetching;

  if (summaryLoading && chartLoading && txLoading) {
    return <PageLoader />;
  }

  const chartData =
    dailyTotals.data && dailyTotals.data.length > 0
      ? buildChartData(dailyTotals.data)
      : [];

  return (
    <div className="space-y-6" data-ocid="revenue-page">
      {/* Header */}
      <div>
        <h2 className="font-display text-2xl font-semibold text-foreground">
          Revenue Overview
        </h2>
        <p className="mt-1 text-sm text-muted-foreground">
          Track your earnings across daily, weekly, and monthly periods.
        </p>
      </div>

      {/* Summary Cards */}
      <div
        className="grid grid-cols-1 gap-4 sm:grid-cols-3"
        data-ocid="revenue-summary-cards"
      >
        {summaryLoading ? (
          <>
            {(["today", "week", "month"] as const).map((k) => (
              <div
                key={k}
                className="rounded-xl border border-border bg-card p-5"
              >
                <Skeleton className="h-3 w-24" />
                <Skeleton className="mt-3 h-7 w-32" />
                <Skeleton className="mt-2 h-3 w-16" />
              </div>
            ))}
          </>
        ) : (
          <>
            <StatCard
              data-ocid="stat-today"
              title="Today's Revenue"
              value={summary.data ? centsToUSD(summary.data.today) : "$0"}
              icon={<DollarSign className="h-4 w-4" />}
              variant="primary"
            />
            <StatCard
              data-ocid="stat-week"
              title="Week-to-Date"
              value={summary.data ? centsToUSD(summary.data.thisWeek) : "$0"}
              icon={<DollarSign className="h-4 w-4" />}
              variant="default"
            />
            <StatCard
              data-ocid="stat-month"
              title="Month-to-Date"
              value={summary.data ? centsToUSD(summary.data.thisMonth) : "$0"}
              icon={<DollarSign className="h-4 w-4" />}
              variant="default"
            />
          </>
        )}
      </div>

      {/* 30-Day Revenue Chart */}
      <div
        className="rounded-xl border border-border bg-card p-5"
        data-ocid="revenue-chart-section"
      >
        <div className="mb-4 flex items-center justify-between">
          <div>
            <h3 className="font-display text-base font-semibold text-foreground">
              30-Day Revenue Trend
            </h3>
            <p className="mt-0.5 text-xs text-muted-foreground">
              Daily revenue for the past 30 days
            </p>
          </div>
          <div className="flex items-center gap-2 rounded-lg border border-border bg-muted/40 px-3 py-1.5">
            <span className="h-2 w-2 rounded-full bg-primary" />
            <span className="text-xs font-medium text-muted-foreground">
              Revenue
            </span>
          </div>
        </div>
        {chartLoading ? (
          <ChartSkeleton />
        ) : chartData.length === 0 ? (
          <div className="flex h-[280px] flex-col items-center justify-center gap-2 text-center">
            <DollarSign className="h-8 w-8 text-muted-foreground/40" />
            <p className="text-sm text-muted-foreground">
              No revenue data available yet.
            </p>
          </div>
        ) : (
          <RevenueChart data={chartData} />
        )}
      </div>

      {/* Top Transactions Table */}
      <div
        className="rounded-xl border border-border bg-card p-5"
        data-ocid="transactions-section"
      >
        <div className="mb-4">
          <h3 className="font-display text-base font-semibold text-foreground">
            Top 10 Transactions
          </h3>
          <p className="mt-0.5 text-xs text-muted-foreground">
            Highest-value transactions this period
          </p>
        </div>
        {txLoading ? (
          <TransactionsSkeleton />
        ) : !topTransactions.data || topTransactions.data.length === 0 ? (
          <div className="flex h-40 flex-col items-center justify-center gap-2 text-center">
            <DollarSign className="h-8 w-8 text-muted-foreground/40" />
            <p className="text-sm text-muted-foreground">
              No transactions recorded yet.
            </p>
          </div>
        ) : (
          <TransactionsTable entries={topTransactions.data.slice(0, 10)} />
        )}
      </div>
    </div>
  );
}
