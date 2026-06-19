import { NextRequest, NextResponse } from "next/server";

export async function GET(request: NextRequest) {
  const symbol = request.nextUrl.searchParams.get("symbol");

  const res = await fetch(
    `https://finnhub.io/api/v1/stock/profile2?symbol=${symbol}&token=d8oqa0pr01qn89htincgd8oqa0pr01qn89htind0`
  );

  const data = await res.json();
  return NextResponse.json(data);
}