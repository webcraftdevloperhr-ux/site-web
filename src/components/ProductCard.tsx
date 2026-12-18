"use client";

import React, { useState } from "react";
import { DigitalProduct } from "@/lib/sitemarket-data";
import { addCartItem } from "@/lib/cart";

interface ProductCardProps {
  product: DigitalProduct;
  isLoggedIn: boolean;
  onRequireLogin: () => void;
  onBuyOrClaim: (product: DigitalProduct) => void;
}

export default function ProductCard({ product }: ProductCardProps) {
  const [added, setAdded] = useState(false);

  const handleAddToCart = () => {
    addCartItem(product);
    setAdded(true);
    window.setTimeout(() => setAdded(false), 1600);
  };

  return (
    <article className="group flex h-full flex-col overflow-hidden rounded-2xl border border-[#ead6c6] bg-white shadow-sm transition duration-300 hover:-translate-y-1 hover:border-[#e6a14a] hover:shadow-xl hover:shadow-[#6d3454]/10">
      <div className="relative h-52 overflow-hidden bg-[#f8e9dc]">
        <img src={product.thumbnail} alt={product.title} className="h-full w-full object-cover transition duration-500 group-hover:scale-105" />
        <span className="absolute left-3 top-3 rounded-full bg-white/95 px-3 py-1 text-[10px] font-extrabold uppercase tracking-wide text-[#6d2b85] shadow-sm">{product.category}</span>
        {product.rating > 0 && <span className="absolute right-3 top-3 rounded-full bg-white/95 px-3 py-1 text-xs font-bold text-amber-600 shadow-sm">★ {product.rating.toFixed(1)}</span>}
      </div>
      <div className="flex flex-1 flex-col p-5">
        <p className="text-[11px] font-bold uppercase tracking-wider text-[#9a8795]">{product.techStack} · {product.fileType}</p>
        <a href={`/products/${product.id}`} className="mt-2 line-clamp-2 min-h-12 text-base font-extrabold leading-6 text-[#2b1b32] hover:text-orange-600">{product.title}</a>
        <p className="mt-1 text-xs text-[#806f7c]">By {product.creator}</p>
        <div className="mt-auto flex items-center justify-between border-t border-slate-100 pt-4">
          <div>{product.isFree ? <span className="text-lg font-black text-emerald-600">FREE</span> : <span className="text-lg font-black text-[#2b1b32]">₹{product.price}</span>}<p className="text-[10px] text-[#9a8795]">Instant digital access</p></div>
          <div className="flex items-center gap-2"><a href={`/products/${product.id}`} className="rounded-xl border border-[#ead6c6] px-3 py-2.5 text-xs font-bold text-[#594558] hover:border-orange-400">Details</a><button type="button" onClick={handleAddToCart} className="rounded-xl bg-orange-500 px-4 py-2.5 text-xs font-extrabold text-white shadow-md shadow-orange-200 transition hover:bg-orange-600">{added ? "Added ✓" : "Add to cart"}</button></div>
        </div>
      </div>
    </article>
  );
}
