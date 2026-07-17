
"use client";
import { signIn, signOut, useSession } from "next-auth/react";

export default function AuthButton() {
  const { data: session } = useSession();

  if (session) {
    return (
      <div className="flex items-center gap-2">
        <span>{session.user?.name}</span>
        <button onClick={() => signOut()} className="px-3 py-1 border rounded">Logout</button>
      </div>
    );
  }

  return (
    <button onClick={() => signIn("google")} className="px-3 py-1 bg-blue-600 text-white rounded">
      Login with Google
    </button>
  );
}