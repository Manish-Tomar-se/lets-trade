import { NextRequest, NextResponse } from "next/server";
import { connectDB } from "@/lib/mongodb";
import Portfolio from "@/models/Portfolio";

export async function GET() {
  await connectDB();
  const portfolio = await Portfolio.find().sort({ buyDate: -1 });
  return NextResponse.json(portfolio);
}

export async function POST(request: NextRequest) {
  await connectDB();
  const { symbol, buyPrice, quantity } = await request.json();

  try {
    const item = await Portfolio.create({ symbol, buyPrice, quantity });
    return NextResponse.json(item);
  } catch (error) {
    return NextResponse.json({ error: "Error adding stock" }, { status: 400 });
  }
}

export async function DELETE(request: NextRequest) {
  await connectDB();
  const { id } = await request.json();
  await Portfolio.findByIdAndDelete(id);
  return NextResponse.json({ success: true });
}