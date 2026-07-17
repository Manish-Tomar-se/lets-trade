"use client";
import { useState } from "react";
import { useWalletContext } from "@/context/WalletContext";



interface TradePanelProps {
  symbol: string;
  currentPrice: number;
  userId: string;
  walletBalance: number;
}

type TradeAction = "BUY" | "SELL";

export default function TradePanel({ symbol, currentPrice, userId, walletBalance }: TradePanelProps) {
  const [quantity, setQuantity] = useState<number>(1);
  const [action, setAction] = useState<TradeAction>("BUY");
  const [loading, setLoading] = useState<boolean>(false);
  const [message, setMessage] = useState<string>("");
  const { refreshWallet } = useWalletContext();

  const handleTrade = async () => {
    if (!userId) {
      setMessage("Please log in to trade.");
      return;
    }

    setLoading(true);
    setMessage("");
    const endpoint = action === "BUY" ? "/api/trade/buy" : "/api/trade/sell";

    try {
      const res = await fetch(endpoint, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ userId, symbol, quantity, price: currentPrice }),
      });
      const data: { error?: string; success?: boolean; newBalance?: number } = await res.json();
      setMessage(data.error || `${action} successful!`);
      if (!data.error) {
        refreshWallet();
      }
    } catch (err) {
      setMessage("Something went wrong");
    } finally {
      setLoading(false);
    }
    
  };

  return (
    <div className="glass-card rounded-2xl p-6 border-slate-800/80 shadow-lg flex flex-col justify-between">
      <div>
        <p className="text-slate-500 text-2xs uppercase tracking-wider font-bold mb-1">Paper Trade</p>
        <p className="text-sm text-slate-400 mb-4">
          Wallet Balance:{" "}
          <span className="font-bold text-emerald-400">
            ${walletBalance.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
          </span>
        </p>

        <div className="flex gap-2 mb-4">
          <button
            onClick={() => setAction("BUY")}
            className={`flex-1 py-2 rounded-xl font-bold text-xs transition ${
              action === "BUY"
                ? "bg-emerald-500 text-white shadow-md shadow-emerald-950/20"
                : "bg-slate-900/40 text-slate-400 border border-slate-800"
            }`}
          >
            Buy
          </button>
          <button
            onClick={() => setAction("SELL")}
            className={`flex-1 py-2 rounded-xl font-bold text-xs transition ${
              action === "SELL"
                ? "bg-rose-500 text-white shadow-md shadow-rose-950/20"
                : "bg-slate-900/40 text-slate-400 border border-slate-800"
            }`}
          >
            Sell
          </button>
        </div>

        <label className="text-xs text-slate-500 font-medium mb-1 block">Quantity</label>
        <input
          type="number"
          min={1}
          value={quantity}
          onChange={(e) => setQuantity(Math.max(1, Number(e.target.value)))}
          className="w-full bg-slate-900/40 border border-slate-800 rounded-xl px-3 py-2 text-sm text-slate-200 mb-3 focus:outline-none focus:border-emerald-500/40"
        />

        <div className="flex justify-between text-sm text-slate-400 mb-4">
          <span>Total</span>
          <span className="font-bold text-slate-200">
            ${(quantity * currentPrice).toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
          </span>
        </div>
      </div>

      <div>
        <button
          onClick={handleTrade}
          disabled={loading}
          className={`w-full py-2.5 rounded-xl font-bold text-xs transition ${
            action === "BUY"
              ? "bg-emerald-500 hover:bg-emerald-600 text-white"
              : "bg-rose-500 hover:bg-rose-600 text-white"
          } disabled:opacity-50`}
        >
          {loading ? "Processing..." : `Confirm ${action}`}
        </button>
        {message && (
          <p className={`text-xs font-medium mt-2 text-center ${message.includes("successful") ? "text-emerald-400" : "text-rose-400"}`}>
            {message}
          </p>
        )}
      </div>
    </div>
  );
}