"use client";

import { useMemo, useState } from "react";
import ProductCard from "@/components/ProductCard";
import { DigitalProduct, INITIAL_PRODUCTS } from "@/lib/sitemarket-data";

const categoryCards = [
  { name: "Templates", description: "Websites, stores & business kits", image: "https://images.unsplash.com/photo-1467232004584-a241de8bcf5d?auto=format&fit=crop&w=900&q=85" },
  { name: "UI Kits", description: "Interfaces & design systems", image: "https://images.unsplash.com/photo-1559028012-481c04fa702d?auto=format&fit=crop&w=900&q=85" },
  { name: "Source Codes", description: "Apps, code & starter kits", image: "https://images.unsplash.com/photo-1555066931-4365d14bab8c?auto=format&fit=crop&w=900&q=85" },
  { name: "E-books", description: "Knowledge & practical guides", image: "https://images.unsplash.com/photo-1512820790803-83ca734da794?auto=format&fit=crop&w=900&q=85" },
] as const;

export default function SiteMarketHomePage() {
  const [category, setCategory] = useState("All");
  const [search, setSearch] = useState("");
  const [priceType, setPriceType] = useState<"all" | "free" | "paid">("all");
  const [notice, setNotice] = useState("");

  const filteredProducts = useMemo(() => INITIAL_PRODUCTS.filter((product) => {
    const matchesCategory = category === "All" || product.category === category;
    const matchesSearch = (product.title + " " + product.creator + " " + product.techStack).toLowerCase().includes(search.toLowerCase());
    const matchesPrice = priceType === "all" || (priceType === "free" ? product.isFree : !product.isFree);
    return matchesCategory && matchesSearch && matchesPrice && product.approvalStatus === "approved";
  }), [category, search, priceType]);

  const requireSignIn = () => {
    window.location.assign("/sign-in?next=checkout");
  };

  return (
    <div id="top" className="min-h-screen bg-[#f7f1e8] text-stone-900">
      <div className="bg-[#24152f] px-4 py-2 text-center text-xs font-semibold tracking-wide text-white">
        Discover quality digital products · Create once, sell worldwide
      </div>
      <header className="sticky top-0 z-40 border-b border-stone-200/80 bg-white/90 backdrop-blur-xl">
        <div className="mx-auto flex max-w-7xl items-center justify-between gap-5 px-5 py-4">
          <a href="#top" className="flex shrink-0 items-center gap-2.5" aria-label="SiteMarket home">
            <span className="relative grid h-11 w-11 shrink-0 place-items-center rounded-2xl bg-gradient-to-br from-[#f5b34b] via-[#e58a36] to-[#bd542f] shadow-[0_8px_24px_rgba(190,91,48,.32)] ring-1 ring-white/50"><svg viewBox="0 0 48 48" className="h-8 w-8" fill="none" aria-hidden="true"><path d="M15 17v-3.5a9 9 0 0 1 18 0V17" stroke="#321d35" strokeWidth="3.2" strokeLinecap="round"/><path d="M10 17.5h28l2.2 23H7.8L10 17.5Z" fill="#321d35"/><path d="M29.8 23.2c-1.3-1.3-3-1.9-5.2-1.9-3 0-5 1.4-5 3.6 0 5 10.4 2.1 10.4 7.2 0 2.2-2.1 3.8-5.3 3.8-2.4 0-4.5-.8-6-2.3" stroke="#f6b64f" strokeWidth="2.7" strokeLinecap="round"/><path d="m37 8 1.4 3.1 3.1 1.4-3.1 1.4L37 17l-1.4-3.1-3.1-1.4 3.1-1.4L37 8Z" fill="#fff1cc"/></svg></span>
            <span className="text-xl font-extrabold tracking-tight text-[#2b1b32]">Site<span className="text-orange-500">Market</span><small className="-mt-1 block text-[9px] font-semibold uppercase tracking-[.22em] text-stone-400">Digital product hub</small></span>
          </a>
          <nav className="hidden items-center gap-8 text-sm font-semibold text-stone-600 lg:flex">
            <a className="transition hover:text-amber-700" href="#explore">Explore</a>
            <a className="transition hover:text-amber-700" href="#categories">Categories</a>
            <a className="transition hover:text-amber-700" href="#how-it-works">How it works</a>
            <a className="transition hover:text-amber-700" href="#sell">Sell on SiteMarket</a>
          </nav>
          <div className="flex items-center gap-2">
            <a href="/sign-in" className="rounded-xl bg-[#24152f] px-4 py-2.5 text-sm font-bold text-white shadow-lg shadow-amber-900/10 transition hover:-transtone-y-0.5 hover:bg-amber-800">Sign in</a>
          </div>
        </div>
      </header>

      <main>
        <section className="relative isolate overflow-hidden bg-[#24152f]">
          <div className="absolute inset-0 -z-10 opacity-25" style={{ backgroundImage: "radial-gradient(circle at 78% 30%, #f97316 0, transparent 24%), radial-gradient(circle at 15% 80%, #d97745 0, transparent 35%)" }} />
          <div className="mx-auto grid max-w-7xl items-center gap-10 px-5 py-16 md:grid-cols-[1.05fr_.95fr] md:py-24">
            <div className="max-w-2xl">
              <span className="inline-flex items-center gap-2 rounded-full border border-white/20 bg-white/10 px-4 py-2 text-xs font-bold tracking-wide text-amber-100"><span className="h-2 w-2 rounded-full bg-orange-400" /> THE MARKETPLACE FOR DIGITAL CREATORS</span>
              <h1 className="mt-6 text-4xl font-black leading-[1.08] tracking-tight text-white sm:text-5xl lg:text-6xl">Your next big idea starts with the <span className="text-orange-400">right digital product.</span></h1>
              <p className="mt-6 max-w-xl text-base leading-7 text-amber-100/80 sm:text-lg">Discover ready-to-use templates, creative assets, software, source code and practical guides — all in one marketplace.</p>
              <div className="mt-8 flex flex-wrap gap-3">
                <a href="#explore" className="rounded-xl bg-orange-500 px-6 py-3.5 text-sm font-extrabold text-white shadow-xl shadow-orange-950/20 transition hover:-transtone-y-1 hover:bg-orange-400">Explore marketplace <span className="ml-2">→</span></a>
                <a href="#sell" className="rounded-xl border border-white/25 bg-white/10 px-6 py-3.5 text-sm font-bold text-white backdrop-blur transition hover:bg-white/15">Start selling</a>
              </div>
              <div className="mt-10 flex flex-wrap gap-7 border-t border-white/15 pt-7">
                <div><p className="text-2xl font-black text-white">All-in-one</p><p className="mt-1 text-xs text-amber-100/70">Digital marketplace</p></div>
                <div><p className="text-2xl font-black text-white">Creator-first</p><p className="mt-1 text-xs text-amber-100/70">Seller-friendly tools</p></div>
                <div><p className="text-2xl font-black text-white">Worldwide</p><p className="mt-1 text-xs text-amber-100/70">Made for every creator</p></div>
              </div>
            </div>
            <div className="relative mx-auto w-full max-w-xl hero-art">
              <div className="absolute -inset-5 rounded-[2.5rem] bg-gradient-to-br from-orange-400/30 to-amber-400/20 blur-2xl" />
              <div className="relative overflow-hidden rounded-[2rem] border border-white/20 bg-white/10 p-3 shadow-2xl backdrop-blur-xl">
                <img src="https://images.unsplash.com/photo-1558655146-d09347e92766?auto=format&fit=crop&w=1200&q=90" alt="Creative digital design workspace" className="h-[300px] w-full rounded-[1.5rem] object-cover sm:h-[390px]" />
                <div className="absolute bottom-7 left-7 right-7 rounded-2xl border border-white/60 bg-white/90 p-4 shadow-xl backdrop-blur">
                  <div className="flex items-center justify-between gap-3"><div><p className="text-xs font-bold uppercase tracking-widest text-orange-600">Creator spotlight</p><p className="mt-1 text-lg font-extrabold text-[#2b1b32]">Build. Launch. Grow.</p></div><span className="grid h-11 w-11 place-items-center rounded-xl bg-orange-500 text-xl text-white">✦</span></div>
                </div>
              </div>
              <div className="absolute -left-5 top-10 hidden rounded-2xl bg-white px-4 py-3 shadow-xl sm:block"><p className="text-xs font-bold text-stone-400">DESIGN ASSETS</p><p className="mt-1 text-sm font-extrabold text-[#24152f]">Made for creators</p></div>
              <div className="absolute -right-4 top-1/2 hidden rounded-2xl bg-orange-500 px-4 py-3 text-white shadow-xl sm:block"><p className="text-xs font-semibold text-orange-100">One marketplace</p><p className="text-sm font-extrabold">Endless possibilities</p></div>
            </div>
          </div>
        </section>

        <section id="categories" className="mx-auto max-w-7xl px-5 py-16">
          <div className="flex flex-wrap items-end justify-between gap-4"><div><p className="text-xs font-extrabold uppercase tracking-[.2em] text-orange-600">Browse by category</p><h2 className="mt-2 text-3xl font-black tracking-tight text-[#2b1b32]">Find what you need</h2><p className="mt-2 text-sm text-stone-500">Explore digital resources for your next project.</p></div><a href="#explore" className="text-sm font-bold text-amber-700 hover:text-orange-600">View all products →</a></div>
          <div className="mt-8 grid grid-cols-2 gap-4 md:grid-cols-4">
            {categoryCards.map((item) => <button key={item.name} onClick={() => { setCategory(item.name); document.getElementById("explore")?.scrollIntoView({ behavior: "smooth" }); }} className="group overflow-hidden rounded-2xl border border-stone-200 bg-white text-left shadow-sm transition hover:-transtone-y-1 hover:shadow-xl"><div className="h-32 overflow-hidden sm:h-40"><img src={item.image} alt={item.name} className="h-full w-full object-cover transition duration-500 group-hover:scale-110" /></div><div className="p-4"><h3 className="font-extrabold text-[#2b1b32]">{item.name}</h3><p className="mt-1 text-xs text-stone-500">{item.description}</p></div></button>)}
          </div>
        </section>

        <section id="explore" className="border-y border-stone-200 bg-white py-16">
          <div className="mx-auto max-w-7xl px-5">
            <div className="flex flex-wrap items-end justify-between gap-4"><div><p className="text-xs font-extrabold uppercase tracking-[.2em] text-orange-600">Curated for you</p><h2 className="mt-2 text-3xl font-black tracking-tight text-[#2b1b32]">Explore digital products</h2><p className="mt-2 text-sm text-stone-500">Handy resources to help you create, build and grow.</p></div><span className="rounded-full bg-amber-50 px-4 py-2 text-xs font-bold text-amber-800">{filteredProducts.length} products available</span></div>
            <div className="mt-8 flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
              <div className="flex flex-wrap gap-2">{["All", "Templates", "UI Kits", "Source Codes", "E-books"].map((item) => <button key={item} onClick={() => setCategory(item)} className={"rounded-full px-4 py-2.5 text-xs font-bold transition " + (category === item ? "bg-[#24152f] text-white shadow-lg shadow-amber-900/15" : "border border-stone-200 bg-white text-stone-600 hover:border-amber-300 hover:text-amber-700")}>{item}</button>)}</div>
              <div className="flex flex-wrap gap-2"><input value={search} onChange={(event) => setSearch(event.target.value)} placeholder="Search products..." className="min-w-0 flex-1 rounded-xl border border-stone-200 bg-stone-50 px-4 py-2.5 text-sm outline-none focus:border-amber-500 lg:w-56" /><select value={priceType} onChange={(event) => setPriceType(event.target.value as "all" | "free" | "paid")} className="rounded-xl border border-stone-200 bg-stone-50 px-3 py-2.5 text-sm text-stone-700 outline-none"><option value="all">All prices</option><option value="free">Free</option><option value="paid">Paid</option></select></div>
            </div>
            <div className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">{filteredProducts.map((product: DigitalProduct) => <ProductCard key={product.id} product={product} isLoggedIn={false} onRequireLogin={requireSignIn} onBuyOrClaim={requireSignIn} />)}</div>
            {filteredProducts.length === 0 && <div className="mt-8 rounded-2xl border border-dashed border-stone-300 py-14 text-center"><p className="font-bold text-stone-700">No products found</p><p className="mt-1 text-sm text-stone-500">Try another category or search term.</p></div>}
            {notice && <div role="status" className="mt-6 rounded-xl border border-amber-100 bg-amber-50 px-4 py-3 text-sm text-amber-900">{notice}<button onClick={() => setNotice("")} className="ml-3 font-bold" aria-label="Dismiss">×</button></div>}
          </div>
        </section>

        <section id="how-it-works" className="mx-auto max-w-7xl px-5 py-16">
          <div className="mx-auto max-w-2xl text-center"><p className="text-xs font-extrabold uppercase tracking-[.2em] text-orange-600">Simple by design</p><h2 className="mt-2 text-3xl font-black text-[#2b1b32]">A better way to get things done</h2><p className="mt-3 text-sm leading-6 text-stone-500">Whether you are here to find a resource or share your work, getting started is simple.</p></div>
          <div className="mt-10 grid gap-5 md:grid-cols-3">{[["01", "Discover", "Browse categories and find the digital resources that fit your goals."], ["02", "Get access", "Create an account and complete checkout for your selected product."], ["03", "Create & grow", "Use your downloads, or apply for a seller account and share your own work."]].map(([number, title, description]) => <div key={number} className="rounded-2xl border border-stone-200 bg-white p-6 shadow-sm"><span className="grid h-11 w-11 place-items-center rounded-xl bg-orange-50 text-sm font-black text-orange-600">{number}</span><h3 className="mt-5 text-lg font-extrabold text-[#2b1b32]">{title}</h3><p className="mt-2 text-sm leading-6 text-stone-500">{description}</p></div>)}</div>
        </section>

        <section id="sell" className="bg-[#24152f] py-16 text-white">
          <div className="mx-auto grid max-w-7xl items-center gap-8 px-5 lg:grid-cols-[1fr_auto]">
            <div><p className="text-xs font-extrabold uppercase tracking-[.2em] text-orange-400">For creators & sellers</p><h2 className="mt-3 max-w-2xl text-3xl font-black leading-tight sm:text-4xl">Turn your skills into digital products.</h2><p className="mt-4 max-w-xl text-sm leading-7 text-amber-100/75">Apply to become a seller, share your templates, code and creative assets, and manage your products from a private seller workspace. Every seller application is reviewed by SiteMarket.</p></div>
            <a href="/sign-in?intent=seller" className="inline-flex items-center justify-center rounded-xl bg-orange-500 px-6 py-3.5 text-sm font-extrabold text-white shadow-xl transition hover:-transtone-y-1 hover:bg-orange-400">Apply to sell <span className="ml-2">→</span></a>
          </div>
        </section>

        <section className="mx-auto max-w-7xl px-5 py-14"><div className="rounded-3xl bg-gradient-to-r from-orange-500 to-orange-400 px-7 py-10 text-center text-white shadow-xl shadow-orange-200 sm:px-12"><h2 className="text-2xl font-black sm:text-3xl">Have something great to create?</h2><p className="mx-auto mt-2 max-w-xl text-sm text-orange-50">Find your next resource or bring your own digital product to SiteMarket.</p><a href="#explore" className="mt-6 inline-flex rounded-xl bg-white px-6 py-3 text-sm font-extrabold text-orange-600 transition hover:-transtone-y-1">Start exploring →</a></div></section>
      </main>

      <footer className="bg-[#1b1023] text-amber-100">
        <div className="mx-auto grid max-w-7xl gap-9 px-5 py-12 sm:grid-cols-2 lg:grid-cols-4">
          <div><p className="text-2xl font-black text-white">Site<span className="text-orange-400">Market</span></p><p className="mt-3 max-w-xs text-sm leading-6 text-amber-100/60">A digital product hub for creators, makers and curious minds.</p></div>
          <div><h3 className="font-extrabold text-white">Marketplace</h3><div className="mt-4 grid gap-2 text-sm text-amber-100/65"><a href="#explore" className="hover:text-white">Explore products</a><a href="#categories" className="hover:text-white">Categories</a><a href="#sell" className="hover:text-white">Become a seller</a></div></div>
          <div><h3 className="font-extrabold text-white">Support</h3><div className="mt-4 grid gap-2 text-sm text-amber-100/65"><a href="mailto:support@sitemarket.in" className="hover:text-white">Contact support</a><a href="#how-it-works" className="hover:text-white">How it works</a><a href="#top" className="hover:text-white">Back to top</a></div></div>
          <div><h3 className="font-extrabold text-white">Your account</h3><div className="mt-4 grid gap-2 text-sm text-amber-100/65"><a href="/sign-in" className="hover:text-white">Sign in / Register</a><a href="/sign-in?intent=seller" className="hover:text-white">Seller application</a></div></div>
        </div>
        <div className="border-t border-white/10 px-5 py-5 text-center text-xs text-amber-100/40">© {new Date().getFullYear()} SiteMarket. All rights reserved.</div>
      </footer>
    </div>
  );
}
