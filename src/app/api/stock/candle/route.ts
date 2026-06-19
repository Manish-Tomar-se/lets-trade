import { NextRequest, NextResponse } from "next/server";

export async function GET(request: NextRequest) {
  const symbol = request.nextUrl.searchParams.get("symbol");

  const res = await fetch(
    `https://www.alphavantage.co/query?function=TIME_SERIES_DAILY&symbol=${symbol}&outputsize=compact&apikey=Z1SKKU04584IVFI8`
  );

  const data = await res.json();
  const timeSeries = data["Time Series (Daily)"];

  if (!timeSeries) {
    return NextResponse.json({ error: "No data found" }, { status: 404 });
  }

  const chartData = Object.entries(timeSeries)
    .slice(0, 90)
    .reverse()
    .map(([date, values]: [string, any]) => ({
      date,
      price: parseFloat(values["4. close"]),
    }));

  return NextResponse.json(chartData);
}