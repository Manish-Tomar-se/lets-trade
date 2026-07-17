"use client";
import { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import AuthButton from "@/app/components/AuthButton";
import WalletBalance from "@/app/components/WalletBalance";

export default function Navbar() {
  const pathname = usePathname();
  const [menuOpen, setMenuOpen] = useState(false);

  const navLinks = [
    { href: "/", label: "Home" },
    { href: "/dashboard", label: "Dashboard" },
    { href: "/watchlist", label: "Watchlist" },
    { href: "/portfolio", label: "Portfolio" },
    { href: "/history", label: "History" },
  ];

  return (
    <nav className="sticky top-0 z-50 glass-nav px-4 sm:px-6 py-4">
      <div className="max-w-6xl mx-auto flex items-center justify-between">
        {/* Logo */}
        <Link href="/" className="flex items-center gap-2 group shrink-0">
          <span className="text-2xl transform group-hover:scale-110 transition duration-300">📈</span>
          <span className="bg-gradient-to-r from-emerald-400 to-teal-300 bg-clip-text text-transparent font-extrabold text-lg sm:text-xl tracking-tight">
            Let's Trade
          </span>
          <span className="hidden sm:inline text-[10px] uppercase font-bold tracking-widest bg-emerald-500/10 text-emerald-400 px-2 py-0.5 rounded-full border border-emerald-500/20">
            Live
          </span>
        </Link>

        {/* Desktop Links */}
        <div className="hidden md:flex gap-8 text-sm font-semibold">
          {navLinks.map((link) => {
            const isActive = pathname === link.href;
            return (
              <Link
                key={link.href}
                href={link.href}
                className={`relative py-1 transition duration-300 ${
                  isActive
                    ? "text-emerald-400 gain-glow"
                    : "text-slate-400 hover:text-slate-200"
                }`}
              >
                {link.label}
                {isActive && (
                  <span className="absolute bottom-0 left-0 right-0 h-0.5 bg-gradient-to-r from-emerald-400 to-teal-400 rounded-full shadow-[0_0_8px_#34d399]" />
                )}
              </Link>
            );
          })}
        </div>

        {/* Desktop Auth + Wallet */}
        <div className="hidden md:flex items-center gap-4">
          <WalletBalance />
          <AuthButton />
        </div>

        {/* Mobile: Wallet (compact) + Hamburger */}
        <div className="flex md:hidden items-center gap-3">
          <WalletBalance />
          <button
            onClick={() => setMenuOpen(!menuOpen)}
            className="text-slate-300 p-1"
            aria-label="Toggle menu"
          >
            {menuOpen ? (
              <span className="text-2xl leading-none">✕</span>
            ) : (
              <span className="text-2xl leading-none">☰</span>
            )}
          </button>
        </div>
      </div>

      {/* Mobile Dropdown Menu */}
      {menuOpen && (
        <div className="md:hidden max-w-6xl mx-auto mt-4 pb-2 flex flex-col gap-3 border-t border-slate-800/60 pt-4">
          {navLinks.map((link) => {
            const isActive = pathname === link.href;
            return (
              <Link
                key={link.href}
                href={link.href}
                onClick={() => setMenuOpen(false)}
                className={`text-sm font-semibold py-1.5 ${
                  isActive ? "text-emerald-400" : "text-slate-400 hover:text-slate-200"
                }`}
              >
                {link.label}
              </Link>
            );
          })}
          <div className="pt-2">
            <AuthButton />
          </div>
        </div>
      )}
    </nav>
  );
}