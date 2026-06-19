import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  /* config options here */
  env: {
    FINNHUB_API_KEY: process.env.FINNHUB_API_KEY,
     ALPHA_VANTAGE_KEY: process.env.ALPHA_VANTAGE_KEY,
     MONGODB_URI: process.env.MONGODB_URI,

  }
};

export default nextConfig;
