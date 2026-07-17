"use client";
import { useSession } from "next-auth/react";
import { useWalletContext } from "@/context/WalletContext";

export default function WalletBalance() {
  const { data: session } = useSession();
  const { balance, loading } = useWalletContext();

  if (!session) return null;

  return (
    <div className="flex items-center gap-2 bg-emerald-500/10 border border-emerald-500/20 px-3 py-1.5 rounded-full">
      <span className="text-emerald-400 text-sm">💰</span>
      <span className="text-sm font-semibold text-emerald-400">
        {loading ? "..." : `$${balance?.toLocaleString()}`}
      </span>
    </div>
  );
}