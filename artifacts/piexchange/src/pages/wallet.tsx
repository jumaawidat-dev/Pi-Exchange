import { Layout } from "@/components/layout";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { useGetWallet, useDepositFunds, getGetWalletQueryKey } from "@workspace/api-client-react";
import { Skeleton } from "@/components/ui/skeleton";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useQueryClient } from "@tanstack/react-query";
import { useToast } from "@/hooks/use-toast";
import { useState } from "react";
import { Plus, ArrowRight, ShieldCheck } from "lucide-react";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

export default function WalletPage() {
  const { data: wallet, isLoading } = useGetWallet();
  const [depositOpen, setDepositOpen] = useState(false);
  const [depositSymbol, setDepositSymbol] = useState("PI");
  const [depositAmount, setDepositAmount] = useState("");
  
  const depositMutation = useDepositFunds();
  const queryClient = useQueryClient();
  const { toast } = useToast();

  const handleDeposit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!depositAmount || Number(depositAmount) <= 0) return;

    depositMutation.mutate({
      data: {
        symbol: depositSymbol,
        amount: Number(depositAmount)
      }
    }, {
      onSuccess: () => {
        toast({
          title: "Deposit Successful",
          description: `Added ${depositAmount} ${depositSymbol} to your wallet.`,
        });
        setDepositAmount("");
        setDepositOpen(false);
        queryClient.invalidateQueries({ queryKey: getGetWalletQueryKey() });
      },
      onError: (err: any) => {
        toast({
          title: "Deposit Failed",
          description: err?.message || "Could not complete deposit.",
          variant: "destructive"
        });
      }
    });
  };

  return (
    <Layout>
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-8">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Portfolio</h1>
          <p className="text-muted-foreground mt-1">Manage your digital assets and balances.</p>
        </div>

        <Dialog open={depositOpen} onOpenChange={setDepositOpen}>
          <DialogTrigger asChild>
            <Button className="gap-2">
              <Plus className="w-4 h-4" /> Deposit Funds
            </Button>
          </DialogTrigger>
          <DialogContent className="sm:max-w-md bg-card border-border">
            <DialogHeader>
              <DialogTitle>Deposit Funds</DialogTitle>
              <DialogDescription>
                Add simulated funds to your terminal wallet for testing.
              </DialogDescription>
            </DialogHeader>
            <form onSubmit={handleDeposit} className="space-y-4 pt-4">
              <div className="space-y-2">
                <Label>Asset</Label>
                <Select value={depositSymbol} onValueChange={setDepositSymbol}>
                  <SelectTrigger>
                    <SelectValue placeholder="Select asset" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="PI">Pi Network (PI)</SelectItem>
                    <SelectItem value="USDT">Tether (USDT)</SelectItem>
                    <SelectItem value="USDC">USD Coin (USDC)</SelectItem>
                    <SelectItem value="BTC">Bitcoin (BTC)</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-2">
                <Label>Amount</Label>
                <Input 
                  type="number" 
                  placeholder="0.00" 
                  value={depositAmount} 
                  onChange={e => setDepositAmount(e.target.value)}
                  min="0.01"
                  step="any"
                />
              </div>
              <Button type="submit" className="w-full" disabled={depositMutation.isPending || !depositAmount}>
                {depositMutation.isPending ? "Processing..." : "Confirm Deposit"}
              </Button>
            </form>
          </DialogContent>
        </Dialog>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
        <Card className="col-span-1 md:col-span-3 border-border bg-gradient-to-br from-primary/10 to-transparent">
          <CardContent className="p-8 flex flex-col md:flex-row items-center justify-between gap-8">
            <div>
              <p className="text-muted-foreground font-medium flex items-center gap-2 mb-2">
                <ShieldCheck className="w-4 h-4 text-primary" /> Total Portfolio Value
              </p>
              {isLoading ? (
                <Skeleton className="h-12 w-48 bg-background/50" />
              ) : (
                <h2 className="text-4xl md:text-5xl font-bold font-mono tracking-tight">
                  ${wallet?.totalValueUsd.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                </h2>
              )}
            </div>
          </CardContent>
        </Card>
      </div>

      <Card className="border-border bg-card">
        <CardHeader>
          <CardTitle>Your Assets</CardTitle>
        </CardHeader>
        <CardContent>
          {isLoading ? (
            <div className="space-y-4">
              {[1,2,3].map(i => <Skeleton key={i} className="w-full h-16 bg-secondary" />)}
            </div>
          ) : wallet?.balances && wallet.balances.length > 0 ? (
            <div className="rounded-md border border-border overflow-hidden">
              <table className="w-full text-sm text-left">
                <thead className="bg-secondary/50 text-muted-foreground">
                  <tr>
                    <th className="px-4 py-3 font-medium">Asset</th>
                    <th className="px-4 py-3 font-medium text-right">Balance</th>
                    <th className="px-4 py-3 font-medium text-right">Value (USD)</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-border">
                  {wallet.balances.map(balance => (
                    <tr key={balance.symbol} className="hover:bg-secondary/30 transition-colors">
                      <td className="px-4 py-4">
                        <div className="flex items-center gap-3">
                          {balance.logoUrl ? (
                            <img src={balance.logoUrl} alt={balance.symbol} className="w-8 h-8 rounded-full" />
                          ) : (
                            <div className="w-8 h-8 rounded-full bg-secondary flex items-center justify-center font-bold text-xs">
                              {balance.symbol.slice(0,2)}
                            </div>
                          )}
                          <div>
                            <div className="font-bold">{balance.symbol}</div>
                            <div className="text-xs text-muted-foreground">{balance.name}</div>
                          </div>
                        </div>
                      </td>
                      <td className="px-4 py-4 text-right font-mono">
                        {balance.amount.toLocaleString(undefined, { maximumFractionDigits: 4 })}
                      </td>
                      <td className="px-4 py-4 text-right font-mono font-medium">
                        ${balance.valueUsd.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          ) : (
            <div className="text-center py-12 text-muted-foreground border border-dashed border-border rounded-lg">
              <p>No assets found. Deposit funds to start trading.</p>
            </div>
          )}
        </CardContent>
      </Card>
    </Layout>
  );
}
