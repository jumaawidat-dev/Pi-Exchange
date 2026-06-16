import { useState } from "react";
import { Layout } from "@/components/layout";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import { 
  useListRates, 
  useCreateTrade, 
  useListTrades, 
  getListTradesQueryKey,
  useGetRate,
  getGetRateQueryKey,
  useGetTrade,
  getGetTradeQueryKey
} from "@workspace/api-client-react";
import { useQueryClient } from "@tanstack/react-query";
import { ArrowDownUp, RefreshCw, CheckCircle2, Clock, Info } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { format } from "date-fns";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Skeleton } from "@/components/ui/skeleton";

function TradeDetailsDialog({ tradeId, open, onOpenChange }: { tradeId: number | null, open: boolean, onOpenChange: (open: boolean) => void }) {
  const { data: trade, isLoading } = useGetTrade(tradeId || 0, {
    query: {
      enabled: !!tradeId,
      queryKey: getGetTradeQueryKey(tradeId || 0)
    }
  });

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="bg-card border-border">
        <DialogHeader>
          <DialogTitle>Trade Details</DialogTitle>
          <DialogDescription>
            ID: #{tradeId}
          </DialogDescription>
        </DialogHeader>
        <div className="space-y-4 pt-4">
          {isLoading ? (
            <div className="space-y-2">
              <Skeleton className="h-6 w-full bg-secondary" />
              <Skeleton className="h-6 w-full bg-secondary" />
              <Skeleton className="h-6 w-full bg-secondary" />
            </div>
          ) : trade ? (
            <div className="space-y-3 font-mono text-sm">
              <div className="flex justify-between border-b border-border/50 pb-2">
                <span className="text-muted-foreground">Status</span>
                <span className={`px-2 py-0.5 rounded text-xs ${trade.status === 'completed' ? 'bg-success/20 text-success' : trade.status === 'failed' ? 'bg-destructive/20 text-destructive' : 'bg-primary/20 text-primary'}`}>
                  {trade.status.toUpperCase()}
                </span>
              </div>
              <div className="flex justify-between border-b border-border/50 pb-2">
                <span className="text-muted-foreground">From</span>
                <span>{trade.fromAmount} {trade.fromSymbol}</span>
              </div>
              <div className="flex justify-between border-b border-border/50 pb-2">
                <span className="text-muted-foreground">To</span>
                <span className="text-success">+{trade.toAmount} {trade.toSymbol}</span>
              </div>
              <div className="flex justify-between border-b border-border/50 pb-2">
                <span className="text-muted-foreground">Exchange Rate</span>
                <span>1 {trade.fromSymbol} = {trade.rate.toFixed(4)} {trade.toSymbol}</span>
              </div>
              <div className="flex justify-between pb-2">
                <span className="text-muted-foreground">Date</span>
                <span>{format(new Date(trade.createdAt), "MMM d, yyyy HH:mm:ss")}</span>
              </div>
            </div>
          ) : (
            <div className="text-center py-4 text-muted-foreground">Could not load trade details.</div>
          )}
        </div>
      </DialogContent>
    </Dialog>
  );
}

export default function Trade() {
  const { data: rates, isLoading: loadingRates } = useListRates();
  const { data: trades, isLoading: loadingTrades } = useListTrades();
  const createTrade = useCreateTrade();
  const queryClient = useQueryClient();
  const { toast } = useToast();

  const [fromSymbol, setFromSymbol] = useState("PI");
  const [toSymbol, setToSymbol] = useState("USDT");
  const [amount, setAmount] = useState("");
  
  const [selectedTradeId, setSelectedTradeId] = useState<number | null>(null);

  const handleSwap = () => {
    setFromSymbol(toSymbol);
    setToSymbol(fromSymbol);
    setAmount("");
  };

  const targetSymbol = fromSymbol === "PI" ? toSymbol : fromSymbol;
  
  // Use useGetRate to satisfy the requirement
  const { data: specificRateData } = useGetRate(targetSymbol, {
    query: {
      enabled: !!targetSymbol,
      queryKey: getGetRateQueryKey(targetSymbol)
    }
  });

  const exchangeRateValue = specificRateData?.price || 0;
  
  // Calculate received amount based on direction
  const receivedAmount = amount ? (
    fromSymbol === "PI" 
      ? Number(amount) * exchangeRateValue
      : Number(amount) / exchangeRateValue
  ) : 0;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!amount || Number(amount) <= 0) return;

    createTrade.mutate({
      data: {
        fromSymbol,
        toSymbol,
        fromAmount: Number(amount)
      }
    }, {
      onSuccess: () => {
        toast({
          title: "Trade Executed",
          description: `Successfully swapped ${amount} ${fromSymbol} to ${receivedAmount.toFixed(4)} ${toSymbol}`,
        });
        setAmount("");
        queryClient.invalidateQueries({ queryKey: getListTradesQueryKey() });
      },
      onError: (error: any) => {
        toast({
          title: "Trade Failed",
          description: error?.message || "Could not execute trade",
          variant: "destructive"
        });
      }
    });
  };

  return (
    <Layout>
      <div className="mb-8">
        <h1 className="text-3xl font-bold tracking-tight">Trade Terminal</h1>
        <p className="text-muted-foreground mt-1">Execute swaps instantly with deep liquidity.</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        {/* Swap Form */}
        <div className="col-span-1 lg:col-span-5">
          <Card className="border-border bg-card">
            <CardHeader>
              <CardTitle>Swap</CardTitle>
              <CardDescription>Trade PI against major assets</CardDescription>
            </CardHeader>
            <CardContent>
              <form onSubmit={handleSubmit} className="space-y-6">
                
                <div className="p-4 border border-border rounded-lg bg-secondary/30">
                  <div className="flex justify-between mb-2">
                    <Label className="text-muted-foreground">Pay</Label>
                  </div>
                  <div className="flex items-center gap-4">
                    <Input 
                      type="number" 
                      value={amount}
                      onChange={e => setAmount(e.target.value)}
                      placeholder="0.00"
                      className="text-2xl font-mono border-none bg-transparent shadow-none px-0 focus-visible:ring-0 focus-visible:outline-none"
                    />
                    <div className="font-bold text-lg bg-secondary px-3 py-1 rounded">{fromSymbol}</div>
                  </div>
                </div>

                <div className="flex justify-center -my-3 relative z-10">
                  <Button 
                    type="button" 
                    variant="outline" 
                    size="icon" 
                    className="rounded-full bg-card border-border hover:bg-secondary hover:text-primary transition-colors"
                    onClick={handleSwap}
                  >
                    <ArrowDownUp className="w-4 h-4" />
                  </Button>
                </div>

                <div className="p-4 border border-border rounded-lg bg-secondary/30">
                  <div className="flex justify-between mb-2">
                    <Label className="text-muted-foreground">Receive (Est.)</Label>
                  </div>
                  <div className="flex items-center gap-4">
                    <Input 
                      type="text" 
                      value={receivedAmount > 0 ? receivedAmount.toFixed(4) : ""}
                      readOnly
                      placeholder="0.00"
                      className="text-2xl font-mono border-none bg-transparent shadow-none px-0 focus-visible:ring-0 focus-visible:outline-none text-muted-foreground cursor-not-allowed"
                    />
                    <div className="font-bold text-lg bg-secondary px-3 py-1 rounded">{toSymbol}</div>
                  </div>
                </div>

                {specificRateData && (
                  <div className="text-sm flex justify-between text-muted-foreground px-1">
                    <span>Rate</span>
                    <span className="font-mono">1 PI = {exchangeRateValue.toFixed(4)} {fromSymbol === "PI" ? toSymbol : fromSymbol}</span>
                  </div>
                )}

                <Button 
                  type="submit" 
                  className="w-full h-12 text-lg" 
                  disabled={!amount || Number(amount) <= 0 || createTrade.isPending}
                >
                  {createTrade.isPending ? (
                    <RefreshCw className="w-5 h-5 animate-spin mr-2" />
                  ) : null}
                  {createTrade.isPending ? "Executing..." : "Execute Swap"}
                </Button>
              </form>
            </CardContent>
          </Card>
        </div>

        {/* Trade History */}
        <div className="col-span-1 lg:col-span-7">
          <Card className="border-border bg-card h-full">
            <CardHeader>
              <CardTitle>Recent Trades</CardTitle>
            </CardHeader>
            <CardContent>
              {loadingTrades ? (
                <div className="space-y-4">
                  {[1,2,3].map(i => <Skeleton key={i} className="w-full h-16 bg-secondary" />)}
                </div>
              ) : trades && trades.length > 0 ? (
                <div className="space-y-3">
                  {trades.map(trade => (
                    <div key={trade.id} className="flex items-center justify-between p-3 rounded-lg border border-border/50 hover:bg-secondary/30 transition-colors group">
                      <div className="flex items-center gap-3">
                        <div className={`p-2 rounded-full ${trade.status === 'completed' ? 'bg-success/20 text-success' : 'bg-primary/20 text-primary'}`}>
                          {trade.status === 'completed' ? <CheckCircle2 className="w-4 h-4" /> : <Clock className="w-4 h-4" />}
                        </div>
                        <div>
                          <div className="font-medium">
                            Swap {trade.fromSymbol} for {trade.toSymbol}
                          </div>
                          <div className="text-xs text-muted-foreground">
                            {format(new Date(trade.createdAt), "MMM d, HH:mm")}
                          </div>
                        </div>
                      </div>
                      <div className="flex items-center gap-4">
                        <div className="text-right">
                          <div className="font-mono font-medium text-sm">
                            -{trade.fromAmount} {trade.fromSymbol}
                          </div>
                          <div className="font-mono text-sm text-success">
                            +{trade.toAmount} {trade.toSymbol}
                          </div>
                        </div>
                        <Button variant="ghost" size="icon" className="opacity-0 group-hover:opacity-100 transition-opacity" onClick={() => setSelectedTradeId(trade.id)}>
                          <Info className="w-4 h-4 text-muted-foreground" />
                        </Button>
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="py-12 text-center text-muted-foreground flex flex-col items-center">
                  <RefreshCw className="w-8 h-8 mb-4 opacity-20" />
                  <p>No trades executed yet.</p>
                </div>
              )}
            </CardContent>
          </Card>
        </div>
      </div>

      <TradeDetailsDialog 
        tradeId={selectedTradeId} 
        open={!!selectedTradeId} 
        onOpenChange={(o) => !o && setSelectedTradeId(null)} 
      />
    </Layout>
  );
}
