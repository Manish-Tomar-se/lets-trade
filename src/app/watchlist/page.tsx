"use client";
import { useEffect, useState } from "react";
import Link from "next/link";

interface WatchlistItem {
  _id: string;
  symbol: string;
  addedAt: string;
}

interface StockPrice {
  c: number;
  d: number;
  dp: number;
}

export default function WatchlistPage() {
  const [watchlist, setWatchlist] = useState<WatchlistItem[]>([]);
  const [prices, setPrices] = useState<Record<string, StockPrice>>({});
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchWatchlist();
  }, []);

  const fetchWatchlist = async () => {
    try {
      const res = await fetch("/api/watchlist");
      const data = await res.json();
      if (Array.isArray(data)) {
        setWatchlist(data);
        setLoading(false);

        // Fetch prices in parallel
        data.forEach(async (item: WatchlistItem) => {
          const resPrice = await fetch(`/api/stock?symbol=${item.symbol}`);
          const price = await resPrice.json();
          if (price && price.c) {
            setPrices((prev) => ({ ...prev, [item.symbol]: price }));
          }
        });
      } else {
        setLoading(false);
      }
    } catch (err) {
      setLoading(false);
    }
  };

  const removeFromWatchlist = async (symbol: string) => {
    try {
      await fetch("/api/watchlist", {
        method: "DELETE",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ symbol }),
      });
      setWatchlist((prev) => prev.filter((item) => item.symbol !== symbol));
    } catch (err) {
      console.error(err);
    }
  };

  if (loading) {
    return (
      <main className="max-w-4xl mx-auto px-6 py-12">
        <div className="mb-8 animate-pulse">
          <div className="h-8 w-44 bg-slate-800 rounded-lg mb-2" />
          <div className="h-4 w-60 bg-slate-800 rounded-lg" />
        </div>
        <div className="space-y-4">
          {[1, 2, 3].map((i) => (
            <div key={i} className="h-24 glass-card rounded-2xl border border-slate-800/80 animate-pulse" />
          ))}
        </div>
      </main>
    );
  }

  return (
    <main className="max-w-4xl mx-auto px-6 py-12">
      {/* Page Header */}
      <div className="mb-10">
        <h1 className="text-3xl font-extrabold tracking-tight text-white flex items-center gap-2 mb-1">
          <span className="text-yellow-400">★</span> My Watchlist
        </h1>
        <p className="text-slate-400 text-sm">Monitor real-time performance of your saved assets.</p>
      </div>

      {watchlist.length === 0 ? (
        /* Empty State */
        <div className="glass-card rounded-3xl p-10 py-16 text-center border-slate-850/80 max-w-xl mx-auto shadow-xl">
          <div className="text-5xl mb-4 animate-bounce">📭</div>
          <h3 className="text-xl font-bold text-white mb-2">Your watchlist is empty</h3>
          <p className="text-slate-400 text-sm max-w-sm mx-auto mb-8">
            Add assets to your watchlist from stock pages or query search results to see daily gains and losses here.
          </p>
          <Link
            href="/dashboard"
            className="inline-block px-6 py-3 bg-gradient-to-r from-emerald-500 to-teal-500 hover:from-emerald-600 hover:to-teal-600 rounded-xl text-white text-sm font-semibold transition shadow-[0_0_15px_rgba(16,185,129,0.2)]"
          >
            Browse Popular Stocks
          </Link>
        </div>
      ) : (
        /* Watchlist list */
        <div className="space-y-4">
          {watchlist.map((item) => {
            const price = prices[item.symbol];
            const isPositive = price && price.d >= 0;

            return (
              <div
                key={item._id}
                className={`glass-card rounded-2xl p-5 border border-slate-800/80 hover:scale-[1.01] active:scale-[0.995] transition duration-350 flex items-center justify-between gap-4 ${
                  price
                    ? isPositive
                      ? "hover:border-emerald-500/30"
                      : "hover:border-rose-500/30"
                    : ""
                }`}
              >
                {/* Asset Label */}
                <Link href={`/stock/${item.symbol}`} className="flex items-center justify-between flex-1 group">
                  <div className="flex flex-col">
                    <h2 className="text-lg font-bold text-white group-hover:text-emerald-400 transition tracking-tight">
                      {item.symbol}
                    </h2>
                    <span className="text-[10px] text-slate-500 font-medium">
                      Added {new Date(item.addedAt).toLocaleDateString(undefined, { month: "short", day: "numeric", year: "numeric" })}
                    </span>
                  </div>

                  {/* Pricing Details */}
                  {price ? (
                    <div className="flex items-center gap-6 pr-4">
                      <p className="text-xl font-extrabold tracking-tight text-white">
                        ${price.c.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                      </p>
                      <span
                        className={`text-xs font-bold px-2.5 py-1 rounded-xl flex items-center gap-0.5 border ${
                          isPositive
                            ? "bg-emerald-500/10 text-emerald-400 border-emerald-500/20"
                            : "bg-rose-500/10 text-rose-400 border-rose-500/20"
                        }`}
                      >
                        {isPositive ? "▲" : "▼"} {Math.abs(price.dp).toFixed(2)}%
                      </span>
                    </div>
                  ) : (
                    <div className="h-6 w-28 bg-slate-800/50 rounded-lg animate-pulse" />
                  )}
                </Link>

                {/* Remove button */}
                <button
                  onClick={() => removeFromWatchlist(item.symbol)}
                  className="px-4 py-2 bg-rose-500/10 hover:bg-rose-500 text-rose-400 hover:text-white rounded-xl text-xs font-semibold border border-rose-500/20 transition duration-300 shadow-sm shadow-rose-950/20 cursor-pointer"
                >
                  Remove
                </button>
              </div>
            );
          })}
        </div>
      )}
    </main>
  );
}