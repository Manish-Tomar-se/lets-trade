"use client";
import { createContext, useContext, useState, useEffect, useCallback, ReactNode } from "react";
import { useSession } from "next-auth/react";

interface WalletContextType {
  balance: number | null;
  loading: boolean;
  refreshWallet: () => void;
}

const WalletContext = createContext<WalletContextType>({
  balance: null,
  loading: true,
  refreshWallet: () => {},
});

export function WalletProvider({ children }: { children: ReactNode }) {
  const { data: session } = useSession();
  const [balance, setBalance] = useState<number | null>(null);
  const [loading, setLoading] = useState(true);

  const fetchWallet = useCallback(async () => {
    if (!session?.user?.email) {
      setLoading(false);
      return;
    }
    try {
      const res = await fetch(`/api/wallet?userId=${session.user.email}`);
      const data = await res.json();
      setBalance(data.balance);
    } catch (err) {
      console.error("Wallet fetch error:", err);
    } finally {
      setLoading(false);
    }
  }, [session?.user?.email]);

  useEffect(() => {
    fetchWallet();
  }, [fetchWallet]);

  return (
    <WalletContext.Provider value={{ balance, loading, refreshWallet: fetchWallet }}>
      {children}
    </WalletContext.Provider>
  );
}

export function useWalletContext() {
  return useContext(WalletContext);
}