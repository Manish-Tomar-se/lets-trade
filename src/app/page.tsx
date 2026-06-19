"use client";
import { useState } from "react";
import Link from "next/link";

const QUICK_TICKERS = ["AAPL", "MSFT", "TSLA", "NVDA", "GOOGL", "AMZN"];

export default function Home() {
  const [symbol, setSymbol] = useState("");
  const [stock, setStock] = useState<any>(null);
  const [loading, setLoading] = useState(false);
  const [searchedSymbol, setSearchedSymbol] = useState("");
  const [error, setError] = useState("");

  const fetchStock = async (tickerSymbol: string) => {
    const activeSymbol = tickerSymbol || symbol;
    if (!activeSymbol) return;

    setLoading(true);
    setError("");
    setStock(null);
    try {
      const res = await fetch(`/api/stock?symbol=${activeSymbol.toUpperCase()}`);
      const data = await res.json();
      if (data && data.c) {
        setStock(data);
        setSearchedSymbol(activeSymbol.toUpperCase());
      } else {
        setError("Stock symbol not found or rate limited. Please try again.");
      }
    } catch (err) {
      setError("Failed to fetch stock data.");
    } finally {
      setLoading(false);
    }
  };

  const handleChipClick = (ticker: string) => {
    setSymbol(ticker);
    fetchStock(ticker);
  };

  const isPositive = stock && stock.d >= 0;

  return (
    <main className="max-w-4xl mx-auto px-6 py-16 flex flex-col items-center justify-center min-h-[calc(100vh-80px)]">
      {/* Hero Header */}
      <div className="text-center mb-12 max-w-2xl">
        <h1 className="text-4xl md:text-5xl font-extrabold tracking-tight mb-4">
          Empower Your{" "}
          <span className="bg-gradient-to-r from-emerald-400 to-teal-300 bg-clip-text text-transparent">
            Trading Decisions
          </span>
        </h1>
        <p className="text-slate-400 text-base md:text-lg">
          Search real-time stock price quotes, analyze daily ranges, track market changes, and optimize your portfolio watchlist.
        </p>
      </div>

      {/* Search Input Container */}
      <div className="w-full max-w-md glass-card rounded-2xl p-6 mb-8 shadow-xl">
        <div className="flex gap-3 mb-4">
          <div className="relative flex-1">
            <span className="absolute inset-y-0 left-0 pl-3.5 flex items-center text-slate-500 text-lg">🔍</span>
            <input
              type="text"
              placeholder="Search ticker (e.g. AAPL, TSLA)"
              value={symbol}
              onChange={(e) => setSymbol(e.target.value)}
              onKeyDown={(e) => e.key === "Enter" && fetchStock("")}
              className="w-full pl-10 pr-4 py-3 rounded-xl bg-slate-950/50 text-white border border-slate-800 focus:outline-none focus:border-emerald-500 focus:ring-1 focus:ring-emerald-500/30 text-sm transition"
            />
          </div>
          <button
            onClick={() => fetchStock("")}
            disabled={loading}
            className="px-6 py-3 bg-gradient-to-r from-emerald-500 to-teal-500 hover:from-emerald-600 hover:to-teal-600 rounded-xl font-semibold text-sm transition shadow-[0_0_15px_rgba(16,185,129,0.3)] disabled:opacity-50 flex items-center justify-center min-w-[90px]"
          >
            {loading ? (
              <span className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin" />
            ) : (
              "Search"
            )}
          </button>
        </div>

        {/* Quick Tickers Chips */}
        <div className="flex flex-wrap items-center gap-2 mt-4">
          <span className="text-xs text-slate-500 font-medium mr-1">Popular:</span>
          {QUICK_TICKERS.map((ticker) => (
            <button
              key={ticker}
              onClick={() => handleChipClick(ticker)}
              className="text-xs px-3 py-1.5 rounded-lg bg-slate-900 hover:bg-slate-800 text-slate-300 hover:text-emerald-400 border border-slate-800 hover:border-slate-700 font-semibold transition"
            >
              {ticker}
            </button>
          ))}
        </div>
      </div>

      {/* Error Message */}
      {error && (
        <div className="bg-rose-500/10 border border-rose-500/20 text-rose-400 px-4 py-3 rounded-xl max-w-md w-full text-center text-sm mb-8">
          ⚠️ {error}
        </div>
      )}

      {/* Searched Stock Result Card */}
      {stock && stock.c && (
        <div className="w-full max-w-md glass-card rounded-2xl p-6 border-slate-800/80 shadow-2xl animate-fade-in">
          <div className="flex justify-between items-start mb-6">
            <div>
              <h2 className="text-2xl font-bold tracking-tight text-white">{searchedSymbol}</h2>
              <p className="text-xs text-slate-500 uppercase mt-0.5">Real-time Quote</p>
            </div>
            <span
              className={`text-sm font-bold px-3 py-1.5 rounded-xl flex items-center gap-1 ${
                isPositive
                  ? "bg-emerald-500/10 text-emerald-400 border border-emerald-500/20"
                  : "bg-rose-500/10 text-rose-400 border border-rose-500/20"
              }`}
            >
              {isPositive ? "▲" : "▼"} {Math.abs(stock.dp).toFixed(2)}%
            </span>
          </div>

          <div className="mb-6">
            <p className="text-slate-400 text-xs uppercase tracking-wider font-semibold mb-1">Current Price</p>
            <p className="text-4xl font-extrabold tracking-tight text-white">${stock.c.toFixed(2)}</p>
          </div>

          <div className="grid grid-cols-2 gap-4 text-sm mb-6 border-y border-slate-800/60 py-4">
            <div>
              <p className="text-slate-500 text-xs mb-1">High Price</p>
              <p className="font-semibold text-emerald-400">${stock.h.toFixed(2)}</p>
            </div>
            <div>
              <p className="text-slate-500 text-xs mb-1">Low Price</p>
              <p className="font-semibold text-rose-400">${stock.l.toFixed(2)}</p>
            </div>
            <div>
              <p className="text-slate-500 text-xs mb-1">Open Price</p>
              <p className="font-semibold text-slate-300">${stock.o.toFixed(2)}</p>
            </div>
            <div>
              <p className="text-slate-500 text-xs mb-1">Prev Close</p>
              <p className="font-semibold text-slate-300">${stock.pc.toFixed(2)}</p>
            </div>
          </div>

          <Link
            href={`/stock/${searchedSymbol}`}
            className="block w-full text-center py-3 bg-slate-900 hover:bg-slate-800 border border-slate-800 hover:border-slate-700 rounded-xl text-sm font-semibold transition text-emerald-400"
          >
            Analyze Live Chart & Profile →
          </Link>
        </div>
      )}
    </main>
  );
}