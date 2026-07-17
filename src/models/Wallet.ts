import mongoose, { Schema, Document, Model } from "mongoose";

export interface IWallet extends Document {
  userId: string;
  balance: number;
  updatedAt: Date;
}

const WalletSchema = new Schema<IWallet>({
  userId: { type: String, required: true, unique: true },
  balance: { type: Number, default: 100000 },
  updatedAt: { type: Date, default: Date.now },
});

export default (mongoose.models.Wallet as Model<IWallet>) ||
  mongoose.model<IWallet>("Wallet", WalletSchema);