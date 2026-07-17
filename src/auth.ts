import NextAuth from "next-auth";
import Google from "next-auth/providers/google";
import { connectDB } from "@/lib/mongodb";
import Wallet from "@/models/Wallet";

export const { handlers, signIn, signOut, auth } = NextAuth({
  providers: [Google],
  callbacks: {
    async signIn({ user }) {
  try {
    await connectDB();
    const existingWallet = await Wallet.findOne({ userId: user.email as string });
    if (!existingWallet) {
      await Wallet.create({ userId: user.email as string, balance: 100000 });
    }
    return true;
  } catch (err) {
    console.error("Wallet creation error:", err);
    return true;
  }
},
    async session({ session }) {
      if (session.user?.email) {
        (session.user as any).id = session.user.email;
      }
      return session;
    },
  },
});