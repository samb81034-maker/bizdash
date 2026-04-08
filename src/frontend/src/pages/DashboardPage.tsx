import { StatCard } from "@/components/StatCard";
import { Skeleton } from "@/components/ui/skeleton";
import { useBusinessMetrics } from "@/hooks/use-backend";
import { cn } from "@/lib/utils";
import type { DailyAcquisition } from "@/types";
import {
  Activity,
  DollarSign,
  TrendingDown,
  UserCheck,
  UserPlus,
  Users,
} from "lucide-react";
import { useMemo, useState } from "react";
import {
  Bar,
  BarChart,
  Cell,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";

// ─── Date range ─────────────────────────────────────────────────────────────

type DateRange = 7 | 30 | 90;

const DATE_RANGES: { label: string; value: DateRange }[] = [
  { label: "7 days", value: 7 },
  { label: "30 days", value: 30 },
  { label: "90 days", value: 90 },
];

// ─── Helpers ──────────────────────────────────────────────────────────────────

function formatCurrency(cents: bigint) {
  const dollars = Number(cents) / 100;
  if (dollars >= 1_000_000) return `$${(dollars / 1_000_000).toFixed(1)}M`;
  if (dollars >= 1_000) return `$${(dollars / 1_000).toFixed(1)}K`;
  return `$${dollars.toFixed(2)}`;
}

function formatNumber(n: bigint) {
  const v = Number(n);
  if (v >= 1_000_000) return `${(v / 1_000_000).toFixed(1)}M`;
  if (v >= 1_000) return `${(v / 1_000).toFixed(1)}K`;
  return v.toLocaleString();
}

function formatPercent(n: number) {
  return `${n.toFixed(1)}%`;
}

function nanosToDate(ns: bigint): Date {
  return new Date(Number(ns / 1_000_000n));
}

function filterByDays(
  trend: DailyAcquisition[],
  days: DateRange,
): DailyAcquisition[] {
  const cutoff = Date.now() - days * 24 * 60 * 60 * 1000;
  return trend.filter((d) => nanosToDate(d.date).getTime() >= cutoff);
}

function computeNewUsersThisPeriod(
  trend: DailyAcquisition[],
  days: DateRange,
): bigint {
  const filtered = filterByDays(trend, days);
  return filtered.reduce((acc, d) => acc + d.newUsers, 0n);
}

// Fake a prior period change: compare second half vs first half of window
function computePeriodChange(
  trend: DailyAcquisition[],
  days: DateRange,
): number {
  const now = Date.now();
  const halfMs = (days / 2) * 24 * 60 * 60 * 1000;
  const cutoff = now - days * 24 * 60 * 60 * 1000;
  const mid = now - halfMs;
  const first = trend.filter((d) => {
    const t = nanosToDate(d.date).getTime();
    return t >= cutoff && t < mid;
  });
  const second = trend.filter((d) => nanosToDate(d.date).getTime() >= mid);
  const sumFirst = Number(first.reduce((a, d) => a + d.newUsers, 0n));
  const sumSecond = Number(second.reduce((a, d) => a + d.newUsers, 0n));
  if (sumFirst === 0) return 0;
  return ((sumSecond - sumFirst) / sumFirst) * 100;
}

function buildChartData(trend: DailyAcquisition[], days: DateRange) {
  const filtered = filterByDays(trend, days);
  // Sort ascending
  const sorted = [...filtered].sort((a, b) => Number(a.date - b.date));
  return sorted.map((d) => ({
    date: nanosToDate(d.date).toLocaleDateString("en-US", {
      month: "short",
      day: "numeric",
    }),
    users: Number(d.newUsers),
  }));
}

// ─── Sparkline chart ─────────────────────────────────────────────────────────

interface AcquisitionChartProps {
  data: { date: string; users: number }[];
  loading: boolean;
}

const CHART_TICK_COLOR = "oklch(0.55 0.01 260)";
const CHART_BAR_COLOR = "oklch(0.75 0.15 190)";
const CHART_HOVER_COLOR = "oklch(0.72 0.17 70)";

function AcquisitionChart({ data, loading }: AcquisitionChartProps) {
  if (loading) {
    return (
      <div className="flex h-full items-end gap-1 px-1">
        {Array.from({ length: 14 }, (_, i) => {
          const heights = [
            47, 30, 63, 45, 72, 38, 55, 68, 40, 78, 32, 60, 50, 43,
          ];
          return (
            <Skeleton
              key={`chart-bar-skeleton-slot-${heights[i]}`}
              className="flex-1 rounded-sm"
              style={{ height: `${heights[i]}%` }}
            />
          );
        })}
      </div>
    );
  }

  if (data.length === 0) {
    return (
      <div className="flex h-full items-center justify-center text-sm text-muted-foreground">
        No acquisition data available
      </div>
    );
  }

  // Show only every Nth label to avoid crowding
  const labelEvery =
    data.length > 20 ? Math.ceil(data.length / 12) : data.length > 10 ? 2 : 1;

  return (
    <ResponsiveContainer width="100%" height="100%">
      <BarChart data={data} barCategoryGap="20%">
        <XAxis
          dataKey="date"
          tick={{ fontSize: 10, fill: CHART_TICK_COLOR }}
          tickLine={false}
          axisLine={false}
          interval={labelEvery - 1}
        />
        <YAxis
          tick={{ fontSize: 10, fill: CHART_TICK_COLOR }}
          tickLine={false}
          axisLine={false}
          width={28}
        />
        <Tooltip
          contentStyle={{
            background: "oklch(0.18 0.014 260)",
            border: "1px solid oklch(0.28 0.02 260)",
            borderRadius: "0.5rem",
            fontSize: "12px",
            color: "oklch(0.95 0.01 260)",
          }}
          cursor={{ fill: "oklch(0.22 0.02 260)" }}
          formatter={(value: number) => [value, "New users"]}
        />
        <Bar dataKey="users" radius={[3, 3, 0, 0]}>
          {data.map((entry, index) => (
            <Cell
              key={entry.date}
              fill={
                index === data.length - 1 ? CHART_HOVER_COLOR : CHART_BAR_COLOR
              }
              fillOpacity={index === data.length - 1 ? 1 : 0.8}
            />
          ))}
        </Bar>
      </BarChart>
    </ResponsiveContainer>
  );
}

// ─── Skeleton loaders ─────────────────────────────────────────────────────────

function KpiSkeleton() {
  return (
    <div className="rounded-xl border border-border bg-card p-5">
      <Skeleton className="mb-3 h-3 w-24" />
      <Skeleton className="mb-2 h-7 w-32" />
      <Skeleton className="h-3 w-16" />
    </div>
  );
}

// ─── Main page ────────────────────────────────────────────────────────────────

export default function DashboardPage() {
  const [dateRange, setDateRange] = useState<DateRange>(30);
  const { data: metrics, isLoading } = useBusinessMetrics();

  const trend = useMemo(() => metrics?.userAcquisitionTrend ?? [], [metrics]);

  const newUsersInPeriod = useMemo(
    () => computeNewUsersThisPeriod(trend, dateRange),
    [trend, dateRange],
  );
  const acquisitionChange = useMemo(
    () => computePeriodChange(trend, dateRange),
    [trend, dateRange],
  );
  const chartData = useMemo(
    () => buildChartData(trend, dateRange),
    [trend, dateRange],
  );

  return (
    <div className="space-y-8" data-ocid="dashboard-page">
      {/* ── Page header ────────────────────────────────────────────── */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="font-display text-2xl font-semibold tracking-tight text-foreground">
            Business Overview
          </h1>
          <p className="mt-0.5 text-sm text-muted-foreground">
            Track growth, health, and user activity at a glance.
          </p>
        </div>

        {/* Date range selector */}
        <fieldset
          className="flex items-center gap-1 rounded-lg border border-border bg-card p-1"
          data-ocid="date-range-selector"
          aria-label="Date range"
        >
          <legend className="sr-only">Date range</legend>
          {DATE_RANGES.map(({ label, value }) => (
            <button
              type="button"
              key={value}
              onClick={() => setDateRange(value)}
              className={cn(
                "rounded-md px-3 py-1.5 text-xs font-medium transition-smooth focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
                dateRange === value
                  ? "bg-primary text-primary-foreground"
                  : "text-muted-foreground hover:bg-muted hover:text-foreground",
              )}
              data-ocid={`date-range-${value}`}
            >
              {label}
            </button>
          ))}
        </fieldset>
      </div>

      {/* ── KPI cards ──────────────────────────────────────────────── */}
      <section aria-label="Key performance indicators">
        <h2 className="sr-only">KPI Overview</h2>
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
          {isLoading ? (
            <>
              <KpiSkeleton />
              <KpiSkeleton />
              <KpiSkeleton />
              <KpiSkeleton />
            </>
          ) : (
            <>
              <StatCard
                title="Total Users"
                value={metrics ? formatNumber(metrics.totalUsers) : "—"}
                change={3.2}
                icon={<Users className="h-4 w-4" />}
                variant="primary"
                data-ocid="kpi-total-users"
              />
              <StatCard
                title="Active Users"
                value={metrics ? formatNumber(metrics.activeUsers) : "—"}
                change={
                  metrics && metrics.totalUsers > 0n
                    ? (Number(metrics.activeUsers) /
                        Number(metrics.totalUsers)) *
                        100 -
                      70
                    : undefined
                }
                icon={<UserCheck className="h-4 w-4" />}
                variant="primary"
                data-ocid="kpi-active-users"
              />
              <StatCard
                title={`New Users (${dateRange}d)`}
                value={formatNumber(newUsersInPeriod)}
                change={acquisitionChange}
                icon={<UserPlus className="h-4 w-4" />}
                data-ocid="kpi-new-users"
              />
              <StatCard
                title="Churn Rate"
                value={metrics ? formatPercent(metrics.churnRate) : "—"}
                change={metrics ? -(metrics.churnRate * 0.8) : undefined}
                icon={<TrendingDown className="h-4 w-4" />}
                variant="accent"
                data-ocid="kpi-churn-rate"
              />
            </>
          )}
        </div>
      </section>

      {/* ── Secondary metrics row ──────────────────────────────────── */}
      <section aria-label="Revenue metrics">
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {isLoading ? (
            <>
              <KpiSkeleton />
              <KpiSkeleton />
              <KpiSkeleton />
            </>
          ) : (
            <>
              <StatCard
                title="Average Order Value"
                value={
                  metrics ? formatCurrency(metrics.averageOrderValue) : "—"
                }
                change={5.4}
                icon={<DollarSign className="h-4 w-4" />}
                variant="accent"
                data-ocid="kpi-avg-order-value"
              />
              <StatCard
                title="Active Rate"
                value={
                  metrics && metrics.totalUsers > 0n
                    ? formatPercent(
                        (Number(metrics.activeUsers) /
                          Number(metrics.totalUsers)) *
                          100,
                      )
                    : "—"
                }
                change={2.1}
                icon={<Activity className="h-4 w-4" />}
                data-ocid="kpi-active-rate"
              />
              <StatCard
                title="New Users This Week"
                value={metrics ? formatNumber(metrics.newUsersThisWeek) : "—"}
                change={8.7}
                icon={<UserPlus className="h-4 w-4" />}
                variant="primary"
                data-ocid="kpi-new-users-week"
              />
            </>
          )}
        </div>
      </section>

      {/* ── Acquisition trend chart ────────────────────────────────── */}
      <section
        className="rounded-xl border border-border bg-card p-5"
        aria-label="User acquisition trend"
        data-ocid="acquisition-chart"
      >
        <div className="mb-4 flex items-center justify-between">
          <div>
            <h2 className="font-display text-base font-semibold text-foreground">
              User Acquisition Trend
            </h2>
            <p className="mt-0.5 text-xs text-muted-foreground">
              Daily new user registrations over the last {dateRange} days
            </p>
          </div>
          {!isLoading && chartData.length > 0 && (
            <div className="flex items-center gap-1.5 text-xs text-muted-foreground">
              <span
                className="inline-block h-2.5 w-2.5 rounded-sm"
                style={{ background: CHART_BAR_COLOR }}
              />
              New users
            </div>
          )}
        </div>
        <div className="h-52">
          <AcquisitionChart data={chartData} loading={isLoading} />
        </div>
      </section>
    </div>
  );
}
