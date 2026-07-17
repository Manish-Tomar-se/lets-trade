import { NextRequest, NextResponse } from "next/server";
import { connectDB } from "@/lib/mongodb";
import Wallet from "@/models/Wallet";
import Holding from "@/models/Holding";
import Transaction from "@/models/Transaction";

interface TradeBody {
  userId: string;
  symbol: string;
  quantity: number;
  price: number;
}

export async function POST(req: NextRequest) {
  await connectDB();
  const { userId, symbol, quantity, price }: TradeBody = await req.json();

  if (!userId || !symbol || quantity <= 0 || price <= 0) {
    return NextResponse.json({ error: "Invalid input" }, { status: 400 });
  }

  const holding = await Holding.findOne({ userId, symbol });
  if (!holding || holding.quantity < quantity) {
    return NextResponse.json({ error: "Not enough shares to sell" }, { status: 400 });
  }

  const totalValue = quantity * price;

  const wallet = await Wallet.findOne({ userId });
  if (!wallet) {
    return NextResponse.json({ error: "Wallet not found" }, { status: 404 });
  }
  wallet.balance += totalValue;
  await wallet.save();

  holding.quantity -= quantity;
  if (holding.quantity === 0) {
    await Holding.deleteOne({ _id: holding._id });
  } else {
    await holding.save();
  }

  await Transaction.create({ userId, symbol, type: "SELL", quantity, price, total: totalValue });

  return NextResponse.json({ success: true, newBalance: wallet.balance });
}