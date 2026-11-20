import { Link, useLocation } from "wouter";
import { Activity, ArrowRightLeft, Wallet, LineChart, Cpu } from "lucide-react";
import { useHealthCheck } from "@workspace/api-client-react";
import { Button } from "@/components/ui/button";
import { usePiAuth } from "@/lib/pi-auth";

export function Layout({ children }: { children: React.ReactNode }) {
  const [location] = useLocation();
  const { data: health } = useHealthCheck();
  const { user, sdkStatus, isSigningIn, signIn } = usePiAuth();

  const navItems = [
    { href: "/", icon: Activity, label: "Dashboard" },
    { href: "/trade", icon: ArrowRightLeft, label: "Trade" },
    { href: "/wallet", icon: Wallet, label: "Wallet" },
    { href: "/rates", icon: LineChart, label: "Rates" },
  ];

  return (
    <div className="min-h-[100dvh] flex flex-col md:flex-row bg-background text-foreground dark">
      {/* Sidebar */}
      <aside className="w-full md:w-64 border-r border-border bg-card flex flex-col">
        <div className="p-6 border-b border-border flex items-center gap-3">
          <div className="w-8 h-8 rounded bg-primary flex items-center justify-center text-primary-foreground font-bold font-mono">
            π
          </div>
          <span className="font-bold text-xl tracking-tight">PiEXChange</span>
        </div>
        
        <nav className="flex-1 p-4 space-y-2 flex md:flex-col overflow-x-auto md:overflow-visible">
          {navItems.map((item) => {
            const isActive = location === item.href;
            const Icon = item.icon;
            return (
              <Link 
                key={item.href} 
                href={item.href}
                className={`flex items-center gap-3 px-4 py-3 rounded-md transition-colors whitespace-nowrap ${
                  isActive 
                    ? "bg-primary/10 text-primary font-medium" 
                    : "text-muted-foreground hover:bg-secondary hover:text-foreground"
                }`}
              >
                <Icon className="w-5 h-5" />
                <span>{item.label}</span>
              </Link>
            );
          })}
        </nav>

        <div className="p-4 border-t border-border mt-auto hidden md:block">
          <div className="flex items-center gap-2 text-xs text-muted-foreground bg-secondary/50 p-3 rounded-md">
            <Cpu className="w-4 h-4" />
            <div className="flex flex-col">
              <span>System Status</span>
              <div className="flex items-center gap-2">
                <span className={`w-2 h-2 rounded-full ${health?.status === 'ok' ? 'bg-success' : 'bg-destructive'}`}></span>
                <span className="uppercase tracking-wider font-mono">{health?.status || 'connecting...'}</span>
              </div>
            </div>
          </div>
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 flex flex-col h-[100dvh] overflow-hidden">
        <header className="shrink-0 border-b border-border bg-card/70 px-4 py-3 md:px-8">
          <div className="mx-auto flex max-w-6xl items-center justify-end">
            {user ? (
              <div className="flex items-center gap-3 rounded-full border border-border bg-secondary/50 px-4 py-2">
                <span className="h-2 w-2 rounded-full bg-success" aria-hidden="true" />
                <span className="text-xs text-muted-foreground">Pi account</span>
                <span className="font-medium">{user.username}</span>
              </div>
            ) : (
              <Button
                onClick={() => void signIn()}
                disabled={sdkStatus !== "ready" || isSigningIn}
                title={sdkStatus === "ready" ? "Sign in with your Pi account" : "Pi SDK is not ready"}
              >
                {isSigningIn ? "Connecting..." : "Sign in with Pi"}
              </Button>
            )}
          </div>
        </header>
        <div className="flex-1 overflow-y-auto p-4 md:p-8">
          <div className="max-w-6xl mx-auto space-y-6">
            {children}
          </div>
        </div>
      </main>
    </div>
  );
}
