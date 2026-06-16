import { Layout } from "@/components/layout";
import { useListRates } from "@workspace/api-client-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { ArrowUpRight, ArrowDownRight, Search } from "lucide-react";
import { Input } from "@/components/ui/input";
import { useState } from "react";

export default function RatesPage() {
  const { data: rates, isLoading } = useListRates();
  const [search, setSearch] = useState("");

  const filteredRates = rates?.filter(rate => 
    rate.symbol.toLowerCase().includes(search.toLowerCase()) || 
    rate.name.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <Layout>
      <div className="mb-8">
        <h1 className="text-3xl font-bold tracking-tight">Market Rates</h1>
        <p className="text-muted-foreground mt-1">Live exchange rates and 24h market statistics.</p>
      </div>

      <Card className="border-border bg-card">
        <CardHeader className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-border pb-6">
          <CardTitle>All Markets</CardTitle>
          <div className="relative w-full md:w-64">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
            <Input 
              placeholder="Search pairs..." 
              value={search}
              onChange={e => setSearch(e.target.value)}
              className="pl-9 bg-secondary/50 border-transparent focus-visible:ring-primary"
            />
          </div>
        </CardHeader>
        <CardContent className="p-0">
          {isLoading ? (
            <div className="p-6 space-y-4">
              {[1,2,3,4,5].map(i => <Skeleton key={i} className="w-full h-12 bg-secondary" />)}
            </div>
          ) : filteredRates && filteredRates.length > 0 ? (
            <div className="overflow-x-auto">
              <table className="w-full text-sm text-left whitespace-nowrap">
                <thead className="bg-secondary/20 text-muted-foreground text-xs uppercase tracking-wider">
                  <tr>
                    <th className="px-6 py-4 font-medium">Market</th>
                    <th className="px-6 py-4 font-medium text-right">Price</th>
                    <th className="px-6 py-4 font-medium text-right">24h Change</th>
                    <th className="px-6 py-4 font-medium text-right">24h High</th>
                    <th className="px-6 py-4 font-medium text-right">24h Low</th>
                    <th className="px-6 py-4 font-medium text-right">24h Volume</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-border">
                  {filteredRates.map(rate => (
                    <tr key={rate.symbol} className="hover:bg-secondary/30 transition-colors">
                      <td className="px-6 py-4">
                        <div className="flex items-center gap-3">
                          {rate.logoUrl ? (
                            <img src={rate.logoUrl} alt={rate.symbol} className="w-6 h-6 rounded-full" />
                          ) : (
                            <div className="w-6 h-6 rounded-full bg-primary/20 text-primary flex items-center justify-center font-bold text-[10px]">
                              {rate.symbol.slice(0,2)}
                            </div>
                          )}
                          <div>
                            <div className="font-bold flex items-center gap-1">PI / {rate.symbol}</div>
                            <div className="text-xs text-muted-foreground">{rate.name}</div>
                          </div>
                        </div>
                      </td>
                      <td className="px-6 py-4 text-right font-mono font-medium">
                        ${rate.price.toFixed(4)}
                      </td>
                      <td className="px-6 py-4 text-right font-mono">
                        <div className={`flex items-center justify-end ${rate.change24h >= 0 ? 'text-success' : 'text-danger'}`}>
                          {rate.change24h >= 0 ? <ArrowUpRight className="w-3 h-3 mr-1" /> : <ArrowDownRight className="w-3 h-3 mr-1" />}
                          {Math.abs(rate.change24h).toFixed(2)}%
                        </div>
                      </td>
                      <td className="px-6 py-4 text-right font-mono text-muted-foreground">
                        ${rate.high24h.toFixed(4)}
                      </td>
                      <td className="px-6 py-4 text-right font-mono text-muted-foreground">
                        ${rate.low24h.toFixed(4)}
                      </td>
                      <td className="px-6 py-4 text-right font-mono">
                        ${(rate.volume24h / 1000).toFixed(1)}k
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          ) : (
            <div className="text-center py-12 text-muted-foreground">
              <p>No exchange rates found matching "{search}".</p>
            </div>
          )}
        </CardContent>
      </Card>
    </Layout>
  );
}
