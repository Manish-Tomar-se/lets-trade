import { NextRequest, NextResponse } from "next/server";
import { connectDB } from "@/lib/mongodb";
import Holding from "@/models/Holding";

export async function GET(req: NextRequest) {
  await connectDB();
  const userId = req.nextUrl.searchParams.get("userId");

  if (!userId) {
    return NextResponse.json({ error: "userId required" }, { status: 400 });
  }

  const holdings = await Holding.find({ userId });
  return NextResponse.json(holdings);
}