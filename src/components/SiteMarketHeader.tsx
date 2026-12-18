"use client";

import React, { useState } from "react";
import { Search, ShoppingCart, Sparkles, X } from "lucide-react";

interface HeaderProps {
  cartCount?: number;
  onSearch?: (query: string) => void;
}

export default function SiteMarketHeader({
  cartCount = 0,
  onSearch,
}: HeaderProps) {
  const [query, setQuery] = useState("");

  const handleSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    onSearch?.(query.trim());
    document.getElementById("explore")?.scrollIntoView({ behavior: "smooth" });
  };

  return (
    <header className="sticky top-0 z-50 w-full border-b border-white/10 bg-[#140D1F]/90 text-white shadow-xl backdrop-blur-xl">
      <div className="mx-auto flex max-w-7xl items-center gap-3 px-4 py-3 sm:px-6 lg:px-8">
        <a href="/" aria-label="SiteMarket home" className="flex shrink-0 items-center gap-2.5">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-amber-400 to-orange-500 text-lg font-black text-gray-950 shadow-md shadow-amber-500/20">S</div>
          <div className="hidden leading-tight sm:block">
            <div className="text-base font-extrabold tracking-tight text-white">Site<span className="text-amber-400">Market</span></div>
            <div className="text-[10px] font-medium tracking-widest text-gray-400">BUY · SELL · GROW</div>
          </div>
        </a>

        <form onSubmit={handleSubmit} role="search" className="relative mx-auto flex w-full max-w-xl items-center">
          <Search aria-hidden="true" className="pointer-events-none absolute left-3.5 h-4 w-4 text-gray-400" />
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search courses, UI kits, templates..."
            aria-label="Search digital products"
            className="h-10 w-full rounded-full border border-white/15 bg-[#1F1530] pl-10 pr-20 text-sm text-white placeholder-gray-400 transition focus:border-amber-400 focus:bg-[#26193B] focus:outline-none"
          />
          {query && (
            <button type="button" onClick={() => { setQuery(""); onSearch?.(""); }} aria-label="Clear search" className="absolute right-14 rounded-full p-1 text-gray-400 hover:text-white">
              <X className="h-3.5 w-3.5" />
            </button>
          )}
          <button type="submit" className="absolute right-1.5 rounded-full bg-amber-500 px-3.5 py-1.5 text-xs font-bold text-gray-950 transition hover:bg-amber-400">Go</button>
        </form>

        <div className="flex shrink-0 items-center gap-2 sm:gap-3">
          <a href="/cart" aria-label={`Cart, ${cartCount} items`} className="relative flex h-10 items-center gap-1.5 rounded-full border border-white/15 bg-white/5 px-3.5 text-sm font-medium text-white transition hover:border-amber-400/50 hover:bg-white/10">
            <ShoppingCart className="h-4 w-4 text-amber-400" />
            <span className="hidden md:inline">Cart</span>
            <span className="flex h-5 min-w-5 items-center justify-center rounded-full bg-orange-500 px-1 text-[11px] font-bold text-white">{cartCount}</span>
          </a>
          <a href="/sign-in" className="flex h-10 items-center gap-1.5 rounded-full border border-amber-400/40 bg-amber-500/10 px-3 sm:px-4 text-sm font-semibold text-amber-300 transition hover:bg-amber-500 hover:text-gray-950">
            <Sparkles className="h-3.5 w-3.5" />
            <span>Sign In</span>
          </a>
        </div>
      </div>
      <nav aria-label="Main navigation" className="mx-auto hidden max-w-7xl items-center gap-6 px-6 pb-3 text-xs font-medium text-gray-300 md:flex lg:px-8">
        <a href="/" className="hover:text-amber-300">Home</a>
        <a href="/products" className="hover:text-amber-300">Shop</a>
        <a href="/products" className="hover:text-amber-300">Categories</a>
        <a href="/products" className="hover:text-amber-300">Best Deals</a>
        <a href="#masterclass" className="hover:text-amber-300">How It Works</a>
        <a href="#collections" className="hover:text-amber-300">Collections</a>
        <a href="#contact" className="hover:text-amber-300">Contact</a>
      </nav>
    </header>
  );
}
