import { Layout } from "@/components/layout";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";

export default function TradePage() {
  return (
    <Layout>
      <h1 className="text-3xl font-bold mb-4">Service & Goods Exchange</h1>
      <div className="grid gap-4 md:grid-cols-2">
        <Card>
          <CardHeader><CardTitle>UI/UX App Design (15 Pi)</CardTitle></CardHeader>
          <CardContent><Button>Exchange with Pi</Button></CardContent>
        </Card>
        <Card>
          <CardHeader><CardTitle>Pi SDK Integration (45 Pi)</CardTitle></CardHeader>
          <CardContent><Button>Exchange with Pi</Button></CardContent>
        </Card>
      </div>
    </Layout>
  );
}
