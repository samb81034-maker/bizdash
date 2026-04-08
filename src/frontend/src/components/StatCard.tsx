import { cn } from "@/lib/utils";
import { Minus, TrendingDown, TrendingUp } from "lucide-react";

interface StatCardProps {
  title: string;
  value: string;
  change?: number;
  changeLabel?: string;
  icon?: React.ReactNode;
  variant?: "default" | "primary" | "accent";
  className?: string;
  "data-ocid"?: string;
}

function TrendIcon({ change }: { change: number }) {
  if (change > 0) return <TrendingUp className="h-3.5 w-3.5" />;
  if (change < 0) return <TrendingDown className="h-3.5 w-3.5" />;
  return <Minus className="h-3.5 w-3.5" />;
}

export function StatCard({
  title,
  value,
  change,
  changeLabel,
  icon,
  variant = "default",
  className,
  "data-ocid": dataOcid,
}: StatCardProps) {
  const hasChange = change !== undefined;
  const isPositive = (change ?? 0) > 0;
  const isNegative = (change ?? 0) < 0;

  return (
    <div
      data-ocid={dataOcid}
      className={cn(
        "relative overflow-hidden rounded-xl border border-border bg-card p-5 transition-smooth hover:border-border/80 hover:shadow-lg",
        variant === "primary" && "border-primary/20 bg-primary/5",
        variant === "accent" && "border-accent/20 bg-accent/5",
        className,
      )}
    >
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0 flex-1">
          <p className="text-xs font-medium uppercase tracking-wider text-muted-foreground">
            {title}
          </p>
          <p
            className={cn(
              "mt-1.5 font-display text-2xl font-semibold tracking-tight text-foreground",
              variant === "primary" && "text-primary",
              variant === "accent" && "text-accent",
            )}
          >
            {value}
          </p>
          {hasChange && (
            <div
              className={cn(
                "mt-2 flex items-center gap-1 text-xs font-medium",
                isPositive && "text-primary",
                isNegative && "text-destructive",
                !isPositive && !isNegative && "text-muted-foreground",
              )}
            >
              <TrendIcon change={change!} />
              <span>
                {isPositive ? "+" : ""}
                {change?.toFixed(1)}%{changeLabel ? ` ${changeLabel}` : ""}
              </span>
            </div>
          )}
        </div>
        {icon && (
          <div
            className={cn(
              "flex h-9 w-9 flex-shrink-0 items-center justify-center rounded-lg bg-muted text-muted-foreground",
              variant === "primary" && "bg-primary/10 text-primary",
              variant === "accent" && "bg-accent/10 text-accent",
            )}
          >
            {icon}
          </div>
        )}
      </div>
    </div>
  );
}
