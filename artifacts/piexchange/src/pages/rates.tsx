import { Layout } from "@/components/layout";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Shield, Lock, CheckCircle, Scale } from "lucide-react";

export default function RatesPage() {
  return (
    <Layout>
      <div className="mb-8">
        <h1 className="text-3xl font-bold tracking-tight">Platform Rules & Privacy Policy</h1>
        <p className="text-muted-foreground mt-1">
          Transparency, security, and full compliance with Pi Network Mainnet guidelines.
        </p>
      </div>

      <div className="grid gap-6 md:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-lg">
              <Scale className="h-5 w-5 text-pri…
