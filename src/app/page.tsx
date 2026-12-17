"use client";

import React, { useMemo, useState } from "react";
import ProductCard from "@/components/ProductCard";
import { AccountRole, DigitalProduct, INITIAL_PRODUCTS, SAMPLE_WITHDRAWALS, WithdrawalRequest } from "@/lib/sitemarket-data";

const categories = [
  { name: "All", label: "All products", icon: "✦" },
  { name: "Templates", label: "Website templates", icon: "▣" },
  { name: "UI Kits", label: "UI kits & graphics", icon: "◈" },
  { name: "Source Codes", label: "Source code", icon: "</>" },
  { name: "E-books", label: "E-books & guides", icon: "▤" },
] as const;

export default function SiteMarketHomePage() {
  const [products, setProducts] = useState<DigitalProduct[]>(INITIAL_PRODUCTS);
  const [withdrawals] = useState<WithdrawalRequest[]>(SAMPLE_WITHDRAWALS);
  const [category, setCategory] = useState<string>("All");
  const [search, setSearch] = useState("");
  const [priceType, setPriceType] = useState<"all" | "free" | "paid">("all");
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [activeRole, setActiveRole] = useState<AccountRole>("customer");
  const [userName, setUserName] = useState("Your name");
  const [notice, setNotice] = useState("");
  const [showAdmin, setShowAdmin] = useState(false);
  const [newTitle, setNewTitle] = useState("");
  const [newPrice, setNewPrice] = useState(399);
  const [newCategory, setNewCategory] = useState<DigitalProduct["category"]>("Templates");
  const [newTech, setNewTech] = useState("Any platform");
  const [couponCode, setCouponCode] = useState("");

  const filteredProducts = useMemo(() => products.filter((p) => {
    const matchesCategory = category === "All" || p.category === category;
    const matchesSearch = `${p.title} ${p.creator} ${p.techStack}`.toLowerCase().includes(search.toLowerCase());
    const matchesPrice = priceType === "all" || (priceType === "free" ? p.isFree : !p.isFree);
    return matchesCategory && matchesSearch && matchesPrice && p.approvalStatus === "approved";
  }), [products, category, search, priceType]);

  const handleBuy = (product: DigitalProduct) => {
    if (!isLoggedIn) {
      setNotice("Please sign in or create an account before checkout.");
      return;
    }
    setNotice(`${product.title} is ready for checkout. Payment gateway will be connected in the next setup phase.`);
  };

  const uploadProduct = (event: React.FormEvent) => {
    event.preventDefault();
    if (!newTitle.trim()) return;
    const item: DigitalProduct = {
      id: `new-${Date.now()}`, title: newTitle.trim(), creator: userName,
      category: newCategory, techStack: newTech, fileType: "ZIP", price: Number(newPrice),
      isFree: Number(newPrice) === 0, rating: 5, previewUrl: "#",
      thumbnail: "https://images.unsplash.com/photo-1460925895917-afdab827c52f?auto=format&fit=crop&w=900&q=85",
      approvalStatus: "pending",
    };
    setProducts((current) => [item, ...current]);
    setNewTitle("");
    setNotice("Your product has been submitted for admin review.");
  };

  const approveProduct = (id: string) => {
    setProducts((current) => current.map((p) => p.id === id ? { ...p, approvalStatus: "approved" } : p));
    setNotice("Product approved in this demo preview.");
  };

  return (
    <div id="top" className="min-h-screen bg-[#f7f9fc] text-slate-900">
      <div className="bg-[#10264d] px-4 py-2 text-center text-xs font-medium tracking-wide text-white">
        Discover quality digital products · Create once, sell worldwide
      </div>
      <header className="sticky top-0 z-40 border-b border-slate-200/80 bg-white/90 backdrop-blur-xl">
        <div className="mx-auto flex max-w-7xl items-center justify-between gap-5 px-5 py-4">
          <a href="#top" className="flex shrink-0 items-center gap-2.5">
            <span className="grid h-10 w-10 place-items-center rounded-xl bg-gradient-to-br from-blue-700 to-blue-500 text-lg font-black text-white shadow-lg shadow-blue-200">S</span>
            <span className="text-xl font-extrabold tracking-tight text-[#12264a]">Site<span className="text-orange-500">Market</span><small className="block -mt-1 text-[9px] font-semibold uppercase tracking-[.22em] text-slate-400">Digital product hub</small></span>
          </a>
          <nav className="hidden items-center gap-8 text-sm font-semibold text-slate-600 lg:flex">
            <a className="transition hover:text-blue-700" href="#explore">Explore</a>
            <a className="transition hover:text-blue-700" href="#categories">Categories</a>
            <a className="transition hover:text-blue-700" href="#how-it-works">How it works</a>
            <a className="transition hover:text-blue-700" href="#sell">Sell on SiteMarket</a>
          </nav>
          <div className="flex items-center gap-2">
            <button onClick={() => setNotice("Wishlist is ready to be connected to your account.")} className="hidden rounded-xl border border-slate-200 px-3 py-2 text-sm font-semibold text-slate-600 hover:bg-slate-50 sm:inline-flex">♡ <span className="ml-1">Wishlist</span></button>
            {isLoggedIn ? <button onClick={() => setIsLoggedIn(false)} className="rounded-xl bg-[#10264d] px-4 py-2.5 text-sm font-bold text-white hover:bg-blue-800">My account · Log out</button> : <button onClick={() => { setActiveRole("customer"); setIsLoggedIn(true); setNotice("You are viewing the customer account demo."); }} className="rounded-xl bg-[#10264d] px-4 py-2.5 text-sm font-bold text-white shadow-lg shadow-blue-900/10 transition hover:-translate-y-0.5 hover:bg-blue-800">Sign in</button>}
          </div>
        </div>
      </header>

      <main>
        <section className="relative isolate overflow-hidden bg-[#10264d]">
          <div className="absolute inset-0 -z-10 opacity-25" style={{ backgroundImage: "radial-gradient(circle at 78% 30%, #f97316 0, transparent 24%), radial-gradient(circle at 15% 80%, #3984ff 0, transparent 35%)" }} />
          <div className="mx-auto grid max-w-7xl items-center gap-10 px-5 py-16 md:grid-cols-[1.05fr_.95fr] md:py-24">
            <div className="max-w-2xl">
              <span className="inline-flex items-center gap-2 rounded-full border border-white/20 bg-white/10 px-4 py-2 text-xs font-bold tracking-wide text-blue-100"><span className="h-2 w-2 rounded-full bg-orange-400" /> THE MARKETPLACE FOR DIGITAL CREATORS</span>
              <h1 className="mt-6 text-4xl font-black leading-[1.08] tracking-tight text-white sm:text-5xl lg:text-6xl">Your next big idea starts with the <span className="text-orange-400">right digital product.</span></h1>
              <p className="mt-6 max-w-xl text-base leading-7 text-blue-100/80 sm:text-lg">Discover ready-to-use templates, creative assets, software, source code and practical guides — all in one trusted marketplace.</p>
              <div className="mt-8 flex flex-wrap gap-3">
                <a href="#explore" className="rounded-xl bg-orange-500 px-6 py-3.5 text-sm font-extrabold text-white shadow-xl shadow-orange-950/20 transition hover:-translate-y-1 hover:bg-orange-400">Explore marketplace <span className="ml-2">→</span></a>
                <a href="#sell" className="rounded-xl border border-white/25 bg-white/10 px-6 py-3.5 text-sm font-bold text-white backdrop-blur transition hover:bg-white/15">Start selling</a>
              </div>
              <div className="mt-10 flex flex-wrap gap-7 border-t border-white/15 pt-7">
                <div><p className="text-2xl font-black text-white">All-in-one</p><p className="mt-1 text-xs text-blue-100/70">Digital marketplace</p></div>
                <div><p className="text-2xl font-black text-white">Creator-first</p><p className="mt-1 text-xs text-blue-100/70">Seller-friendly tools</p></div>
                <div><p className="text-2xl font-black text-white">Worldwide</p><p className="mt-1 text-xs text-blue-100/70">Made for every creator</p></div>
              </div>
            </div>
            <div className="relative mx-auto w-full max-w-xl">
              <div className="absolute -inset-5 rounded-[2.5rem] bg-gradient-to-br from-orange-400/30 to-blue-400/20 blur-2xl" />
              <div className="relative overflow-hidden rounded-[2rem] border border-white/20 bg-white/10 p-3 shadow-2xl backdrop-blur-xl">
                <img src="https://images.unsplash.com/photo-1558655146-d09347e92766?auto=format&fit=crop&w=1200&q=90" alt="Creative digital design workspace" className="h-[300px] w-full rounded-[1.5rem] object-cover sm:h-[390px]" />
                <div className="absolute bottom-7 left-7 right-7 rounded-2xl border border-white/60 bg-white/90 p-4 shadow-xl backdrop-blur">
                  <div className="flex items-center justify-between gap-3"><div><p className="text-xs font-bold uppercase tracking-widest text-orange-600">Creator spotlight</p><p className="mt-1 text-lg font-extrabold text-[#12264a]">Build. Launch. Grow.</p></div><span className="grid h-11 w-11 place-items-center rounded-xl bg-orange-500 text-xl text-white">✦</span></div>
                </div>
              </div>
              <div className="absolute -left-5 top-10 hidden rounded-2xl bg-white px-4 py-3 shadow-xl sm:block"><p className="text-xs font-bold text-slate-400">DESIGN ASSETS</p><p className="mt-1 text-sm font-extrabold text-[#10264d]">Made for creators</p></div>
              <div className="absolute -right-4 top-1/2 hidden rounded-2xl bg-orange-500 px-4 py-3 text-white shadow-xl sm:block"><p className="text-xs font-semibold text-orange-100">One marketplace</p><p className="text-sm font-extrabold">Endless possibilities</p></div>
            </div>
          </div>
        </section>

        <section id="categories" className="mx-auto max-w-7xl px-5 py-16">
          <div className="flex flex-wrap items-end justify-between gap-4"><div><p className="text-xs font-extrabold uppercase tracking-[.2em] text-orange-600">Browse by category</p><h2 className="mt-2 text-3xl font-black tracking-tight text-[#12264a]">Find what you need</h2><p className="mt-2 text-sm text-slate-500">Explore digital resources for your next project.</p></div><a href="#explore" className="text-sm font-bold text-blue-700 hover:text-orange-600">View all products →</a></div>
          <div className="mt-8 grid grid-cols-2 gap-4 md:grid-cols-4">
            {[
              ["Templates","Website & business templates","https://images.unsplash.com/photo-1467232004584-a241de8bcf5d?auto=format&fit=crop&w=700&q=85"],
              ["UI Kits","Interfaces & design systems","https://images.unsplash.com/photo-1559028012-481c04fa702d?auto=format&fit=crop&w=700&q=85"],
              ["Source Codes","Code, apps & starter kits","https://images.unsplash.com/photo-1555066931-4365d14bab8c?auto=format&fit=crop&w=700&q=85"],
              ["E-books","Knowledge & practical guides","https://images.unsplash.com/photo-1512820790803-83ca734da794?auto=format&fit=crop&w=700&q=85"],
            ].map(([name, desc, img]) => <button key={name} onClick={() => { setCategory(name); document.getElementById("explore")?.scrollIntoView({ behavior: "smooth" }); }} className="group overflow-hidden rounded-2xl border border-slate-200 bg-white text-left shadow-sm transition hover:-translate-y-1 hover:shadow-xl"><div className="h-32 overflow-hidden sm:h-40"><img src={img} alt={name} className="h-full w-full object-cover transition duration-500 group-hover:scale-110" /></div><div className="p-4"><h3 className="font-extrabold text-[#12264a]">{name}</h3><p className="mt-1 text-xs text-slate-500">{desc}</p></div></button>)}
          </div>
        </section>

        <section id="explore" className="border-y border-slate-200 bg-white py-16">
          <div className="mx-auto max-w-7xl px-5">
            <div className="flex flex-wrap items-end justify-between gap-4"><div><p className="text-xs font-extrabold uppercase tracking-[.2em] text-orange-600">Curated for you</p><h2 className="mt-2 text-3xl font-black tracking-tight text-[#12264a]">Explore digital products</h2><p className="mt-2 text-sm text-slate-500">Handy resources to help you create, build and grow.</p></div><span className="rounded-full bg-blue-50 px-4 py-2 text-xs font-bold text-blue-800">{filteredProducts.length} products available</span></div>
            <div className="mt-8 flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
              <div className="flex flex-wrap gap-2">{categories.map((item) => <button key={item.name} onClick={() => setCategory(item.name)} className={`rounded-full px-4 py-2.5 text-xs font-bold transition ${category === item.name ? "bg-[#10264d] text-white shadow-lg shadow-blue-900/15" : "border border-slate-200 bg-white text-slate-600 hover:border-blue-300 hover:text-blue-700"}`}>{item.label}</button>)}</div>
              <div className="flex flex-wrap gap-2"><input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Search products..." className="min-w-0 flex-1 rounded-xl border border-slate-200 bg-slate-50 px-4 py-2.5 text-sm outline-none focus:border-blue-500 lg:w-56" /><select value={priceType} onChange={(e) => setPriceType(e.target.value as "all" | "free" | "paid")} className="rounded-xl border border-slate-200 bg-slate-50 px-3 py-2.5 text-sm text-slate-700 outline-none"><option value="all">All prices</option><option value="free">Free</option><option value="paid">Paid</option></select></div>
            </div>
            <div className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">{filteredProducts.map((product) => <ProductCard key={product.id} product={product} isLoggedIn={isLoggedIn} onRequireLogin={() => setNotice("Please sign in to continue to checkout.")} onBuyOrClaim={handleBuy} />)}</div>
            {filteredProducts.length === 0 && <div className="mt-8 rounded-2xl border border-dashed border-slate-300 py-14 text-center"><p className="font-bold text-slate-700">No products found</p><p className="mt-1 text-sm text-slate-500">Try another category or search term.</p></div>}
            {notice && <div role="status" className="mt-6 flex items-center justify-between gap-3 rounded-xl border border-blue-100 bg-blue-50 px-4 py-3 text-sm text-blue-900"><span>{notice}</span><button onClick={() => setNotice("")} aria-label="Dismiss" className="font-bold">×</button></div>}
          </div>
        </section>

        <section id="how-it-works" className="mx-auto max-w-7xl px-5 py-16">
          <div className="mx-auto max-w-2xl text-center"><p className="text-xs font-extrabold uppercase tracking-[.2em] text-orange-600">Simple by design</p><h2 className="mt-2 text-3xl font-black text-[#12264a]">A better way to get things done</h2><p className="mt-3 text-sm leading-6 text-slate-500">Whether you're here to find a resource or share your work, getting started is simple.</p></div>
          <div className="mt-10 grid gap-5 md:grid-cols-3">{[["01","Discover","Browse categories and find the digital resources that fit your goals."],["02","Get access","Create an account and complete checkout for your selected product."],["03","Create & grow","Use your downloads, or open a seller account and share your own work."]].map(([n,t,d]) => <div key={n} className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm"><span className="grid h-11 w-11 place-items-center rounded-xl bg-orange-50 text-sm font-black text-orange-600">{n}</span><h3 className="mt-5 text-lg font-extrabold text-[#12264a]">{t}</h3><p className="mt-2 text-sm leading-6 text-slate-500">{d}</p></div>)}</div>
        </section>

        <section id="sell" className="bg-[#10264d] py-16 text-white">
          <div className="mx-auto grid max-w-7xl gap-10 px-5 lg:grid-cols-[.9fr_1.1fr]">
            <div className="flex flex-col justify-center"><p className="text-xs font-extrabold uppercase tracking-[.2em] text-orange-400">For creators & sellers</p><h2 className="mt-3 text-3xl font-black leading-tight sm:text-4xl">Turn your skills into digital products.</h2><p className="mt-4 max-w-lg text-sm leading-7 text-blue-100/75">Share templates, code, design assets and knowledge with customers. Apply as a seller and submit your products for review.</p><div className="mt-6 flex flex-wrap gap-3"><button onClick={() => { setActiveRole("seller"); setIsLoggedIn(true); setNotice("Seller demo account enabled. Complete the product form to submit an item."); document.getElementById("seller-studio")?.scrollIntoView({ behavior: "smooth" }); }} className="rounded-xl bg-orange-500 px-5 py-3 text-sm font-extrabold text-white hover:bg-orange-400">Become a seller →</button><span className="rounded-xl border border-white/20 px-5 py-3 text-sm font-semibold text-blue-100">Admin review for quality</span></div></div>
            <form onSubmit={uploadProduct} id="seller-studio" className="rounded-3xl border border-white/15 bg-white/10 p-6 shadow-2xl backdrop-blur-xl">
              <div className="mb-5"><h3 className="text-xl font-extrabold">Seller Studio</h3><p className="mt-1 text-xs text-blue-100/70">Submit a product for marketplace review.</p></div>
              <label className="mb-2 block text-xs font-bold text-blue-100">Product title</label><input required value={newTitle} onChange={(e) => setNewTitle(e.target.value)} placeholder="e.g. Modern portfolio website template" className="mb-4 w-full rounded-xl border border-white/15 bg-[#0b1c38] px-4 py-3 text-sm text-white outline-none placeholder:text-blue-200/40 focus:border-orange-400" />
              <div className="grid gap-4 sm:grid-cols-3"><div><label className="mb-2 block text-xs font-bold text-blue-100">Category</label><select value={newCategory} onChange={(e) => setNewCategory(e.target.value as DigitalProduct["category"])} className="w-full rounded-xl border border-white/15 bg-[#0b1c38] px-3 py-3 text-sm text-white"><option>Templates</option><option>UI Kits</option><option>Source Codes</option><option>E-books</option></select></div><div><label className="mb-2 block text-xs font-bold text-blue-100">Price (₹)</label><input type="number" min="0" value={newPrice} onChange={(e) => setNewPrice(Number(e.target.value))} className="w-full rounded-xl border border-white/15 bg-[#0b1c38] px-3 py-3 text-sm text-white" /></div><div><label className="mb-2 block text-xs font-bold text-blue-100">Format / stack</label><input value={newTech} onChange={(e) => setNewTech(e.target.value)} className="w-full rounded-xl border border-white/15 bg-[#0b1c38] px-3 py-3 text-sm text-white" /></div></div>
              <button type="submit" className="mt-5 rounded-xl bg-orange-500 px-5 py-3 text-sm font-extrabold text-white transition hover:bg-orange-400">Submit for review</button>
              <p className="mt-3 text-[11px] text-blue-100/60">Demo preview only — real seller authentication, file upload and payments need backend connection.</p>
            </form>
          </div>
        </section>

        {showAdmin && <section className="mx-auto max-w-7xl px-5 py-12"><div className="rounded-2xl border border-slate-200 bg-white p-6"><div className="flex flex-wrap items-center justify-between gap-3"><div><p className="text-xs font-bold uppercase tracking-widest text-orange-600">Marketplace management</p><h2 className="mt-1 text-2xl font-black text-[#12264a]">Admin review panel</h2></div><span className="rounded-full bg-amber-50 px-3 py-1 text-xs font-bold text-amber-700">{products.filter(p => p.approvalStatus === "pending").length} pending</span></div><div className="mt-5 space-y-3">{products.map(p => <div key={p.id} className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-slate-100 p-4"><div><p className="font-bold text-slate-800">{p.title}</p><p className="mt-1 text-xs text-slate-500">{p.creator} · {p.category} · ₹{p.price}</p></div>{p.approvalStatus === "pending" ? <button onClick={() => approveProduct(p.id)} className="rounded-lg bg-emerald-600 px-4 py-2 text-xs font-bold text-white">Approve</button> : <span className="text-xs font-bold text-emerald-600">Approved</span>}</div>)}</div><p className="mt-4 text-xs text-slate-400">Sample withdrawals: {withdrawals.length} · Real admin permissions must be enforced through Supabase.</p></div></section>}

        <section className="mx-auto max-w-7xl px-5 py-14"><div className="rounded-3xl bg-gradient-to-r from-orange-500 to-orange-400 px-7 py-10 text-center text-white shadow-xl shadow-orange-200 sm:px-12"><h2 className="text-2xl font-black sm:text-3xl">Have something great to create?</h2><p className="mx-auto mt-2 max-w-xl text-sm text-orange-50">Find your next resource or bring your own digital product to SiteMarket.</p><a href="#explore" className="mt-6 inline-flex rounded-xl bg-white px-6 py-3 text-sm font-extrabold text-orange-600 transition hover:-translate-y-1">Start exploring →</a></div></section>
      </main>

      <footer className="bg-[#0b1c38] text-blue-100">
        <div className="mx-auto grid max-w-7xl gap-9 px-5 py-12 sm:grid-cols-2 lg:grid-cols-4"><div><p className="text-2xl font-black text-white">Site<span className="text-orange-400">Market</span></p><p className="mt-3 max-w-xs text-sm leading-6 text-blue-100/60">A digital product hub for creators, makers and curious minds.</p></div><div><h3 className="font-extrabold text-white">Marketplace</h3><div className="mt-4 grid gap-2 text-sm text-blue-100/65"><a href="#explore" className="hover:text-white">Explore products</a><a href="#categories" className="hover:text-white">Categories</a><a href="#sell" className="hover:text-white">Become a seller</a></div></div><div><h3 className="font-extrabold text-white">Support</h3><div className="mt-4 grid gap-2 text-sm text-blue-100/65"><a href="mailto:support@sitemarket.in" className="hover:text-white">Contact support</a><a href="#how-it-works" className="hover:text-white">How it works</a><a href="#top" className="hover:text-white">Back to top</a></div></div><div><h3 className="font-extrabold text-white">Your account</h3><div className="mt-4 grid gap-2 text-sm text-blue-100/65"><button onClick={() => { setShowAdmin(v => !v); document.getElementById("top")?.scrollIntoView({ behavior: "smooth" }); }} className="text-left hover:text-white">{showAdmin ? "Hide admin preview" : "Admin preview"}</button><button onClick={() => { setActiveRole("customer"); setIsLoggedIn(true); setNotice("Customer account demo enabled."); }} className="text-left hover:text-white">Customer sign in</button><span className="text-xs text-blue-100/40">Role preview: {activeRole}</span></div></div></div>
        <div className="border-t border-white/10 px-5 py-5 text-center text-xs text-blue-100/40">© {new Date().getFullYear()} SiteMarket. All rights reserved.</div>
      </footer>
    </div>
  );
}
