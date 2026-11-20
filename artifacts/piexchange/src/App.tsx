import { Switch, Route, Router as WouterRouter } from "wouter";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import NotFound from "@/pages/not-found";
import { PiAuthProvider } from "@/lib/pi-auth";

import Dashboard from "@/pages/dashboard";
import Trade from "@/pages/trade";
import WalletPage from "@/pages/wallet";
import RatesPage from "@/pages/rates";

const queryClient = new QueryClient();

function Router() {
  return (
    <Switch>
      <Route path="/" component={Dashboard} />
      <Route path="/trade" component={Trade} />
      <Route path="/wallet" component={WalletPage} />
      <Route path="/rates" component={RatesPage} />
      <Route component={NotFound} />
    </Switch>
  );
}

function App() {
  return (
    <PiAuthProvider>
      <QueryClientProvider client={queryClient}>
        <TooltipProvider>
          <WouterRouter base={import.meta.env.BASE_URL.replace(/\/$/, "")}>
            <Router />
          </WouterRouter>
          <Toaster />
        </TooltipProvider>
      </QueryClientProvider>
    </PiAuthProvider>
  );
}

export default App;
