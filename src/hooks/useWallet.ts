// hooks/useWallet.ts
"use client";
import { useEffect, useState } from "react";
import { useSession } from "next-auth/react";

export function useWallet() {
  const { data: session } = useSession();
  const [balance, setBalance] = useState<number | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!session?.user?.email) {
      setLoading(false);
      return;
    }

    const fetchWallet = async () => {
      try {
        const res = await fetch(`/api/wallet?userId=${session.user?.email}`);
        const data = await res.json();
        setBalance(data.balance);
      } catch (err) {
        console.error("Wallet fetch error:", err);
      } finally {
        setLoading(false);
      }
    };

    fetchWallet();
  }, [session?.user?.email]);

  return { balance, loading };
}