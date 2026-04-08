import { Button } from "@/components/ui/button";
import { useInternetIdentity } from "@caffeineai/core-infrastructure";
import { LogOut, User } from "lucide-react";

interface TopBarProps {
  title?: string;
}

export function TopBar({ title }: TopBarProps) {
  const { clear, identity } = useInternetIdentity();

  const principalShort = identity
    ? `${identity.getPrincipal().toString().slice(0, 8)}...`
    : null;

  return (
    <header
      className="flex h-14 items-center justify-between border-b border-border bg-card px-6"
      data-ocid="topbar"
    >
      <h1 className="font-display text-base font-semibold text-foreground">
        {title ?? "BizDash"}
      </h1>

      <div className="flex items-center gap-3">
        {principalShort && (
          <div className="flex items-center gap-2 rounded-lg border border-border bg-muted px-3 py-1.5">
            <User className="h-3.5 w-3.5 text-muted-foreground" />
            <span className="font-mono text-xs text-muted-foreground">
              {principalShort}
            </span>
          </div>
        )}

        <Button
          variant="ghost"
          size="sm"
          onClick={() => clear()}
          data-ocid="logout-btn"
          className="gap-2 text-muted-foreground hover:text-foreground"
          aria-label="Log out"
        >
          <LogOut className="h-4 w-4" />
          <span className="hidden sm:inline">Logout</span>
        </Button>
      </div>
    </header>
  );
}
