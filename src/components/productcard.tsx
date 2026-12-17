"use client";

import React from "react";
import { DigitalProduct, calculateCommissionSplit } from "@/lib/sitemarket-data";

interface ProductCardProps {
  product: DigitalProduct;
  isLoggedIn: boolean;
  onRequireLogin: () => void;
  onBuyOrClaim: (product: DigitalProduct) => void;
}

export default function ProductCard({
  product,
  isLoggedIn,
  onRequireLogin,
  onBuyOrClaim,
}: ProductCardProps) {
  const { platformFee, sellerEarning } = calculateCommissionSplit(product.price);

  const handleAction = () => {
    if (!isLoggedIn) {
      onRequireLogin();
      return;
    }
    onBuyOrClaim(product);
  };

  return (
    <div className="group flex flex-col justify-between rounded-2xl border border-slate-800 bg-slate-900/90 p-4 transition hover:border-indigo-500/60">
      <div>
        <div className="relative mb-4 h-44 w-full overflow-hidden rounded-xl bg-slate-950">
          <img
            src={product.thumbnail}
            alt={product.title}
            className="h-full w-full object-cover transition duration-300 group-hover:scale-105"
          />
          <span className="absolute left-3 top-3 rounded-full bg-slate-950/85 px-2.5 py-1 text-xs font-medium text-indigo-300 border border-slate-700">
            {product.category}
          </span>
          <span className="absolute right-3 top-3 rounded-full bg-slate-950/85 px-2.5 py-1 text-xs font-semibold text-amber-300 border border-slate-700">
            ★ {product.rating.toFixed(1)}
          </span>
        </div>

        <div className="mb-1 flex items-center justify-between gap-2">
          <span className="text-xs text-slate-400">
            {product.techStack} · {product.fileType}
          </span>
          <span
            className={`text-xs font-medium ${
              product.approvalStatus === "approved"
                ? "text-emerald-400"
                : "text-amber-400"
            }`}
          >
            {product.approvalStatus === "approved" ? "Live" : "Pending Approval"}
          </span>
        </div>

        <h3 className="text-base font-semibold text-white line-clamp-1">
          {product.title}
        </h3>
        <p className="mt-1 text-xs text-slate-400">By {product.creator}</p>

        {!product.isFree && (
          <p className="mt-2 text-[11px] text-slate-500">
            15% fee: ₹{platformFee} · Seller gets: ₹{sellerEarning} (12 AM payout)
          </p>
        )}
      </div>

      <div className="mt-4 flex items-center justify-between border-t border-slate-800 pt-3">
        <div>
          {product.isFree ? (
            <span className="text-base font-bold text-emerald-400">FREE</span>
          ) : (
            <span className="text-base font-bold text-white">₹{product.price}</span>
          )}
        </div>

        <div className="flex items-center gap-2">
          <a
            href={product.previewUrl}
            target="_blank"
            rel="noreferrer"
            className="rounded-lg border border-slate-700 px-2.5 py-1.5 text-xs font-medium text-slate-200 hover:bg-slate-800"
          >
            Live Preview
          </a>
          <button
            type="button"
            onClick={handleAction}
            className="rounded-lg bg-indigo-600 px-3 py-1.5 text-xs font-semibold text-white hover:bg-indigo-500"
          >
            {isLoggedIn ? (product.isFree ? "Claim" : "Buy Now") : "Login to Buy"}
          </button>
        </div>
      </div>
    </div>
  );
}
