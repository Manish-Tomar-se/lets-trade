"use client";
import { useEffect, useState } from "react";
import { useSession } from "next-auth/react";

interface TransactionItem {
  _id: string;
  symbol: string;
  type: "BUY" | "SELL";
  quantity: number;
  price: number;
  total: number;
  createdAt: string;
}

export default function TradeHistoryPage() {
  const { data: session } = useSession();
  const [transactions, setTransactions] = useState<TransactionItem[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (session?.user?.email) {
      fetchTransactions();
    } else {
      setLoading(false);
    }
  }, [session?.user?.email]);

  const fetchTransactions = async () => {
    try {
      const res = await fetch(`/api/transactions?userId=${session?.user?.email}`);
      const data = await res.json();
      if (Array.isArray(data)) setTransactions(data);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  if (!session) {
    return (
      <main className="max-w-5xl mx-auto px-6 py-16 text-center">
        <p className="text-slate-400 text-sm">Log in to view your trade history.</p>
      </main>
    );
  }

  return (
    <main className="max-w-5xl mx-auto px-6 py-12 animate-fade-in">
      <div className="mb-10">
        <h1 className="text-3xl font-extrabold tracking-tight text-white flex items-center gap-2 mb-1">
          📜 Trade History
        </h1>
        <p className="text-slate-400 text-sm">A record of every buy and sell you've made.</p>
      </div>

      {loading ? (
        <div className="space-y-3 animate-pulse">
          {[1, 2, 3].map((i) => (
            <div key={i} className="h-14 bg-slate-800/30 rounded-xl" />
          ))}
        </div>
      ) : transactions.length === 0 ? (
        <div className="glass-card rounded-2xl p-10 py-16 text-center border-slate-850/80 max-w-md mx-auto shadow-md">
          <div className="text-4xl mb-4">📭</div>
          <h3 className="text-lg font-bold text-white mb-2">No trades yet</h3>
          <p className="text-slate-400 text-xs max-w-xs mx-auto">
            Buy or sell a stock to see your trade history here.
          </p>
        </div>
      ) : (
        <div className="glass-card rounded-2xl border-slate-800/80 shadow-xl overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full border-collapse">
              <thead>
                <tr className="bg-slate-950/70 border-b border-slate-800 text-slate-400 text-2xs uppercase tracking-wider font-bold">
                  <th className="text-left px-6 py-4">Date</th>
                  <th className="text-left px-6 py-4">Symbol</th>
                  <th className="text-center px-6 py-4">Type</th>
                  <th className="text-right px-6 py-4">Quantity</th>
                  <th className="text-right px-6 py-4">Price</th>
                  <th className="text-right px-6 py-4">Total</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800/60">
                {transactions.map((tx) => (
                  <tr key={tx._id} className="hover:bg-slate-900/20 transition duration-150 text-sm">
                    <td className="px-6 py-4 text-slate-400 text-xs">
                      {new Date(tx.createdAt).toLocaleDateString(undefined, {
                        year: "numeric",
                        month: "short",
                        day: "numeric",
                      })}{" "}
                      <span className="text-slate-600">
                        {new Date(tx.createdAt).toLocaleTimeString(undefined, {
                          hour: "2-digit",
                          minute: "2-digit",
                        })}
                      </span>
                    </td>
                    <td className="px-6 py-4 font-bold text-white tracking-tight">{tx.symbol}</td>
                    <td className="px-6 py-4 text-center">
                      <span
                        className={`text-2xs font-bold px-2.5 py-1 rounded-full border ${
                          tx.type === "BUY"
                            ? "bg-emerald-500/10 text-emerald-400 border-emerald-500/20"
                            : "bg-rose-500/10 text-rose-400 border-rose-500/20"
                        }`}
                      >
                        {tx.type}
                      </span>
                    </td>
                    <td className="px-6 py-4 text-right text-slate-200">{tx.quantity}</td>
                    <td className="px-6 py-4 text-right text-slate-300">
                      ${tx.price.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                    </td>
                    <td className="px-6 py-4 text-right font-bold text-slate-200">
                      ${tx.total.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </main>
  );
}