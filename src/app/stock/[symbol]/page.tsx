"use client";
import { useEffect, useState } from "react";
import { useParams } from "next/navigation";
import Link from "next/link";
import StockChart from "@/app/components/StockChart";
import { useStockData } from "@/hooks/useStockData";
import { useSession } from "next-auth/react";
import { useWalletContext } from "@/context/WalletContext";
import TradePanel from "@/app/components/TradePanel";


interface StockData {
  c: number;
  d: number;
  dp: number;
  h: number;
  l: number;
  o: number;
  pc: number;
}

interface CompanyData {
  name: string;
  logo: string;
  exchange: string;
  ipo: string;
  industry: string;
  weburl: string;
  marketCapitalization: number;
}

interface NewsItem {
  id: number;
  headline: string;
  summary: string;
  url: string;
  datetime: number;
  source: string;
}

export default function StockDetailPage() {
  const { symbol } = useParams();
  const symbolStr = (Array.isArray(symbol) ? symbol[0] : symbol) || "";

  // Poll stock price metrics every 5 seconds using reusable custom hook
  const { data: stock, loading: stockLoading } = useStockData(symbolStr);

  const [company, setCompany] = useState<CompanyData | null>(null);
  const [news, setNews] = useState<NewsItem[]>([]);
  const [inWatchlist, setInWatchlist] = useState(false);
  const [loading, setLoading] = useState(true);

  const { data: session } = useSession();
  const { balance } = useWalletContext();

  useEffect(() => {
    if (!symbolStr) return;

    setLoading(true);

    const loadData = async () => {
      try {
        const companyPromise = fetch(`/api/company?symbol=${symbolStr}`).then((r) => r.json());
        const newsPromise = fetch(`/api/news?symbol=${symbolStr}`).then((r) => r.json());
        const watchlistPromise = fetch("/api/watchlist").then((r) => r.json());

        const [companyData, newsData, watchlistData] = await Promise.all([
          companyPromise.catch(() => null),
          newsPromise.catch(() => []),
          watchlistPromise.catch(() => []),
        ]);

        if (companyData) setCompany(companyData);
        if (Array.isArray(newsData)) setNews(newsData.slice(0, 5));
        if (Array.isArray(watchlistData)) {
          const found = watchlistData.some((item: any) => item.symbol === symbolStr);
          setInWatchlist(found);
        }
      } catch (err) {
        console.error("Error fetching stock details", err);
      } finally {
        setLoading(false);
      }
    };

    loadData();
  }, [symbolStr]);

  const toggleWatchlist = async () => {
    try {
      if (inWatchlist) {
        await fetch("/api/watchlist", {
          method: "DELETE",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ symbol }),
        });
        setInWatchlist(false);
      } else {
        await fetch("/api/watchlist", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ symbol }),
        });
        setInWatchlist(true);
      }
    } catch (err) {
      console.error(err);
    }
  };

  const isPositive = stock && stock.d >= 0;

  if (loading || stockLoading) {
    return (
      <main className="max-w-5xl mx-auto px-6 py-10 animate-pulse">
        <div className="h-4 w-32 bg-slate-850 rounded mb-8" />
        <div className="flex justify-between items-center mb-8">
          <div className="flex gap-4 items-center">
            <div className="w-16 h-16 bg-slate-850 rounded-xl" />
            <div>
              <div className="h-8 w-48 bg-slate-850 rounded-lg mb-2" />
              <div className="h-4 w-64 bg-slate-850 rounded" />
            </div>
          </div>
          <div className="h-10 w-36 bg-slate-850 rounded-xl" />
        </div>
        <div className="h-80 bg-slate-850 rounded-2xl mb-8" />
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="h-40 bg-slate-850 rounded-2xl" />
          <div className="h-40 bg-slate-850 rounded-2xl" />
        </div>
      </main>
    );
  }

  return (
    <main className="max-w-5xl mx-auto px-6 py-10">
      {/* Back Button */}
      <Link
        href="/dashboard"
        className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-400 hover:text-emerald-450 transition mb-6"
      >
        <span>←</span> Back to Dashboard
      </Link>

      {/* Company Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between mb-8 gap-4">
        <div className="flex items-center gap-4">
          {company && company.logo ? (
            <img
              src={company.logo}
              alt={company.name || (symbol as string)}
              className="w-16 h-16 rounded-2xl bg-white p-1.5 border border-slate-800 shadow-md object-contain"
            />
          ) : (
            <div className="w-16 h-16 rounded-2xl bg-slate-900 border border-slate-800 flex items-center justify-center text-xl font-bold text-emerald-400">
              {symbol}
            </div>
          )}
          <div>
            <h1 className="text-2xl md:text-3xl font-extrabold tracking-tight text-white">
              {company && company.name ? company.name : symbol}
            </h1>
            <p className="text-xs text-slate-400 font-medium mt-1">
              <span className="font-bold text-slate-200">{symbol}</span>
              {company && (
                <>
                  {" "}
                  · {company.exchange} · {company.industry}
                </>
              )}
            </p>
          </div>
        </div>

        <button
          onClick={toggleWatchlist}
          className={`px-5 py-2.5 rounded-xl font-bold text-xs transition duration-300 border flex items-center gap-1.5 self-start sm:self-auto cursor-pointer ${inWatchlist
              ? "bg-yellow-500/10 text-yellow-400 border-yellow-500/20 hover:bg-yellow-500/20"
              : "bg-emerald-500 hover:bg-emerald-600 text-white border-transparent shadow-md shadow-emerald-950/20"
            }`}
        >
          <span>{inWatchlist ? "★" : "☆"}</span>
          {inWatchlist ? "In Watchlist" : "Add to Watchlist"}
        </button>
      </div>

      {/* Chart Component */}
      <StockChart symbol={symbol as string} />

      <div className="grid grid-cols-1 md:grid-cols-2 gap-8 mb-8">
        {/* Price Metrics Card */}
        {stock && (
          <div className="glass-card rounded-2xl p-6 border-slate-800/80 shadow-lg flex flex-col justify-between">
            <div>
              <p className="text-slate-500 text-2xs uppercase tracking-wider font-bold mb-1">Live Pricing</p>
              <div className="flex items-end gap-3 mb-6">
                <p className="text-4xl font-extrabold tracking-tight text-white">
                  ${stock.c.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                </p>
                <span
                  className={`text-sm font-bold px-2.5 py-1 rounded-xl flex items-center gap-0.5 border mb-1.5 ${isPositive
                      ? "bg-emerald-500/10 text-emerald-400 border-emerald-500/20"
                      : "bg-rose-500/10 text-rose-400 border-rose-500/20"
                    }`}
                >
                  {isPositive ? "▲" : "▼"} ${Math.abs(stock.d).toFixed(2)} ({Math.abs(stock.dp).toFixed(2)}%)
                </span>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-y-4 gap-x-6 text-sm border-t border-slate-800/60 pt-4">
              <div>
                <p className="text-slate-500 text-xs mb-0.5">Open Price</p>
                <p className="font-semibold text-slate-300">${stock.o.toFixed(2)}</p>
              </div>
              <div>
                <p className="text-slate-500 text-xs mb-0.5">Prev Close</p>
                <p className="font-semibold text-slate-300">${stock.pc.toFixed(2)}</p>
              </div>
              <div>
                <p className="text-slate-500 text-xs mb-0.5">Daily High</p>
                <p className="font-semibold text-emerald-400">${stock.h.toFixed(2)}</p>
              </div>
              <div>
                <p className="text-slate-500 text-xs mb-0.5">Daily Low</p>
                <p className="font-semibold text-rose-400">${stock.l.toFixed(2)}</p>
              </div>
            </div>
          </div>
        )}
        {/* Trade Panel */}
        {stock && session && (
          <TradePanel
            symbol={symbolStr}
            currentPrice={stock.c}
            userId={session.user?.email || ""}
            walletBalance={balance ?? 0}
          />
        )}

        {stock && !session && (
          <div className="glass-card rounded-2xl p-6 border-slate-800/80 shadow-lg flex items-center justify-center text-center">
            <p className="text-slate-400 text-sm font-medium">
              Log in to buy or sell this stock with virtual money.
            </p>
          </div>
        )}


        {/* Company Profile Details */}
        {company && (
          <div className="glass-card rounded-2xl p-6 border-slate-800/80 shadow-lg">
            <h2 className="text-lg font-bold text-white tracking-tight mb-4 flex items-center gap-1.5">
              <span>🏢</span> Corporate Profile
            </h2>
            <div className="grid grid-cols-2 gap-y-4 gap-x-6 text-sm">
              <div>
                <p className="text-slate-500 text-xs mb-0.5">IPO Date</p>
                <p className="font-semibold text-slate-300">
                  {company.ipo ? new Date(company.ipo).toLocaleDateString(undefined, { year: "numeric", month: "short", day: "numeric" }) : "N/A"}
                </p>
              </div>
              <div>
                <p className="text-slate-500 text-xs mb-0.5">Market Cap</p>
                <p className="font-semibold text-slate-300">
                  {company.marketCapitalization ? `$${(company.marketCapitalization / 1000).toFixed(2)}B` : "N/A"}
                </p>
              </div>
              <div>
                <p className="text-slate-500 text-xs mb-0.5">Sector / Industry</p>
                <p className="font-semibold text-slate-300">{company.industry || "N/A"}</p>
              </div>
              <div>
                <p className="text-slate-500 text-xs mb-0.5">Website</p>
                {company.weburl ? (
                  <a
                    href={company.weburl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="font-semibold text-emerald-400 hover:text-emerald-350 hover:underline break-all"
                  >
                    {company.weburl.replace(/^https?:\/\/(www\.)?/, "")}
                  </a>
                ) : (
                  <p className="font-semibold text-slate-500">N/A</p>
                )}
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Latest News feed */}
      {news.length > 0 && (
        <div className="glass-card rounded-2xl p-6 border-slate-800/80 shadow-lg mt-8">
          <h2 className="text-lg font-bold text-white tracking-tight mb-6 flex items-center gap-1.5">
            <span>📰</span> Latest Market News
          </h2>
          <div className="space-y-4">
            {news.map((item) => (
              <a
                key={item.id}
                href={item.url}
                target="_blank"
                rel="noopener noreferrer"
                className="block p-4 bg-slate-900/40 hover:bg-slate-900/80 rounded-xl border border-slate-850 hover:border-emerald-500/20 hover:shadow-[0_4px_20px_rgb(0_0_0_/_0.2)] transition duration-300"
              >
                <p className="font-semibold text-slate-100 hover:text-emerald-450 transition mb-2 text-sm md:text-base leading-snug">
                  {item.headline}
                </p>
                <div className="flex items-center gap-2 text-2xs text-slate-500 font-medium">
                  <span className="uppercase text-emerald-400 font-bold bg-emerald-500/5 px-2 py-0.5 rounded border border-emerald-500/10">
                    {item.source}
                  </span>
                  <span>·</span>
                  <span>{new Date(item.datetime * 1000).toLocaleDateString(undefined, { month: "short", day: "numeric", year: "numeric" })}</span>
                </div>
              </a>
            ))}
          </div>
        </div>
      )}
    </main>
  );
}