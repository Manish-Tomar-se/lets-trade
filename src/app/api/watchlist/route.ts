import { NextRequest, NextResponse } from "next/server";
import { connectDB } from "@/lib/mongodb";
import Watchlist from "@/models/Watchlist";

export async function GET() {
  await connectDB();
  const watchlist = await Watchlist.find().sort({ addedAt: -1 });
  return NextResponse.json(watchlist);
}

export async function POST(request: NextRequest) {
  await connectDB();
  const { symbol } = await request.json();

  try {
    const item = await Watchlist.create({ symbol });
    return NextResponse.json(item);
  } catch (error) {
    return NextResponse.json({ error: "Already in watchlist" }, { status: 400 });
  }
}

export async function DELETE(request: NextRequest) {
  await connectDB();
  const { symbol } = await request.json();
  await Watchlist.deleteOne({ symbol });
  return NextResponse.json({ success: true });
}