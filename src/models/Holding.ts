import mongoose, { Schema, Document, Model } from "mongoose";

export interface IHolding extends Document {
  userId: string;
  symbol: string;
  quantity: number;
  avgBuyPrice: number;
}

const HoldingSchema = new Schema<IHolding>({
  userId: { type: String, required: true },
  symbol: { type: String, required: true },
  quantity: { type: Number, required: true },
  avgBuyPrice: { type: Number, required: true },
});

export default (mongoose.models.Holding as Model<IHolding>) ||
  mongoose.model<IHolding>("Holding", HoldingSchema);