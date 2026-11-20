import { Layout } from "@/components/layout";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { usePiAuth } from "@/lib/pi-auth";
import { AlertTriangle, CheckCircle2, LoaderCircle, UserRound } from "lucide-react";

export default function WalletPage() {
  const {
    user,
    sdkStatus,
    isSigningIn,
    signIn,
    authError,
    incompletePayment,
  } = usePiAuth();

  const sdkMessage =
    sdkStatus === "initializing"
      ? "Connecting to the Pi SDK…"
      : sdkStatus === "unavailable"
        ? "The Pi SDK could not be loaded. Check your connection and reload the app."
        : sdkStatus === "error"
          ? "The Pi SDK could not be initialized."
          : "Sign in through Pi Browser or the configured Pi Sandbox to view your account.";

  return (
    <Layout>
      <div className="mb-8">
        <h1 className="text-3xl font-bold tracking-tight">Pi Account</h1>
        <p className="mt-1 text-muted-foreground">
          View the Pi Network account connected to PiEXChange.
        </p>
      </div>

      {incompletePayment && (
        <div
          role="alert"
          className="mb-6 flex gap-3 rounded-lg border border-destructive/40 bg-destructive/10 p-4 text-sm"
        >
          <AlertTriangle className="mt-0.5 h-5 w-5 shrink-0 text-destructive" />
          <div>
            <p className="font-semibold">An incomplete Pi payment was found.</p>
            <p className="mt-1 text-muted-foreground">
              {incompletePayment.identifier
                ? `Payment reference: ${incompletePayment.identifier}. `
                : ""}
              This app does not yet have a payment-completion service, so no payment was changed.
            </p>
          </div>
        </div>
      )}

      <Card className="border-border bg-card">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <UserRound className="h-5 w-5 text-primary" />
            Pi Network account
          </CardTitle>
          <CardDescription>
            Your account details come from the Pi SDK. No simulated coin balances are shown here.
          </CardDescription>
        </CardHeader>
        <CardContent>
          {user ? (
            <div className="space-y-6">
              <div className="grid gap-4 sm:grid-cols-2">
                <div className="rounded-lg border border-border bg-secondary/40 p-5">
                  <p className="text-sm text-muted-foreground">Pi username</p>
                  <p className="mt-2 break-all text-2xl font-semibold">@{user.username}</p>
                </div>
                <div className="rounded-lg border border-border bg-secondary/40 p-5">
                  <p className="text-sm text-muted-foreground">Pi app user ID</p>
                  <p className="mt-2 break-all font-mono text-sm">{user.uid}</p>
                </div>
              </div>
              <div className="flex items-center gap-2 text-sm text-success">
                <CheckCircle2 className="h-4 w-4" />
                Connected to Pi in sandbox mode
              </div>
            </div>
          ) : (
            <div className="flex flex-col items-start gap-4 rounded-lg border border-dashed border-border bg-secondary/20 p-6">
              <div>
                <p className="font-medium">No Pi account connected</p>
                <p className="mt-1 text-sm text-muted-foreground">{sdkMessage}</p>
              </div>
              <Button
                onClick={() => void signIn()}
                disabled={sdkStatus !== "ready" || isSigningIn}
                className="min-w-40"
              >
                {isSigningIn ? (
                  <>
                    <LoaderCircle className="h-4 w-4 animate-spin" />
                    Connecting...
                  </>
                ) : (
                  "Sign in with Pi"
                )}
              </Button>
              {authError && (
                <p role="alert" className="text-sm text-destructive">
                  {authError}
                </p>
              )}
            </div>
          )}
        </CardContent>
      </Card>
    </Layout>
  );
}
