import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";
import { toast } from "@/hooks/use-toast";

export type PiUser = {
  uid: string;
  username: string;
};

type PiPayment = {
  identifier?: string;
};

type PiAuthResult = {
  user: PiUser;
  accessToken: string;
};

type PiSdk = {
  init: (options: { version: string; sandbox: boolean }) => void;
  authenticate: (
    scopes: string[],
    onIncompletePaymentFound: (payment: PiPayment) => void,
  ) => Promise<PiAuthResult>;
};

declare global {
  interface Window {
    Pi?: PiSdk;
  }
}

export type PiSdkStatus = "initializing" | "ready" | "unavailable" | "error";

type PiAuthContextValue = {
  user: PiUser | null;
  sdkStatus: PiSdkStatus;
  isSigningIn: boolean;
  authError: string | null;
  incompletePayment: PiPayment | null;
  signIn: () => Promise<void>;
};

const PiAuthContext = createContext<PiAuthContextValue | null>(null);

export function PiAuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<PiUser | null>(null);
  const [sdkStatus, setSdkStatus] = useState<PiSdkStatus>("initializing");
  const [isSigningIn, setIsSigningIn] = useState(false);
  const [authError, setAuthError] = useState<string | null>(null);
  const [incompletePayment, setIncompletePayment] = useState<PiPayment | null>(null);

  useEffect(() => {
    if (!window.Pi) {
      setSdkStatus("unavailable");
      return;
    }

    try {
      window.Pi.init({ version: "2.0", sandbox: true });
      setSdkStatus("ready");
    } catch {
      setSdkStatus("error");
    }
  }, []);

  const onIncompletePaymentFound = useCallback((payment: PiPayment) => {
    setIncompletePayment(payment);
    toast({
      title: "Incomplete Pi payment found",
      description:
        "This app does not yet have a payment-completion service. No payment was changed.",
      variant: "destructive",
    });
  }, []);

  const signIn = useCallback(async () => {
    setAuthError(null);

    const pi = window.Pi;
    if (!pi || sdkStatus !== "ready") {
      const message = "Pi SDK is not ready. Open the app in Pi Browser or Pi Sandbox and try again.";
      setAuthError(message);
      toast({
        title: "Pi sign-in is unavailable",
        description: message,
        variant: "destructive",
      });
      return;
    }

    setIsSigningIn(true);
    try {
      const result = await pi.authenticate(
        ["username", "payments"],
        onIncompletePaymentFound,
      );
      if (!result.user?.username || !result.user?.uid) {
        throw new Error("Pi did not return the account details needed to sign in.");
      }

      // The access token is deliberately not stored or exposed to the UI.
      setUser({ uid: result.user.uid, username: result.user.username });
    } catch (error) {
      const message =
        error instanceof Error
          ? error.message
          : "Pi sign-in was cancelled or could not be completed.";
      setAuthError(message);
      toast({
        title: "Pi sign-in failed",
        description: message,
        variant: "destructive",
      });
    } finally {
      setIsSigningIn(false);
    }
  }, [onIncompletePaymentFound, sdkStatus]);

  const value = useMemo(
    () => ({
      user,
      sdkStatus,
      isSigningIn,
      authError,
      incompletePayment,
      signIn,
    }),
    [user, sdkStatus, isSigningIn, authError, incompletePayment, signIn],
  );

  return <PiAuthContext.Provider value={value}>{children}</PiAuthContext.Provider>;
}

export function usePiAuth() {
  const context = useContext(PiAuthContext);
  if (!context) {
    throw new Error("usePiAuth must be used inside PiAuthProvider.");
  }
  return context;
}
