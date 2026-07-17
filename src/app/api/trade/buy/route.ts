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

  const totalCost = quantity * price;

  const wallet = await Wallet.findOne({ userId });
  if (!wallet || wallet.balance < totalCost) {
    return NextResponse.json({ error: "Insufficient balance" }, { status: 400 });
  }

  wallet.balance -= totalCost;
  await wallet.save();

  const holding = await Holding.findOne({ userId, symbol });
  if (holding) {
    const newQty = holding.quantity + quantity;
    holding.avgBuyPrice = (holding.avgBuyPrice * holding.quantity + totalCost) / newQty;
    holding.quantity = newQty;
    await holding.save();
  } else {
    await Holding.create({ userId, symbol, quantity, avgBuyPrice: price });
  }

  await Transaction.create({ userId, symbol, type: "BUY", quantity, price, total: totalCost });

  return NextResponse.json({ success: true, newBalance: wallet.balance });
}