"use client";
import { useEffect, useState } from "react";
import { useSession } from "next-auth/react";
import { useWalletContext } from "@/context/WalletContext";

interface HoldingItem {
  _id: string;
  symbol: string;
  quantity: number;
  avgBuyPrice: number;
}

interface StockPrice {
  c: number;
}

export default function PortfolioPage() {
  const { data: session } = useSession();
  const { refreshWallet } = useWalletContext();
  const [portfolio, setPortfolio] = useState<HoldingItem[]>([]);
  const [prices, setPrices] = useState<Record<string, number>>({});
  const [loading, setLoading] = useState(true);

  // Sell modal state
  const [sellTarget, setSellTarget] = useState<HoldingItem | null>(null);
  const [sellQuantity, setSellQuantity] = useState<number>(1);
  const [selling, setSelling] = useState(false);
  const [sellMessage, setSellMessage] = useState("");

  useEffect(() => {
    if (session?.user?.email) {
      fetchPortfolio();
    } else {
      setLoading(false);
    }
  }, [session?.user?.email]);

  const fetchPortfolio = async () => {
    try {
      const res = await fetch(`/api/holdings?userId=${session?.user?.email}`);
      const data = await res.json();
      if (Array.isArray(data)) {
        setPortfolio(data);
        setLoading(false);

        data.forEach(async (item: HoldingItem) => {
          const resPrice = await fetch(`/api/stock?symbol=${item.symbol}`);
          const price: StockPrice = await resPrice.json();
          if (price && price.c) {
            setPrices((prev) => ({ ...prev, [item.symbol]: price.c }));
          }
        });
      } else {
        setLoading(false);
      }
    } catch (err) {
      setLoading(false);
    }
  };

  const openSellModal = (item: HoldingItem) => {
    setSellTarget(item);
    setSellQuantity(1);
    setSellMessage("");
  };

  const closeSellModal = () => {
    setSellTarget(null);
    setSellMessage("");
  };

  const confirmSell = async () => {
    if (!sellTarget || !session?.user?.email) return;

    const currentPrice = prices[sellTarget.symbol] || sellTarget.avgBuyPrice;

    if (sellQuantity > sellTarget.quantity) {
      setSellMessage(`You only hold ${sellTarget.quantity} shares.`);
      return;
    }

    setSelling(true);
    setSellMessage("");

    try {
      const res = await fetch("/api/trade/sell", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          userId: session.user.email,
          symbol: sellTarget.symbol,
          quantity: sellQuantity,
          price: currentPrice,
        }),
      });
      const data = await res.json();

      if (data.error) {
        setSellMessage(data.error);
      } else {
        setSellMessage("Sold successfully!");
        refreshWallet();
        await fetchPortfolio();
        setTimeout(() => closeSellModal(), 800);
      }
    } catch (err) {
      setSellMessage("Something went wrong");
    } finally {
      setSelling(false);
    }
  };

  const totalInvested = portfolio.reduce((sum, item) => sum + item.avgBuyPrice * item.quantity, 0);
  const totalCurrent = portfolio.reduce((sum, item) => sum + (prices[item.symbol] || item.avgBuyPrice) * item.quantity, 0);
  const totalPnL = totalCurrent - totalInvested;
  const totalPnLPercent = totalInvested > 0 ? (totalPnL / totalInvested) * 100 : 0;
  const isPnlPositive = totalPnL >= 0;

  if (!session) {
    return (
      <main className="max-w-5xl mx-auto px-6 py-16 text-center">
        <p className="text-slate-400 text-sm">Log in to view your portfolio holdings.</p>
      </main>
    );
  }

  return (
    <main className="max-w-5xl mx-auto px-6 py-12 animate-fade-in">
      {/* Page Header */}
      <div className="mb-10">
        <h1 className="text-3xl font-extrabold tracking-tight text-white flex items-center gap-2 mb-1">
          💼 Portfolio Holdings
        </h1>
        <p className="text-slate-400 text-sm">Holdings built from your paper trades.</p>
      </div>

      {/* Summary Cards Grid */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-10">
        <div className="glass-card rounded-2xl p-6 border-slate-800/80 shadow-md">
          <p className="text-slate-500 text-xs font-semibold uppercase tracking-wider mb-2">Total Invested</p>
          <p className="text-3xl font-extrabold tracking-tight text-white">
            ${totalInvested.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
          </p>
          <div className="h-1 w-12 bg-indigo-500/50 rounded-full mt-4" />
        </div>

        <div className="glass-card rounded-2xl p-6 border-slate-800/80 shadow-md">
          <p className="text-slate-500 text-xs font-semibold uppercase tracking-wider mb-2">Current Value</p>
          <p className="text-3xl font-extrabold tracking-tight text-white">
            ${totalCurrent.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
          </p>
          <div className="h-1 w-12 bg-emerald-500/50 rounded-full mt-4" />
        </div>

        <div className={`glass-card rounded-2xl p-6 shadow-md border ${
          isPnlPositive
            ? "border-emerald-500/20 hover:border-emerald-500/30"
            : "border-rose-500/20 hover:border-rose-500/30"
        }`}>
          <p className="text-slate-500 text-xs font-semibold uppercase tracking-wider mb-2">Total Profit / Loss</p>
          <p className={`text-3xl font-extrabold tracking-tight ${isPnlPositive ? "text-emerald-400" : "text-rose-400"}`}>
            {isPnlPositive ? "+" : ""}${totalPnL.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
          </p>
          <span className={`text-xs font-bold px-2 py-0.5 rounded-full inline-block mt-3 border ${
            isPnlPositive
              ? "bg-emerald-500/10 text-emerald-400 border-emerald-500/20"
              : "bg-rose-500/10 text-rose-400 border-rose-500/20"
          }`}>
            {isPnlPositive ? "▲" : "▼"} {Math.abs(totalPnLPercent).toFixed(2)}%
          </span>
        </div>
      </div>

      {/* Holdings Listing */}
      {loading ? (
        <div className="space-y-3 animate-pulse">
          <div className="h-10 bg-slate-800/50 rounded-xl" />
          {[1, 2, 3].map((i) => (
            <div key={i} className="h-16 bg-slate-800/30 rounded-xl" />
          ))}
        </div>
      ) : portfolio.length === 0 ? (
        <div className="glass-card rounded-2xl p-10 py-16 text-center border-slate-850/80 max-w-md mx-auto shadow-md">
          <div className="text-4xl mb-4">📭</div>
          <h3 className="text-lg font-bold text-white mb-2">No holdings yet</h3>
          <p className="text-slate-400 text-xs max-w-xs mx-auto">
            Buy a stock from its detail page to see it show up here.
          </p>
        </div>
      ) : (
        <div className="glass-card rounded-2xl border-slate-800/80 shadow-xl overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full border-collapse">
              <thead>
                <tr className="bg-slate-950/70 border-b border-slate-800 text-slate-400 text-2xs uppercase tracking-wider font-bold">
                  <th className="text-left px-6 py-4">Asset Symbol</th>
                  <th className="text-right px-6 py-4">Quantity</th>
                  <th className="text-right px-6 py-4">Average Buy Price</th>
                  <th className="text-right px-6 py-4">Current Price</th>
                  <th className="text-right px-6 py-4">Total Profit & Loss</th>
                  <th className="text-center px-6 py-4">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800/60">
                {portfolio.map((item) => {
                  const current = prices[item.symbol] || item.avgBuyPrice;
                  const pnl = (current - item.avgBuyPrice) * item.quantity;
                  const pnlPercent = ((current - item.avgBuyPrice) / item.avgBuyPrice) * 100;
                  const isPositive = pnl >= 0;

                  return (
                    <tr key={item._id} className="hover:bg-slate-900/20 transition duration-150 text-sm">
                      <td className="px-6 py-4 font-bold text-white tracking-tight">{item.symbol}</td>
                      <td className="px-6 py-4 text-right font-medium text-slate-200">{item.quantity}</td>
                      <td className="px-6 py-4 text-right text-slate-300">
                        ${item.avgBuyPrice.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                      </td>
                      <td className="px-6 py-4 text-right text-slate-300">
                        ${current.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                      </td>
                      <td className={`px-6 py-4 text-right font-bold ${isPositive ? "text-emerald-400" : "text-rose-400"}`}>
                        <span className="flex items-center justify-end gap-1">
                          {isPositive ? "+" : ""}${pnl.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                          <span className="text-2xs font-medium opacity-80">({pnlPercent.toFixed(2)}%)</span>
                        </span>
                      </td>
                      <td className="px-6 py-4 text-center">
                        <button
                          onClick={() => openSellModal(item)}
                          className="px-3 py-1.5 bg-rose-500/10 hover:bg-rose-500 text-rose-450 hover:text-white border border-rose-500/20 rounded-lg text-xs font-semibold transition cursor-pointer"
                        >
                          Sell
                        </button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Sell Modal */}
      {sellTarget && (
        <div className="fixed inset-0 bg-black/60 flex items-center justify-center z-50 px-4">
          <div className="glass-card rounded-2xl p-6 border-slate-800/80 shadow-2xl max-w-sm w-full">
            <h3 className="text-lg font-bold text-white mb-1">Sell {sellTarget.symbol}</h3>
            <p className="text-xs text-slate-400 mb-4">
              You hold {sellTarget.quantity} shares at ${(prices[sellTarget.symbol] || sellTarget.avgBuyPrice).toFixed(2)} current price
            </p>

            <label className="text-xs text-slate-500 font-medium mb-1 block">Quantity to sell</label>
            <input
              type="number"
              min={1}
              max={sellTarget.quantity}
              value={sellQuantity}
              onChange={(e) => setSellQuantity(Math.max(1, Math.min(sellTarget.quantity, Number(e.target.value))))}
              className="w-full bg-slate-900/40 border border-slate-800 rounded-xl px-3 py-2 text-sm text-slate-200 mb-3 focus:outline-none focus:border-emerald-500/40"
            />

            <div className="flex justify-between text-sm text-slate-400 mb-4">
              <span>Total Value</span>
              <span className="font-bold text-slate-200">
                ${(sellQuantity * (prices[sellTarget.symbol] || sellTarget.avgBuyPrice)).toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
              </span>
            </div>

            {sellMessage && (
              <p className={`text-xs font-medium mb-3 text-center ${sellMessage.includes("success") ? "text-emerald-400" : "text-rose-400"}`}>
                {sellMessage}
              </p>
            )}

            <div className="flex gap-3">
              <button
                onClick={closeSellModal}
                className="flex-1 py-2.5 rounded-xl font-bold text-xs bg-slate-800 text-slate-300 hover:bg-slate-700 transition"
              >
                Cancel
              </button>
              <button
                onClick={confirmSell}
                disabled={selling}
                className="flex-1 py-2.5 rounded-xl font-bold text-xs bg-rose-500 hover:bg-rose-600 text-white transition disabled:opacity-50"
              >
                {selling ? "Selling..." : "Confirm Sell"}
              </button>
            </div>
          </div>
        </div>
      )}
    </main>
  );
}