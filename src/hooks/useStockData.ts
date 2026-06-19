import { useEffect, useState, useRef } from "react";

export interface StockData {
  c: number;
  d: number;
  dp: number;
  h: number;
  l: number;
  o: number;
  pc: number;
}

/**
 * Custom hook that fetches and polls real-time stock quote data every 5 seconds.
 * 
 * Features:
 * - Automatically fetches data on mount or when the symbol changes.
 * - Polls for updates every 5 seconds.
 * - Restricts the 'loading' spinner state to the initial load only.
 * - Automatically runs clearInterval on unmount to prevent memory leaks.
 * - Gracefully captures API errors without disrupting parent state.
 */
export function useStockData(symbol: string) {
  const [data, setData] = useState<StockData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const symbolRef = useRef(symbol);

  useEffect(() => {
    // Reset state if symbol changes to ensure correct ticker data is loaded
    if (symbolRef.current !== symbol) {
      symbolRef.current = symbol;
      setData(null);
      setLoading(true);
      setError(null);
    }

    let active = true;

    const fetchQuote = async (isInitial: boolean) => {
      if (!symbol) return;
      try {
        const res = await fetch(`/api/stock?symbol=${symbol.toUpperCase()}`);
        if (!res.ok) {
          throw new Error(`Failed to fetch stock: ${res.statusText}`);
        }
        const quote = await res.json();
        
        if (active) {
          if (quote && quote.c) {
            setData(quote);
            setError(null);
          } else {
            throw new Error("Invalid quote data (rate-limited or invalid symbol)");
          }
        }
      } catch (err: any) {
        if (active) {
          setError(err.message || "Failed to retrieve stock quote");
        }
      } finally {
        // Only toggle loading state off during initial load
        if (active && isInitial) {
          setLoading(false);
        }
      }
    };

    // Trigger initial load
    fetchQuote(true);

    // Set up 5-second polling interval
    const intervalId = setInterval(() => {
      fetchQuote(false);
    }, 5000);

    // Clean up timer and prevent updating state of unmounted components
    return () => {
      active = false;
      clearInterval(intervalId);
    };
  }, [symbol]);

  return { data, loading, error };
}
