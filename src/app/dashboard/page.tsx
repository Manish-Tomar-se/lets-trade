"use client";
import { useState } from "react";
import Link from "next/link";
import { useStockData } from "@/hooks/useStockData";

const POPULAR_STOCKS = [
  "AAPL", "GOOGL", "MSFT", "TSLA", "AMZN", "META", "NVDA", "NFLX", "AMD", "INTC",
  "RELIANCE.NS", "TCS.NS", "INFY.NS", "HDFCBANK.NS", "WIPRO.NS"
];

interface StockData {
  c: number;
  d: number;
  dp: number;
  h: number;
  l: number;
  o: number;
  pc: number;
}

interface StockCardProps {
  symbol: string;
}

function StockCard({ symbol }: StockCardProps) {
  // Use the reusable useStockData hook to poll stock prices every 5 seconds automatically
  const { data, loading } = useStockData(symbol);

  // Loading Skeleton State
  if (loading) {
    return (
      <div className="glass-card rounded-2xl p-5 border border-slate-800/80 animate-pulse flex flex-col justify-between h-44">
        <div>
          <div className="flex justify-between items-center mb-4">
            <div className="h-6 w-16 bg-slate-800 rounded-lg" />
            <div className="h-6 w-20 bg-slate-800 rounded-full" />
          </div>
          <div className="h-8 w-28 bg-slate-800 rounded-lg mb-2" />
        </div>
        <div className="flex justify-between border-t border-slate-800/50 pt-3">
          <div className="h-4 w-12 bg-slate-800 rounded" />
          <div className="h-4 w-12 bg-slate-800 rounded" />
          <div className="h-4 w-12 bg-slate-800 rounded" />
        </div>
      </div>
    );
  }

  // Rate limited / Error state
  if (!data || !data.c) {
    return (
      <div className="glass-card rounded-2xl p-5 border border-slate-800/80 opacity-60 flex flex-col justify-between h-44">
        <div className="flex justify-between items-start">
          <div>
            <h2 className="text-lg font-bold text-white tracking-tight">{symbol}</h2>
            <p className="text-xs text-slate-500 uppercase mt-0.5">Market Data</p>
          </div>
          <span className="text-[10px] font-bold px-2.5 py-1 rounded-full bg-slate-950 text-slate-500 border border-slate-800">
            OFFLINE
          </span>
        </div>
        <div>
          <p className="text-slate-400 text-xs mt-2">Finnhub API rate limit reached</p>
        </div>
      </div>
    );
  }

  const isPositive = data.d >= 0;

  return (
    <Link href={`/stock/${symbol}`} className="block">
      <div className={`glass-card rounded-2xl p-5 border border-slate-800/80 hover:scale-[1.02] active:scale-[0.99] transition duration-300 flex flex-col justify-between h-44 ${
        isPositive 
          ? "hover:border-emerald-500/30 hover:shadow-[0_8px_30px_rgb(16_185_129_/_0.04)]" 
          : "hover:border-rose-500/30 hover:shadow-[0_8px_30px_rgb(244_63_94_/_0.04)]"
      }`}>
        {/* Card Header */}
        <div>
          <div className="flex justify-between items-start mb-2">
            <div>
              <h2 className="text-lg font-bold text-white tracking-tight">{symbol}</h2>
              <p className="text-[10px] text-slate-500 uppercase tracking-wider">
                {symbol.endsWith(".NS") ? "NSE India" : "US Market"}
              </p>
            </div>
            <span className={`text-xs font-bold px-2.5 py-1 rounded-xl flex items-center gap-0.5 border ${
              isPositive 
                ? "bg-emerald-500/10 text-emerald-400 border-emerald-500/20" 
                : "bg-rose-500/10 text-rose-400 border-rose-500/20"
            }`}>
              {isPositive ? "▲" : "▼"} {Math.abs(data.dp).toFixed(2)}%
            </span>
          </div>

          {/* Current Price */}
          <p className="text-2xl font-extrabold tracking-tight text-white mb-2">
            ${data.c.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
          </p>
        </div>

        {/* Card Stats Grid */}
        <div className="flex justify-between text-xs border-t border-slate-800/60 pt-3">
          <span className="text-slate-500">
            Open: <span className="font-semibold text-slate-300">${data.o.toFixed(2)}</span>
          </span>
          <span className="text-slate-500">
            High: <span className="font-semibold text-emerald-400">${data.h.toFixed(2)}</span>
          </span>
          <span className="text-slate-500">
            Low: <span className="font-semibold text-rose-400">${data.l.toFixed(2)}</span>
          </span>
        </div>
      </div>
    </Link>
  );
}

export default function Dashboard() {
  const [activeTab, setActiveTab] = useState<"ALL" | "US" | "IN">("ALL");

  const filteredStocks = POPULAR_STOCKS.filter((symbol) => {
    if (activeTab === "US") return !symbol.endsWith(".NS");
    if (activeTab === "IN") return symbol.endsWith(".NS");
    return true;
  });

  return (
    <main className="max-w-6xl mx-auto px-6 py-12">
      {/* Title Header */}
      <div className="flex flex-col md:flex-row md:items-end justify-between mb-8 gap-4">
        <div>
          <h1 className="text-3xl font-extrabold tracking-tight text-white mb-1">📊 Market Dashboard</h1>
          <p className="text-slate-400 text-sm">Real-time snapshots of popular indices and equities.</p>
        </div>

        {/* Tab Filters */}
        <div className="flex p-1 bg-slate-950 border border-slate-800 rounded-xl max-w-xs self-start md:self-auto">
          {(["ALL", "US", "IN"] as const).map((tab) => (
            <button
              key={tab}
              onClick={() => setActiveTab(tab)}
              className={`flex-1 px-4 py-2 text-xs font-semibold rounded-lg transition duration-200 ${
                activeTab === tab
                  ? "bg-slate-900 text-emerald-400 border border-slate-800 shadow-sm"
                  : "text-slate-400 hover:text-slate-200"
              }`}
            >
              {tab === "ALL" ? "All Markets" : tab === "US" ? "US Stocks" : "Indian Stocks"}
            </button>
          ))}
        </div>
      </div>

      {/* Stocks Cards Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
        {filteredStocks.map((symbol) => (
          <StockCard key={symbol} symbol={symbol} />
        ))}
      </div>
    </main>
  );
}