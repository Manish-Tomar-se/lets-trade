import mongoose from "mongoose";

const WatchlistSchema = new mongoose.Schema({
  symbol: { type: String, required: true, unique: true },
  addedAt: { type: Date, default: Date.now },
});

export default mongoose.models.Watchlist || mongoose.model("Watchlist", WatchlistSchema);