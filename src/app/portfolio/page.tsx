"use client";
import { useEffect, useState } from "react";

interface PortfolioItem {
  _id: string;
  symbol: string;
  buyPrice: number;
  quantity: number;
  buyDate: string;
}

interface StockPrice {
  c: number;
}

export default function PortfolioPage() {
  const [portfolio, setPortfolio] = useState<PortfolioItem[]>([]);
  const [prices, setPrices] = useState<Record<string, number>>({});
  const [loading, setLoading] = useState(true);
  const [symbol, setSymbol] = useState("");
  const [buyPrice, setBuyPrice] = useState("");
  const [quantity, setQuantity] = useState("");
  const [adding, setAdding] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    fetchPortfolio();
  }, []);

  const fetchPortfolio = async () => {
    try {
      const res = await fetch("/api/portfolio");
      const data = await res.json();
      if (Array.isArray(data)) {
        setPortfolio(data);
        setLoading(false);

        // Fetch price quotes in parallel
        data.forEach(async (item: PortfolioItem) => {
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

  const addStock = async () => {
    if (!symbol || !buyPrice || !quantity) return;
    setError("");
    setAdding(true);
    try {
      const res = await fetch("/api/portfolio", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          symbol: symbol.toUpperCase().trim(),
          buyPrice: parseFloat(buyPrice),
          quantity: parseInt(quantity),
        }),
      });
      const data = await res.json();
      if (data && !data.error) {
        setSymbol("");
        setBuyPrice("");
        setQuantity("");
        fetchPortfolio();
      } else {
        setError(data.error || "Failed to add transaction. Try again.");
      }
    } catch (err) {
      setError("An error occurred while adding the asset.");
    } finally {
      setAdding(false);
    }
  };

  const removeStock = async (id: string) => {
    try {
      await fetch("/api/portfolio", {
        method: "DELETE",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id }),
      });
      setPortfolio((prev) => prev.filter((item) => item._id !== id));
    } catch (err) {
      console.error(err);
    }
  };

  const totalInvested = portfolio.reduce((sum, item) => sum + item.buyPrice * item.quantity, 0);
  const totalCurrent = portfolio.reduce((sum, item) => sum + (prices[item.symbol] || item.buyPrice) * item.quantity, 0);
  const totalPnL = totalCurrent - totalInvested;
  const totalPnLPercent = totalInvested > 0 ? (totalPnL / totalInvested) * 100 : 0;
  const isPnlPositive = totalPnL >= 0;

  return (
    <main className="max-w-5xl mx-auto px-6 py-12 animate-fade-in">
      {/* Page Header */}
      <div className="mb-10">
        <h1 className="text-3xl font-extrabold tracking-tight text-white flex items-center gap-2 mb-1">
          💼 Portfolio Holdings
        </h1>
        <p className="text-slate-400 text-sm">Review, evaluate, and track purchase histories for your asset allocations.</p>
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

      {/* Add Stock Form */}
      <div className="glass-card rounded-2xl p-6 border-slate-800/80 shadow-lg mb-10">
        <h2 className="text-lg font-bold text-white tracking-tight mb-4 flex items-center gap-1.5">
          <span>➕</span> Add New Holdings Transaction
        </h2>
        {error && (
          <div className="bg-rose-500/10 border border-rose-500/20 text-rose-400 px-4 py-2.5 rounded-xl text-xs mb-4">
            ⚠️ {error}
          </div>
        )}
        <div className="flex flex-col sm:flex-row gap-3">
          <div className="flex-1 min-w-[150px]">
            <input
              type="text"
              placeholder="Symbol (e.g. AAPL)"
              value={symbol}
              onChange={(e) => setSymbol(e.target.value)}
              className="w-full px-4 py-3 rounded-xl bg-slate-950/50 text-white border border-slate-800 focus:outline-none focus:border-emerald-500 focus:ring-1 focus:ring-emerald-500/20 text-sm transition"
            />
          </div>
          <div className="w-full sm:w-40">
            <input
              type="number"
              placeholder="Buy Price"
              value={buyPrice}
              onChange={(e) => setBuyPrice(e.target.value)}
              className="w-full px-4 py-3 rounded-xl bg-slate-950/50 text-white border border-slate-800 focus:outline-none focus:border-emerald-500 focus:ring-1 focus:ring-emerald-500/20 text-sm transition"
            />
          </div>
          <div className="w-full sm:w-32">
            <input
              type="number"
              placeholder="Quantity"
              value={quantity}
              onChange={(e) => setQuantity(e.target.value)}
              className="w-full px-4 py-3 rounded-xl bg-slate-950/50 text-white border border-slate-800 focus:outline-none focus:border-emerald-500 focus:ring-1 focus:ring-emerald-500/20 text-sm transition"
            />
          </div>
          <button
            onClick={addStock}
            disabled={adding}
            className="px-6 py-3 bg-gradient-to-r from-emerald-500 to-teal-500 hover:from-emerald-600 hover:to-teal-600 rounded-xl font-bold text-sm text-white shadow-md shadow-emerald-950/20 transition disabled:opacity-50 flex items-center justify-center min-w-[80px] cursor-pointer"
          >
            {adding ? <span className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" /> : "Add Asset"}
          </button>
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
        /* Empty State */
        <div className="glass-card rounded-2xl p-10 py-16 text-center border-slate-850/80 max-w-md mx-auto shadow-md">
          <div className="text-4xl mb-4">📭</div>
          <h3 className="text-lg font-bold text-white mb-2">No assets in portfolio</h3>
          <p className="text-slate-400 text-xs max-w-xs mx-auto">
            Input asset purchase quotes in the fields above to monitor profit, loss, and holdings valuations.
          </p>
        </div>
      ) : (
        /* Holdings Table */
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
                  const current = prices[item.symbol] || item.buyPrice;
                  const pnl = (current - item.buyPrice) * item.quantity;
                  const pnlPercent = ((current - item.buyPrice) / item.buyPrice) * 100;
                  const isPositive = pnl >= 0;

                  return (
                    <tr key={item._id} className="hover:bg-slate-900/20 transition duration-150 text-sm">
                      <td className="px-6 py-4 font-bold text-white tracking-tight">{item.symbol}</td>
                      <td className="px-6 py-4 text-right font-medium text-slate-200">{item.quantity}</td>
                      <td className="px-6 py-4 text-right text-slate-300">
                        ${item.buyPrice.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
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
                          onClick={() => removeStock(item._id)}
                          className="px-3 py-1.5 bg-rose-500/10 hover:bg-rose-500 text-rose-450 hover:text-white border border-rose-500/20 rounded-lg text-xs font-semibold transition cursor-pointer"
                        >
                          Remove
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
    </main>
  );
}