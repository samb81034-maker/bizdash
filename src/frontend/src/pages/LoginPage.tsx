import { Button } from "@/components/ui/button";
import { useInternetIdentity } from "@caffeineai/core-infrastructure";
import { BarChart3, Shield, TrendingUp, Users } from "lucide-react";

const FEATURES = [
  { icon: TrendingUp, label: "Revenue Analytics" },
  { icon: Users, label: "User Management" },
  { icon: BarChart3, label: "Business Metrics" },
];

export default function LoginPage() {
  const { login, loginStatus } = useInternetIdentity();
  const isLoading = loginStatus === "logging-in";

  return (
    <div className="flex min-h-screen items-center justify-center bg-background p-4">
      <div className="w-full max-w-sm">
        {/* Logo */}
        <div className="mb-8 flex flex-col items-center gap-4">
          <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-primary shadow-lg shadow-primary/20">
            <BarChart3 className="h-7 w-7 text-primary-foreground" />
          </div>
          <div className="text-center">
            <h1 className="font-display text-3xl font-semibold tracking-tight text-foreground">
              BizDash
            </h1>
            <p className="mt-1 text-sm text-muted-foreground">
              Business intelligence dashboard
            </p>
          </div>
        </div>

        {/* Card */}
        <div className="rounded-2xl border border-border bg-card p-7 shadow-xl shadow-black/20">
          <div className="mb-6">
            <h2 className="font-display text-lg font-semibold text-foreground">
              Sign in to continue
            </h2>
            <p className="mt-1 text-sm text-muted-foreground">
              Authenticate securely with Internet Identity
            </p>
          </div>

          {/* Features */}
          <ul className="mb-6 space-y-2.5">
            {FEATURES.map(({ icon: Icon, label }) => (
              <li
                key={label}
                className="flex items-center gap-3 text-sm text-muted-foreground"
              >
                <div className="flex h-6 w-6 flex-shrink-0 items-center justify-center rounded-md bg-primary/10">
                  <Icon className="h-3.5 w-3.5 text-primary" />
                </div>
                {label}
              </li>
            ))}
          </ul>

          {/* CTA */}
          <Button
            onClick={() => login()}
            disabled={isLoading}
            data-ocid="login-btn"
            className="w-full gap-2 bg-primary font-medium text-primary-foreground hover:bg-primary/90"
            size="lg"
          >
            {isLoading ? (
              <>
                <span className="h-4 w-4 animate-spin rounded-full border-2 border-primary-foreground/30 border-t-primary-foreground" />
                Connecting…
              </>
            ) : (
              <>
                <Shield className="h-4 w-4" />
                Connect with Internet Identity
              </>
            )}
          </Button>

          <p className="mt-4 text-center text-xs text-muted-foreground">
            Secured by the Internet Computer
          </p>
        </div>
      </div>
    </div>
  );
}
