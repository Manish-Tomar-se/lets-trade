import mongoose from "mongoose";

const PortfolioSchema = new mongoose.Schema({
  symbol: { type: String, required: true },
  buyPrice: { type: Number, required: true },
  quantity: { type: Number, required: true },
  buyDate: { type: Date, default: Date.now },
});

export default mongoose.models.Portfolio || mongoose.model("Portfolio", PortfolioSchema);