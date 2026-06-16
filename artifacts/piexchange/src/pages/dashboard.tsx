import { Layout } from "@/components/layout";
import { useGetMarketSummary, useGetPriceChart, useGetTopPairs } from "@workspace/api-client-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { LineChart, Line, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid } from 'recharts';
import { ArrowUpRight, ArrowDownRight, TrendingUp } from "lucide-react";
import { format } from "date-fns";

export default function Dashboard() {
  const { data: summary, isLoading: loadingSummary } = useGetMarketSummary();
  const { data: chartData, isLoading: loadingChart } = useGetPriceChart({ period: "24h" });
  const { data: topPairs, isLoading: loadingPairs } = useGetTopPairs();

  return (
    <Layout>
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Market Overview</h1>
          <p className="text-muted-foreground mt-1">Live market data and top Pi trading pairs.</p>
        </div>
      </div>

      {/* Summary Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard 
          title="Pi Price (USD)" 
          value={summary ? `$${summary.piPrice.toFixed(4)}` : null}
          change={summary?.piChange24h}
          loading={loadingSummary}
        />
        <StatCard 
          title="24h Volume" 
          value={summary ? `$${(summary.piVolume24h / 1000000).toFixed(2)}M` : null}
          loading={loadingSummary}
        />
        <StatCard 
          title="Market Cap" 
          value={summary ? `$${(summary.piMarketCap / 1000000).toFixed(2)}M` : null}
          loading={loadingSummary}
        />
        <StatCard 
          title="Total Trades (24h)" 
          value={summary ? summary.totalTrades24h.toLocaleString() : null}
          loading={loadingSummary}
        />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mt-6">
        {/* Chart */}
        <Card className="col-span-1 lg:col-span-2 border-border bg-card">
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-lg">
              <TrendingUp className="w-5 h-5 text-primary" />
              Pi Price Chart (24h)
            </CardTitle>
          </CardHeader>
          <CardContent>
            {loadingChart ? (
              <Skeleton className="w-full h-[300px] bg-secondary" />
            ) : (
              <div className="h-[300px] w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <LineChart data={chartData}>
                    <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" vertical={false} />
                    <XAxis 
                      dataKey="timestamp" 
                      stroke="hsl(var(--muted-foreground))"
                      fontSize={12}
                      tickFormatter={(val) => format(new Date(val), 'HH:mm')}
                      minTickGap={30}
                    />
                    <YAxis 
                      domain={['auto', 'auto']} 
                      stroke="hsl(var(--muted-foreground))"
                      fontSize={12}
                      tickFormatter={(val) => `$${val.toFixed(2)}`}
                      width={60}
                    />
                    <Tooltip 
                      contentStyle={{ backgroundColor: 'hsl(var(--popover))', borderColor: 'hsl(var(--border))', borderRadius: '4px' }}
                      itemStyle={{ color: 'hsl(var(--foreground))' }}
                      labelStyle={{ color: 'hsl(var(--muted-foreground))', marginBottom: '4px' }}
                      labelFormatter={(val) => format(new Date(val), 'MMM d, HH:mm')}
                      formatter={(val: number) => [`$${val.toFixed(4)}`, 'Price']}
                    />
                    <Line 
                      type="monotone" 
                      dataKey="price" 
                      stroke="hsl(var(--primary))" 
                      strokeWidth={2}
                      dot={false}
                      activeDot={{ r: 4, fill: 'hsl(var(--primary))' }}
                    />
                  </LineChart>
                </ResponsiveContainer>
              </div>
            )}
          </CardContent>
        </Card>

        {/* Top Pairs */}
        <Card className="col-span-1 border-border bg-card">
          <CardHeader>
            <CardTitle className="text-lg">Top Trading Pairs</CardTitle>
          </CardHeader>
          <CardContent>
            {loadingPairs ? (
              <div className="space-y-4">
                {[1,2,3,4].map(i => <Skeleton key={i} className="w-full h-12 bg-secondary" />)}
              </div>
            ) : (
              <div className="space-y-4">
                {topPairs?.map(pair => (
                  <div key={`${pair.baseSymbol}-${pair.quoteSymbol}`} className="flex items-center justify-between p-3 rounded-lg bg-secondary/30 hover:bg-secondary/60 transition-colors">
                    <div className="flex items-center gap-3">
                      <div className="font-mono font-bold">{pair.baseSymbol}/{pair.quoteSymbol}</div>
                    </div>
                    <div className="text-right">
                      <div className="font-mono text-sm">${pair.price.toFixed(4)}</div>
                      <div className={`text-xs flex items-center justify-end font-mono ${pair.change24h >= 0 ? 'text-success' : 'text-danger'}`}>
                        {pair.change24h >= 0 ? <ArrowUpRight className="w-3 h-3 mr-1" /> : <ArrowDownRight className="w-3 h-3 mr-1" />}
                        {Math.abs(pair.change24h).toFixed(2)}%
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </Layout>
  );
}

function StatCard({ title, value, change, loading }: { title: string, value: string | null, change?: number, loading: boolean }) {
  return (
    <Card className="border-border bg-card">
      <CardContent className="p-6">
        <p className="text-sm font-medium text-muted-foreground">{title}</p>
        {loading ? (
          <Skeleton className="h-8 w-24 mt-2 bg-secondary" />
        ) : (
          <div className="flex items-end justify-between mt-2">
            <h3 className="text-2xl font-bold font-mono">{value}</h3>
            {change !== undefined && (
              <span className={`flex items-center text-sm font-medium ${change >= 0 ? 'text-success' : 'text-danger'}`}>
                {change >= 0 ? <ArrowUpRight className="w-4 h-4 mr-1" /> : <ArrowDownRight className="w-4 h-4 mr-1" />}
                {Math.abs(change).toFixed(2)}%
              </span>
            )}
          </div>
        )}
      </CardContent>
    </Card>
  );
}
