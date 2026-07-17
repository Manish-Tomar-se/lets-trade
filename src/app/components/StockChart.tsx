"use client";
import { useEffect, useState } from "react";
import { AreaChart, Area, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid } from "recharts";

interface StockChartProps {
  symbol: string;
}

interface ChartPoint {
  date: string;
  price: number;
}

const CustomTooltip = ({ active, payload, label }: any) => {
  if (active && payload && payload.length) {
    return (
      <div className="bg-slate-950 border border-slate-800/80 rounded-xl p-3.5 shadow-2xl backdrop-blur-md">
        <p className="text-2xs text-slate-500 font-semibold mb-1">
          {new Date(label).toLocaleDateString(undefined, { month: "short", day: "numeric", year: "numeric" })}
        </p>
        <p className="text-sm font-extrabold text-emerald-450 tracking-tight">
          Price: ${payload[0].value.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
        </p>
      </div>
    );
  }
  return null;
};

export default function StockChart({ symbol }: StockChartProps) {
  const [data, setData] = useState<ChartPoint[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
  let active = true;

  const fetchChartData = () => {
    fetch(`/api/stock/candle?symbol=${symbol}`)
      .then((r) => r.json())
      .then((d) => {
        if (active) {
          if (Array.isArray(d)) {
            setData(d);
          }
          setLoading(false);
        }
      })
      .catch(() => {
        if (active) setLoading(false);
      });
  };

  fetchChartData();
  
  const interval = setInterval(fetchChartData, 30000);

  return () => {
    active = false;
    clearInterval(interval);
  };
}, [symbol]);

  if (loading) {
    return (
      <div className="glass-card rounded-2xl p-6 border border-slate-800/80 mb-8 h-80 animate-pulse flex flex-col justify-between">
        <div className="h-6 w-40 bg-slate-800 rounded" />
        <div className="h-44 w-full bg-slate-800/30 rounded" />
        <div className="flex justify-between">
          <div className="h-4 w-12 bg-slate-800 rounded" />
          <div className="h-4 w-12 bg-slate-800 rounded" />
          <div className="h-4 w-12 bg-slate-800 rounded" />
        </div>
      </div>
    );
  }

  // Determine price trend to pick green or red gradient
  const firstPrice = data.length > 0 ? data[0].price : 0;
  const lastPrice = data.length > 0 ? data[data.length - 1].price : 0;
  const isUpTrend = lastPrice >= firstPrice;

  return (
    <div className="glass-card rounded-2xl p-6 border border-slate-800/80 mb-8 shadow-xl">
      <div className="flex flex-col sm:flex-row justify-between sm:items-center mb-6 gap-3">
        <div>
          <h2 className="text-lg font-bold text-white tracking-tight flex items-center gap-1.5">
            📈 Asset Valuation Chart
          </h2>
          <p className="text-xs text-slate-500">Historical performance timeline over the last 90 trading days.</p>
        </div>
        <div className="px-3 py-1.5 rounded-lg bg-slate-900 border border-slate-800 text-[10px] uppercase font-bold tracking-wider text-slate-400 self-start sm:self-auto">
          Daily Candle Interval
        </div>
      </div>

      <ResponsiveContainer width="100%" height={320}>
        <AreaChart data={data} margin={{ top: 10, right: 5, left: -20, bottom: 0 }}>
          <defs>
            <linearGradient id="chartGradient" x1="0" y1="0" x2="0" y2="1">
              <stop 
                offset="5%" 
                stopColor={isUpTrend ? "#10b981" : "#f43f5e"} 
                stopOpacity={0.2} 
              />
              <stop 
                offset="95%" 
                stopColor={isUpTrend ? "#10b981" : "#f43f5e"} 
                stopOpacity={0.0} 
              />
            </linearGradient>
          </defs>
          <CartesianGrid strokeDasharray="4 4" stroke="#1e293b" opacity={0.4} vertical={false} />
          <XAxis
            dataKey="date"
            tick={{ fill: "#64748b", fontSize: 10, fontWeight: 600 }}
            tickLine={false}
            axisLine={false}
            interval="preserveStartEnd"
            tickFormatter={(value) => {
              // Show month and day
              const date = new Date(value);
              return date.toLocaleDateString(undefined, { month: "short", day: "numeric" });
            }}
          />
          <YAxis
            tick={{ fill: "#64748b", fontSize: 10, fontWeight: 600 }}
            tickLine={false}
            axisLine={false}
            domain={["auto", "auto"]}
            tickFormatter={(v: any) => `$${v.toLocaleString()}`}
          />
          <Tooltip content={<CustomTooltip />} />
          <Area
            type="monotone"
            dataKey="price"
            stroke={isUpTrend ? "#10b981" : "#f43f5e"}
            strokeWidth={2}
            fillOpacity={1}
            fill="url(#chartGradient)"
            activeDot={{ r: 6, stroke: "#090d16", strokeWidth: 2 }}
          />
        </AreaChart>
      </ResponsiveContainer>
    </div>
  );
}