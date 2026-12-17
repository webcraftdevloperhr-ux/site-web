"use client";

import React, { useMemo, useState } from "react";
import ProductCard from "@/components/ProductCard";
import {
  AccountRole,
  DigitalProduct,
  INITIAL_PRODUCTS,
  SAMPLE_WITHDRAWALS,
  WithdrawalRequest,
} from "@/lib/sitemarket-data";

export default function SiteMarketHomePage() {
  const [products, setProducts] = useState<DigitalProduct[]>(INITIAL_PRODUCTS);
  const [withdrawals] = useState<WithdrawalRequest[]>(SAMPLE_WITHDRAWALS);

  // Filters
  const [category, setCategory] = useState<string>("All");
  const [techFilter, setTechFilter] = useState<string>("All");
  const [priceType, setPriceType] = useState<"all" | "free" | "paid">("all");
  const [maxPrice, setMaxPrice] = useState<number>(1000);

  // Auth & Role state (Mandatory login before purchase)
  const [isLoggedIn, setIsLoggedIn] = useState<boolean>(false);
  const [activeRole, setActiveRole] = useState<AccountRole>("customer");
  const [userName, setUserName] = useState<string>("Aarav Sharma");
  const [userEmail, setUserEmail] = useState<string>("aarav@example.com");

  // Profile / Payout settings
  const [payoutMethod, setPayoutMethod] = useState<"UPI" | "Bank">("UPI");
  const [upiId, setUpiId] = useState<string>("aarav@okicici");
  const [bankAccount, setBankAccount] = useState<string>(
    "Acc: 501002938471 | IFSC: HDFC0000123"
  );

  // Coupon & Purchases
  const [couponCode, setCouponCode] = useState<string>("");
  const [discountPercent, setDiscountPercent] = useState<number>(0);
  const [purchasedIds, setPurchasedIds] = useState<string[]>([]);
  const [notice, setNotice] = useState<string>(
    "Khareedne ya free item claim karne se pehle Login/Signup karein."
  );

  // Seller upload form
  const [newTitle, setNewTitle] = useState<string>("");
  const [newPrice, setNewPrice] = useState<number>(399);
  const [newCategory, setNewCategory] =
    useState<DigitalProduct["category"]>("Templates");
  const [newTech, setNewTech] = useState<string>("Next.js + Tailwind");

  // Admin view toggle
  const [showAdmin, setShowAdmin] = useState<boolean>(false);

  const filteredProducts = useMemo(() => {
    return products.filter((p) => {
      if (category !== "All" && p.category !== category) return false;
      if (techFilter !== "All" && p.techStack !== techFilter) return false;
      if (priceType === "free" && !p.isFree) return false;
      if (priceType === "paid" && p.isFree) return false;
      if (!p.isFree && p.price > maxPrice) return false;
      return true;
    });
  }, [products, category, techFilter, priceType, maxPrice]);

  const applyCoupon = () => {
    const code = couponCode.trim().toUpperCase();
    if (code === "SITE20") {
      setDiscountPercent(20);
      setNotice("Coupon SITE20 applied: 20% discount active.");
    } else if (code === "LAUNCH10") {
      setDiscountPercent(10);
      setNotice("Coupon LAUNCH10 applied: 10% discount active.");
    } else {
      setDiscountPercent(0);
      setNotice("Invalid coupon. Try SITE20 or LAUNCH10.");
    }
  };

  const handleBuyOrClaim = (product: DigitalProduct) => {
    if (!purchasedIds.includes(product.id)) {
      setPurchasedIds((prev) => [...prev, product.id]);
    }
    const finalPrice = product.isFree
      ? 0
      : Math.max(0, Math.round(product.price * (1 - discountPercent / 100)));
    setNotice(
      `"${product.title}" added to My Purchases (Final: ₹${finalPrice}).`
    );
  };

  const handleSellerUpload = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTitle.trim()) return;

    const created: DigitalProduct = {
      id: `prod-${Date.now()}`,
      title: newTitle.trim(),
      creator: userName,
      category: newCategory,
      techStack: newTech,
      fileType: "ZIP",
      price: Number(newPrice),
      isFree: Number(newPrice) === 0,
      rating: 5.0,
      previewUrl: "https://example.com/preview",
      thumbnail:
        "https://images.unsplash.com/photo-1517694712202-14dd9538aa97?auto=format&fit=crop&w=800&q=80",
      approvalStatus: "pending",
    };

    setProducts((prev) => [created, ...prev]);
    setNewTitle("");
    setNotice(
      `"${created.title}" uploaded with Pending Approval status. Admin approval ke baad live hoga.`
    );
  };

  const approveProduct = (id: string) => {
    setProducts((prev) =>
      prev.map((item) =>
        item.id === id ? { ...item, approvalStatus: "approved" } : item
      )
    );
    setNotice("Product approved and is now live.");
  };

  const totalSalesAmount = products
    .filter((p) => !p.isFree)
    .reduce((acc, p) => acc + p.price, 0);

  return (
    <div id="top" className="min-h-screen bg-[#090d16] text-slate-100">
      {/* Top Navbar */}
      <header className="sticky top-0 z-40 border-b border-slate-800/90 bg-[#090d16]/90 backdrop-blur">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-3 px-4 py-3.5">
          <div className="flex items-center gap-6">
            <a href="#top" className="text-xl font-bold tracking-tight text-white">
              Site<span className="text-indigo-400">Market</span>
            </a>
            <nav className="flex items-center gap-4 text-sm text-slate-300">
              <a href="#explore" className="hover:text-white">
                Explore Products
              </a>
              <a href="#seller-studio" className="hover:text-white">
                Seller Studio
              </a>
              <button
                type="button"
                onClick={() => setShowAdmin((prev) => !prev)}
                className="rounded-lg border border-slate-700 px-2.5 py-1 text-xs font-medium text-indigo-300 hover:bg-slate-800"
              >
                {showAdmin ? "Hide Admin Panel" : "Admin Panel"}
              </button>
            </nav>
          </div>

          <div className="flex items-center gap-2">
            {!isLoggedIn ? (
              <>
                <button
                  type="button"
                  onClick={() => {
                    setActiveRole("customer");
                    setIsLoggedIn(true);
                    setNotice("Customer account login active.");
                  }}
                  className="rounded-lg border border-slate-700 bg-slate-900 px-3 py-1.5 text-xs font-medium text-slate-200 hover:bg-slate-800"
                >
                  Create Customer Account
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setActiveRole("seller");
                    setIsLoggedIn(true);
                    setNotice("Seller account login active.");
                  }}
                  className="rounded-lg bg-indigo-600 px-3 py-1.5 text-xs font-semibold text-white hover:bg-indigo-500"
                >
                  Create Seller Account
                </button>
              </>
            ) : (
              <div className="flex items-center gap-2 text-xs">
                <span className="rounded-full bg-slate-800 px-3 py-1 text-slate-200">
                  {userName} ({activeRole}) · Purchases: {purchasedIds.length}
                </span>
                <button
                  type="button"
                  onClick={() => {
                    setIsLoggedIn(false);
                    setNotice("Logged out. Login is required before purchasing.");
                  }}
                  className="rounded-lg border border-slate-700 px-2.5 py-1 text-slate-300 hover:bg-slate-800"
                >
                  Logout
                </button>
              </div>
            )}
          </div>
        </div>
      </header>

      {/* Hero Section */}
      <section className="border-b border-slate-800/80 bg-gradient-to-b from-indigo-950/30 via-[#090d16] to-[#090d16] py-14">
        <div className="mx-auto max-w-7xl px-4">
          <div className="max-w-3xl">
            <span className="inline-block rounded-full border border-indigo-500/30 bg-indigo-500/10 px-3 py-1 text-xs font-medium text-indigo-300">
              Dark Tech Digital Marketplace · 15% Commission · 12:00 PM Payouts
            </span>
            <h1 className="mt-4 text-3xl font-bold tracking-tight text-white sm:text-5xl">
              Ship faster with templates, UI kits, source codes &amp; guides.
            </h1>
            <p className="mt-4 text-sm text-slate-300 sm:text-base">
              Har category ke digital products ek jagah. Sellers ko 85% earning
              aur night 12:00 PM payout cycle ke saath UPI ya Bank transfer.
            </p>
            <div className="mt-6 flex flex-wrap items-center gap-3">
              <a
                href="#explore"
                className="rounded-xl bg-indigo-600 px-5 py-3 text-sm font-semibold text-white hover:bg-indigo-500"
              >
                Explore Products
              </a>
              <a
                href="#seller-studio"
                className="rounded-xl border border-slate-700 bg-slate-900 px-5 py-3 text-sm font-semibold text-slate-200 hover:bg-slate-800"
              >
                Start Selling (15% Fee)
              </a>
            </div>
          </div>

          {/* Status & Coupon Bar */}
          <div className="mt-8 flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-slate-800 bg-slate-900/70 p-4">
            <p className="text-xs text-slate-300">{notice}</p>
            <div className="flex items-center gap-2">
              <input
                type="text"
                value={couponCode}
                onChange={(e) => setCouponCode(e.target.value)}
                placeholder="Coupon (SITE20)"
                className="rounded-lg border border-slate-700 bg-slate-950 px-3 py-1.5 text-xs text-white focus:border-indigo-500 focus:outline-none"
              />
              <button
                type="button"
                onClick={applyCoupon}
                className="rounded-lg bg-slate-800 px-3 py-1.5 text-xs font-semibold text-white hover:bg-slate-700"
              >
                Apply Coupon
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* Admin Panel (Toggleable) */}
      {showAdmin && (
        <section className="border-b border-slate-800 bg-slate-950/60 py-10">
          <div className="mx-auto max-w-7xl px-4 space-y-6">
            <div className="flex items-center justify-between">
              <h2 className="text-xl font-bold text-white">
                Admin Control Panel
              </h2>
              <span className="text-xs text-slate-400">
                Payouts scheduled at Night 12:00 PM
              </span>
            </div>

            <div className="grid gap-4 sm:grid-cols-3">
              <div className="rounded-2xl border border-slate-800 bg-slate-900 p-4">
                <p className="text-xs text-slate-400">Total Catalog Value</p>
                <p className="mt-1 text-2xl font-bold text-white">
                  ₹{totalSalesAmount}
                </p>
              </div>
              <div className="rounded-2xl border border-slate-800 bg-slate-900 p-4">
                <p className="text-xs text-slate-400">Active Users</p>
                <p className="mt-1 text-2xl font-bold text-emerald-400">128</p>
              </div>
              <div className="rounded-2xl border border-slate-800 bg-slate-900 p-4">
                <p className="text-xs text-slate-400">Pending Payouts</p>
                <p className="mt-1 text-2xl font-bold text-amber-400">
                  ₹
                  {withdrawals.reduce((sum, w) => sum + w.amount, 0)}
                </p>
              </div>
            </div>

            {/* Product Approval Queue */}
            <div className="rounded-2xl border border-slate-800 bg-slate-900 p-4">
              <h3 className="text-sm font-semibold text-white">
                Product Approval Queue
              </h3>
              <div className="mt-3 space-y-2">
                {products.map((p) => (
                  <div
                    key={p.id}
                    className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-slate-800 bg-slate-950 px-3 py-2 text-xs"
                  >
                    <div>
                      <span className="font-semibold text-white">{p.title}</span>{" "}
                      <span className="text-slate-400">by {p.creator}</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <span
                        className={
                          p.approvalStatus === "approved"
                            ? "text-emerald-400"
                            : "text-amber-400"
                        }
                      >
                        {p.approvalStatus}
                      </span>
                      {p.approvalStatus === "pending" && (
                        <button
                          type="button"
                          onClick={() => approveProduct(p.id)}
                          className="rounded-lg bg-emerald-600 px-2.5 py-1 font-semibold text-white hover:bg-emerald-500"
                        >
                          Approve
                        </button>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Withdrawal Requests Table */}
            <div className="rounded-2xl border border-slate-800 bg-slate-900 p-4">
              <h3 className="text-sm font-semibold text-white">
                Withdrawal Requests (UPI &amp; Bank Details)
              </h3>
              <div className="mt-3 overflow-x-auto">
                <table className="w-full text-left text-xs">
                  <thead>
                    <tr className="border-b border-slate-800 text-slate-400">
                      <th className="py-2 pr-4">User / Seller</th>
                      <th className="py-2 pr-4">Amount</th>
                      <th className="py-2 pr-4">Method &amp; Details</th>
                      <th className="py-2 pr-4">Schedule</th>
                      <th className="py-2">Status</th>
                    </tr>
                  </thead>
                  <tbody>
                    {withdrawals.map((w) => (
                      <tr key={w.id} className="border-b border-slate-800/60">
                        <td className="py-2.5 pr-4 font-medium text-white">
                          {w.sellerName}
                        </td>
                        <td className="py-2.5 pr-4 font-semibold text-emerald-400">
                          ₹{w.amount}
                        </td>
                        <td className="py-2.5 pr-4 text-slate-300">
                          {w.method}: {w.destination}
                        </td>
                        <td className="py-2.5 pr-4 text-slate-300">
                          {w.payoutSchedule}
                        </td>
                        <td className="py-2.5 text-amber-300">{w.status}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        </section>
      )}

      {/* Explore & Filters */}
      <main id="explore" className="mx-auto max-w-7xl px-4 py-12">
        <div className="mb-6 flex flex-wrap items-end justify-between gap-4">
          <div>
            <h2 className="text-2xl font-bold text-white">Explore Products</h2>
            <p className="text-xs text-slate-400">
              Filter by category, price range, free/paid, ya tech stack.
            </p>
          </div>
          <span className="text-xs text-slate-400">
            Showing {filteredProducts.length} products
          </span>
        </div>

        {/* Filter Controls */}
        <div className="mb-8 grid gap-3 rounded-2xl border border-slate-800 bg-slate-900/70 p-4 sm:grid-cols-2 lg:grid-cols-4">
          <div>
            <label className="block text-xs text-slate-400">Category</label>
            <select
              value={category}
              onChange={(e) => setCategory(e.target.value)}
              className="mt-1 w-full rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-xs text-white"
            >
              <option value="All">All Categories</option>
              <option value="Templates">Templates</option>
              <option value="UI Kits">UI Kits</option>
              <option value="Source Codes">Source Codes</option>
              <option value="E-books">E-books</option>
            </select>
          </div>

          <div>
            <label className="block text-xs text-slate-400">Tech Stack</label>
            <select
              value={techFilter}
              onChange={(e) => setTechFilter(e.target.value)}
              className="mt-1 w-full rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-xs text-white"
            >
              <option value="All">All Tech Stacks</option>
              <option value="Next.js + Tailwind">Next.js + Tailwind</option>
              <option value="React + TypeScript">React + TypeScript</option>
              <option value="HTML + Tailwind">HTML + Tailwind</option>
              <option value="PDF Guide">PDF Guide</option>
            </select>
          </div>

          <div>
            <label className="block text-xs text-slate-400">Free vs Paid</label>
            <select
              value={priceType}
              onChange={(e) =>
                setPriceType(e.target.value as "all" | "free" | "paid")
              }
              className="mt-1 w-full rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-xs text-white"
            >
              <option value="all">Free &amp; Paid</option>
              <option value="free">Free Only</option>
              <option value="paid">Paid Only</option>
            </select>
          </div>

          <div>
            <label className="block text-xs text-slate-400">
              Max Price: ₹{maxPrice}
            </label>
            <input
              type="range"
              min={100}
              max={1500}
              step={50}
              value={maxPrice}
              onChange={(e) => setMaxPrice(Number(e.target.value))}
              className="mt-2.5 w-full accent-indigo-500"
            />
          </div>
        </div>

        {/* Product Grid */}
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {filteredProducts.map((product) => (
            <ProductCard
              key={product.id}
              product={product}
              isLoggedIn={isLoggedIn}
              onRequireLogin={() =>
                setNotice(
                  "Login required: Product kharidne ya claim karne ke liye Customer/Seller account login karein."
                )
              }
              onBuyOrClaim={handleBuyOrClaim}
            />
          ))}
        </div>

        {/* Seller Studio & Profile Settings */}
        <section
          id="seller-studio"
          className="mt-16 grid gap-6 lg:grid-cols-2"
        >
          {/* Upload Product */}
          <form
            onSubmit={handleSellerUpload}
            className="rounded-2xl border border-slate-800 bg-slate-900 p-5 space-y-4"
          >
            <div>
              <h3 className="text-lg font-bold text-white">
                Seller Upload Studio
              </h3>
              <p className="text-xs text-slate-400">
                15% platform commission · Seller keeps 85% · Admin approval
                required before going live.
              </p>
            </div>

            <div>
              <label className="block text-xs text-slate-300">Product Title</label>
              <input
                type="text"
                value={newTitle}
                onChange={(e) => setNewTitle(e.target.value)}
                placeholder="e.g., Next.js SaaS Starter Kit"
                className="mt-1 w-full rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-xs text-white"
              />
            </div>

            <div className="grid gap-3 sm:grid-cols-3">
              <div>
                <label className="block text-xs text-slate-300">Category</label>
                <select
                  value={newCategory}
                  onChange={(e) =>
                    setNewCategory(e.target.value as DigitalProduct["category"])
                  }
                  className="mt-1 w-full rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-xs text-white"
                >
                  <option value="Templates">Templates</option>
                  <option value="UI Kits">UI Kits</option>
                  <option value="Source Codes">Source Codes</option>
                  <option value="E-books">E-books</option>
                </select>
              </div>

              <div>
                <label className="block text-xs text-slate-300">Tech Stack</label>
                <input
                  type="text"
                  value={newTech}
                  onChange={(e) => setNewTech(e.target.value)}
                  className="mt-1 w-full rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-xs text-white"
                />
              </div>

              <div>
                <label className="block text-xs text-slate-300">
                  Price (₹, 0 = Free)
                </label>
                <input
                  type="number"
                  min={0}
                  value={newPrice}
                  onChange={(e) => setNewPrice(Number(e.target.value))}
                  className="mt-1 w-full rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-xs text-white"
                />
              </div>
            </div>

            <button
              type="submit"
              className="rounded-xl bg-indigo-600 px-4 py-2.5 text-xs font-semibold text-white hover:bg-indigo-500"
            >
              Submit for Admin Approval
            </button>
          </form>

          {/* Profile & Payout Settings (Night 12:00 PM) */}
          <div className="rounded-2xl border border-slate-800 bg-slate-900 p-5 space-y-4">
            <div>
              <h3 className="text-lg font-bold text-white">
                Profile &amp; Payout Settings
              </h3>
              <p className="text-xs text-slate-400">
                Payouts are processed daily at Night 12:00 PM via saved UPI or
                Bank Account.
              </p>
            </div>

            <div className="grid gap-3 sm:grid-cols-2">
              <div>
                <label className="block text-xs text-slate-300">Full Name</label>
                <input
                  type="text"
                  value={userName}
                  onChange={(e) => setUserName(e.target.value)}
                  className="mt-1 w-full rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-xs text-white"
                />
              </div>
              <div>
                <label className="block text-xs text-slate-300">Email</label>
                <input
                  type="email"
                  value={userEmail}
                  onChange={(e) => setUserEmail(e.target.value)}
                  className="mt-1 w-full rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-xs text-white"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs text-slate-300">
                Preferred Payout Method
              </label>
              <select
                value={payoutMethod}
                onChange={(e) =>
                  setPayoutMethod(e.target.value as "UPI" | "Bank")
                }
                className="mt-1 w-full rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-xs text-white"
              >
                <option value="UPI">UPI ID</option>
                <option value="Bank">Bank Account</option>
              </select>
            </div>

            {payoutMethod === "UPI" ? (
              <div>
                <label className="block text-xs text-slate-300">UPI ID</label>
                <input
                  type="text"
                  value={upiId}
                  onChange={(e) => setUpiId(e.target.value)}
                  className="mt-1 w-full rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-xs text-white"
                />
              </div>
            ) : (
              <div>
                <label className="block text-xs text-slate-300">
                  Bank Account &amp; IFSC Details
                </label>
                <input
                  type="text"
                  value={bankAccount}
                  onChange={(e) => setBankAccount(e.target.value)}
                  className="mt-1 w-full rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-xs text-white"
                />
              </div>
            )}

            <button
              type="button"
              onClick={() =>
                setNotice(
                  `Settings saved (${payoutMethod}: ${
                    payoutMethod === "UPI" ? upiId : bankAccount
                  }). Night 12:00 PM payout cycle active.`
                )
              }
              className="rounded-xl border border-slate-700 bg-slate-800 px-4 py-2.5 text-xs font-semibold text-white hover:bg-slate-700"
            >
              Save Profile &amp; Payout Details
            </button>
          </div>
        </section>
      </main>
    </div>
  );
}
