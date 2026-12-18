"use client";

import { useEffect, useMemo, useState } from "react";
import ProductCard from "@/components/ProductCard";
import { DigitalProduct, INITIAL_PRODUCTS, mapPublishedProduct } from "@/lib/sitemarket-data";
import { getSupabaseBrowserClient } from "@/lib/supabase-browser";
import { readCart } from "@/lib/cart";

const quickCategories = [
  ["E-Books", "https://images.unsplash.com/photo-1544947950-fa07a98d237f?auto=format&fit=crop&w=240&q=80"],
  ["Images", "https://images.unsplash.com/photo-1542038784456-1ea8e935640e?auto=format&fit=crop&w=240&q=80"],
  ["Banners", "https://images.unsplash.com/photo-1558655146-9f40138edFEB?auto=format&fit=crop&w=240&q=80"],
  ["Websites", "https://images.unsplash.com/photo-1467232004584-a241de8bcf5d?auto=format&fit=crop&w=240&q=80"],
  ["Templates", "https://images.unsplash.com/photo-1507238691740-187a5b1d37b8?auto=format&fit=crop&w=240&q=80"],
  ["Courses", "https://images.unsplash.com/photo-1522202176988-66273c2fd55f?auto=format&fit=crop&w=240&q=80"],
  ["Software", "https://images.unsplash.com/photo-1518770660439-4636190af475?auto=format&fit=crop&w=240&q=80"],
  ["Creative Assets", "https://images.unsplash.com/photo-1561070791-2526d30994b5?auto=format&fit=crop&w=240&q=80"],
  ["Best Deals", "https://images.unsplash.com/photo-1607082348824-0a96f2a4b9da?auto=format&fit=crop&w=240&q=80"],
] as const;

const categoryCards = [
  { name: "Online Courses", description: "Learn from experts", image: "https://images.unsplash.com/photo-1522202176988-66273c2fd55f?auto=format&fit=crop&w=900&q=85", category: "E-books", icon: "✦" },
  { name: "Digital Products", description: "Instant download", image: "https://images.unsplash.com/photo-1544256718-3bcf237f3974?auto=format&fit=crop&w=900&q=85", category: "Templates", icon: "⇩" },
  { name: "Creative Assets", description: "Design with ease", image: "https://images.unsplash.com/photo-1561070791-2526d30994b5?auto=format&fit=crop&w=900&q=85", category: "UI Kits", icon: "✎" },
  { name: "Templates", description: "Build faster", image: "https://images.unsplash.com/photo-1507238691740-187a5b1d37b8?auto=format&fit=crop&w=900&q=85", category: "Templates", icon: "▦" },
] as const;

function BrandMark() {
  return <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-gradient-to-br from-[#FBB03B] to-[#E07A16] text-2xl font-extrabold text-[#1B0D26] shadow-lg shadow-amber-500/20 transition group-hover:scale-105">S</span>;
}

export default function SiteMarketHomePage() {
  const [category, setCategory] = useState("All");
  const [search, setSearch] = useState("");
  const [priceType, setPriceType] = useState<"all" | "free" | "paid">("all");
  const [sortBy, setSortBy] = useState("popular");
  const [publishedProducts, setPublishedProducts] = useState<DigitalProduct[]>([]);
  const [cartCount, setCartCount] = useState(0);
  useEffect(() => {
    const syncCart = () => setCartCount(readCart().length);
    syncCart();
    window.addEventListener("sitemarket-cart-updated", syncCart);
    window.addEventListener("storage", syncCart);
    return () => {
      window.removeEventListener("sitemarket-cart-updated", syncCart);
      window.removeEventListener("storage", syncCart);
    };
  }, []);
  useEffect(() => {
    let active = true;
    try {
      getSupabaseBrowserClient()
        .from("products")
        .select("id,title,category,price,cover_image_url,description,sellers(store_name)")
        .eq("status", "published")
        .order("created_at", { ascending: false })
        .limit(60)
        .then(({ data, error }) => {
          if (active && !error && data) setPublishedProducts(data.map((row) => mapPublishedProduct(row as Parameters<typeof mapPublishedProduct>[0])));
        });
    } catch { /* The static catalogue remains available if Supabase is not configured. */ }
    return () => { active = false; };
  }, []);
  const catalogProducts = useMemo(() => [...publishedProducts, ...INITIAL_PRODUCTS], [publishedProducts]);
  const filteredProducts = useMemo(() => catalogProducts.filter((product) => {
    const matchesCategory = category === "All" || product.category === category;
    const matchesSearch = (product.title + " " + product.creator + " " + product.techStack).toLowerCase().includes(search.toLowerCase());
    const matchesPrice = priceType === "all" || (priceType === "free" ? product.isFree : !product.isFree);
    return matchesCategory && matchesSearch && matchesPrice && product.approvalStatus === "approved";
  }).sort((a,b) => sortBy === "newest" ? b.id.localeCompare(a.id) : sortBy === "price-low" ? a.price-b.price : sortBy === "price-high" ? b.price-a.price : b.rating-a.rating), [catalogProducts, category, search, priceType, sortBy]);
  const goExplore = () => document.getElementById("explore")?.scrollIntoView({ behavior: "smooth" });
  const requireSignIn = () => window.location.assign("/sign-in?next=checkout");

  return <div id="top" className="min-h-screen overflow-x-hidden bg-[#FDF6EE] text-[#1E132A]">
    <header className="sticky top-0 z-50 border-b border-white/10 bg-[#1B0D26]/95 text-white shadow-xl backdrop-blur-md">
      <div className="mx-auto flex h-20 max-w-7xl items-center justify-between gap-4 px-4 sm:px-6 lg:px-8">
        <a href="#top" className="group flex shrink-0 items-center gap-3" aria-label="SiteMarket home">
          <BrandMark />
          <span><b className="block text-xl font-extrabold leading-none tracking-tight"><span className="text-white">Site</span><span className="text-[#F5A623]">Market</span></b><small className="mt-1 block text-[10px] uppercase tracking-[.22em] text-amber-200/80">Buy · Sell · Grow</small></span>
        </a>
        <nav className="hidden items-center gap-5 text-sm font-medium text-gray-200 xl:flex">
          <a href="#top" className="flex items-center gap-2 rounded-full border border-[#F5A623]/60 bg-[#2E183D] px-4 py-2 text-white">Home</a>
          <a href="#categories" className="flex items-center gap-1.5 transition hover:text-[#F5A623]">Categories⌄</a>
          <a href="#explore" className="flex items-center gap-1.5 transition hover:text-[#F5A623]">Best Deals</a>
          <a href="#masterclass" className="flex items-center gap-1.5 transition hover:text-[#F5A623]">Masterclass</a>
          <a href="#collections" className="flex items-center gap-1.5 transition hover:text-[#F5A623]">Collections</a>
          <a href="#contact" className="flex items-center gap-1.5 transition hover:text-[#F5A623]">Contact</a>
        </nav>
        <div className="flex shrink-0 items-center gap-3">
          <a href="/cart" aria-label="Shopping cart" className="relative rounded-full border border-white/15 bg-white/5 p-3 transition hover:border-[#F5A623]"><span aria-hidden="true">Cart</span><span className="absolute -right-1 -top-1 flex h-5 min-w-5 items-center justify-center rounded-full bg-red-500 px-1 text-[11px] font-bold">{cartCount}</span></a>
          <a href="/sign-in" className="flex items-center gap-2 rounded-full border border-[#F5A623] bg-[#2B1539] px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-[#F5A623] hover:text-[#1B0D26] sm:px-5"><span aria-hidden="true" className="text-[#F5A623]">●</span> <span>Sign In</span></a>
        </div>
      </div>
    </header>

    <main>
      <section className="relative overflow-hidden bg-[radial-gradient(circle_at_75%_40%,#5B2A59_0%,#2B1338_55%,#1A0B24_100%)] pb-36 pt-12 text-white">
        <div className="pointer-events-none absolute -right-10 top-10 h-96 w-96 rounded-full bg-amber-500/20 blur-3xl" />
        <div className="pointer-events-none absolute -bottom-10 left-10 h-80 w-80 rounded-full bg-purple-600/20 blur-3xl" />
        <div className="relative z-10 mx-auto grid max-w-7xl items-center gap-10 px-4 sm:px-6 lg:grid-cols-12 lg:px-8">
          <div className="space-y-6 lg:col-span-7">
            <div className="inline-flex items-center gap-2 rounded-full border border-amber-400/30 bg-white/10 px-4 py-1.5 text-xs font-semibold tracking-wide text-amber-200"><span className="flex h-5 w-5 items-center justify-center rounded-full bg-[#F5A623] text-[#1B0D26]">★</span>India’s Premier Digital Marketplace</div>
            <h1 className="text-4xl font-extrabold leading-tight tracking-tight sm:text-5xl lg:text-6xl">Discover. <span className="text-[#F5A623]">Shop.</span> Earn.</h1>
            <p className="max-w-xl text-base leading-relaxed text-gray-200/90 sm:text-lg">Your one-stop destination for courses, digital products, creative assets and more. <span className="font-semibold text-[#F5A623]">Buy, Sell</span> and grow together!</p>
            <div className="flex flex-wrap items-center gap-x-5 gap-y-3 pt-1 text-sm text-gray-200"><span><b className="mr-2 text-[#F5A623]">ϟ</b>Instant Access</span><span className="text-white/20">|</span><span><b className="mr-2 text-[#F5A623]">⬟</b>Secure Payments</span><span className="text-white/20">|</span><span><b className="mr-2 text-[#F5A623]">♧</b>24/7 Support</span></div>
            <form className="max-w-xl pt-2" onSubmit={(event) => { event.preventDefault(); goExplore(); }}>
              <div className="flex items-center rounded-full border-2 border-amber-400/40 bg-[#FFF9F2] p-1.5 shadow-2xl"><span className="pl-4 pr-2 text-xl text-gray-400">⌕</span><input value={search} onChange={(event) => setSearch(event.target.value)} placeholder="Search for courses, products, and more..." className="w-full min-w-0 bg-transparent py-2.5 text-sm text-gray-800 outline-none placeholder:text-gray-500" /><button type="submit" className="flex shrink-0 items-center gap-2 rounded-full bg-gradient-to-r from-[#FBB03B] to-[#F59E0B] px-5 py-3 text-sm font-bold text-[#1B0D26] shadow-md transition hover:scale-105 hover:from-[#F59E0B] hover:to-[#D97706] sm:px-7">⌕ <span className="hidden sm:inline">Search</span></button></div>
            </form>
          </div>
          <div className="flex flex-col items-center justify-center lg:col-span-5">
            <div className="w-full max-w-md animate-[floatSite_5s_ease-in-out_infinite] rounded-3xl border border-amber-300/30 bg-gradient-to-br from-white/15 to-white/5 p-6 shadow-2xl backdrop-blur-md">
              <div className="mb-4 grid grid-cols-3 gap-3">
                <div className="-rotate-6 transform overflow-hidden rounded-2xl border border-white/20 shadow-lg"><img src="https://images.unsplash.com/photo-1467232004584-a241de8bcf5d?auto=format&fit=crop&w=360&q=85" alt="Website design" className="h-24 w-full object-cover" /><p className="bg-orange-500 py-2 text-center text-[11px] font-bold text-white">Websites</p></div>
                <div className="translate-y-2 transform overflow-hidden rounded-2xl border border-white/20 shadow-lg"><img src="https://images.unsplash.com/photo-1522202176988-66273c2fd55f?auto=format&fit=crop&w=360&q=85" alt="Online courses" className="h-24 w-full object-cover" /><p className="bg-rose-600 py-2 text-center text-[11px] font-bold text-white">Courses</p></div>
                <div className="rotate-6 transform overflow-hidden rounded-2xl border border-white/20 shadow-lg"><img src="https://images.unsplash.com/photo-1561070791-2526d30994b5?auto=format&fit=crop&w=360&q=85" alt="Creative assets" className="h-24 w-full object-cover" /><p className="bg-indigo-600 py-2 text-center text-[11px] font-bold text-white">Assets</p></div>
              </div>
              <div className="mt-2 flex items-center justify-between rounded-2xl border border-amber-400/40 bg-[#1B0D26]/80 p-4">
                <div className="flex items-center gap-3"><BrandMark /><div><h4 className="text-sm font-bold text-white">SiteMarket Verified</h4><p className="text-xs text-amber-300">Digital Products Marketplace</p></div></div>
                <span className="rounded-full bg-amber-400/20 px-3 py-1 text-xs font-bold text-amber-300">PRO</span>
              </div>
            </div>
            <p className="mt-4 self-end pr-4 font-[cursive] text-2xl italic text-amber-200/90 sm:text-3xl">Smart Choice for a Better Tomorrow</p>
          </div>
        </div>
      </section>

      <section id="categories" className="relative z-20 mx-auto -mt-20 max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="rounded-3xl border border-amber-900/10 bg-[#FFF9F3] p-4 shadow-xl sm:p-6"><div className="grid grid-cols-3 gap-3 sm:grid-cols-5 sm:gap-4 lg:grid-cols-9">
          {quickCategories.map(([name, image]) => <button key={name} onClick={() => { setCategory(name === "Best Deals" ? "All" : name === "E-Books" ? "E-books" : name); goExplore(); }} className="group rounded-2xl border border-transparent bg-[#F5E6D3]/60 p-2 text-center shadow-sm transition duration-300 hover:border-[#F5A623] hover:bg-white hover:shadow-md"><span className="mx-auto block h-14 w-14 overflow-hidden rounded-xl shadow-sm transition group-hover:scale-110"><img src={image} alt={name} className="h-full w-full object-cover" /></span><span className="mt-2.5 block text-xs font-bold text-gray-800">{name}</span></button>)}
        </div></div>
      </section>

      <section id="collections" className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
        <div className="mb-10 flex flex-col items-center justify-between gap-4 md:flex-row">
          <div className="hidden w-40 md:block" />
          <div className="text-center"><div className="mb-1 flex items-center justify-center gap-2 text-[#F5A623]"><span className="h-px w-12 bg-amber-300" /><span className="h-1.5 w-1.5 rounded-full bg-[#F5A623]" /><span className="h-px w-12 bg-amber-300" /></div><h2 className="text-3xl font-extrabold text-[#2B1338] sm:text-4xl">Trending <span className="text-[#E08A1E]">Categories</span></h2><p className="mt-1 text-sm text-gray-600">Explore our top categories and find what you love!</p></div>
          <a href="#explore" className="inline-flex items-center gap-2 rounded-full border border-[#F5A623]/50 bg-[#241130] px-5 py-2.5 text-xs font-semibold text-white transition hover:bg-[#F5A623] hover:text-[#1B0D26]">View All Categories →</a>
        </div>
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">{categoryCards.map((item) => <button key={item.name} onClick={() => { setCategory(item.category); goExplore(); }} className="group relative h-52 cursor-pointer overflow-hidden rounded-2xl text-left shadow-lg"><img src={item.image} alt={item.name} className="h-full w-full object-cover transition duration-500 group-hover:scale-110" /><span className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/30 to-transparent" /><span className="absolute bottom-4 left-4 right-4 flex items-center gap-3 text-white"><span className="h-10 w-10 overflow-hidden rounded-xl border border-white/20 bg-white/15 backdrop-blur-md"><img src={item.image} alt="" className="h-full w-full object-cover" /></span><span><b className="block text-base leading-tight">{item.name}</b><small className="text-xs text-gray-300">{item.description}</small></span></span></button>)}</div>
      </section>

      <section id="explore" className="bg-[#FFF9F3] px-4 py-16 sm:px-6 lg:px-8">
        <div className="mx-auto max-w-7xl">
          <div className="flex flex-col items-start justify-between gap-4 sm:flex-row sm:items-end"><div><small className="font-extrabold tracking-[2px] text-[#D77727]">THE MARKETPLACE</small><h2 className="my-2 text-3xl font-black tracking-tight text-[#2B1338]">Explore Digital Products</h2><p className="text-sm text-gray-600">Discover resources made to help you create, launch and grow.</p></div><span className="rounded-full bg-[#F7E6D5] px-4 py-2 text-xs font-extrabold text-[#6A3D50]">{filteredProducts.length} products available</span></div>
          <div className="my-7 flex flex-col justify-between gap-4 sm:flex-row"><div className="flex flex-wrap gap-2">{["All", "E-books", "Images", "Banners", "Websites", "Templates", "Courses", "Software", "Creative Assets", "UI Kits", "Source Codes"].map((item) => <button key={item} onClick={() => setCategory(item)} className={`rounded-full border px-4 py-2.5 text-xs font-bold transition ${category === item ? "border-[#2B1539] bg-[#2B1539] text-white" : "border-[#ead6c6] bg-white text-[#594558] hover:border-[#F5A623]"}`}>{item}</button>)}</div><div className="flex flex-wrap gap-2"><select value={priceType} onChange={(event) => setPriceType(event.target.value as "all" | "free" | "paid")} className="rounded-xl border border-[#ead6c6] bg-white px-4 py-2 text-sm text-[#594558]"><option value="all">All prices</option><option value="free">Free</option><option value="paid">Paid</option></select><select value={sortBy} onChange={(event) => setSortBy(event.target.value)} className="rounded-xl border border-[#ead6c6] bg-white px-4 py-2 text-sm text-[#594558]"><option value="popular">Top rated</option><option value="newest">Newest</option><option value="price-low">Price: low to high</option><option value="price-high">Price: high to low</option></select></div></div>
          <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">{filteredProducts.map((product: DigitalProduct) => <ProductCard key={product.id} product={product} isLoggedIn={false} onRequireLogin={requireSignIn} onBuyOrClaim={requireSignIn} />)}</div>
          {filteredProducts.length === 0 && <p className="py-12 text-center text-[#725b6e]">No products found. Try another search or category.</p>}
        </div>
      </section>

      <section id="masterclass" className="bg-[#F5E6D3] px-4 py-16 text-center sm:px-6"><small className="font-extrabold tracking-[2px] text-[#D77727]">HOW IT WORKS</small><h2 className="mb-8 mt-2 text-3xl font-black text-[#2B1338]">One marketplace. Endless possibilities.</h2><div className="mx-auto grid max-w-6xl gap-5 text-left md:grid-cols-3">{[["01","Discover","Explore quality digital resources for your next idea."],["02","Get access","Sign in and get your selected digital products."],["03","Grow together","Become a seller and share your creativity worldwide."]].map(([n,title,desc]) => <article key={n} className="rounded-2xl border border-[#f1d7c0] bg-[#fffaf4] p-6 shadow-lg shadow-[#77442b]/5"><b className="flex h-11 w-11 items-center justify-center rounded-xl bg-[#FCE0BD] text-[#B45B22]">{n}</b><h3 className="mt-4 text-lg font-bold text-[#2B1338]">{title}</h3><p className="mt-1 text-sm leading-relaxed text-[#806f7c]">{desc}</p></article>)}</div></section>
      <section id="sell" className="mx-auto my-14 flex max-w-6xl flex-col items-start justify-between gap-6 rounded-3xl bg-gradient-to-r from-[#2B1732] to-[#5C2858] px-7 py-10 text-white shadow-2xl shadow-[#43203b]/20 sm:flex-row sm:items-center sm:px-12"><div><small className="font-extrabold tracking-[2px] text-amber-300">FOR CREATORS & SELLERS</small><h2 className="my-2 text-3xl font-black">Turn your skills into digital products.</h2><p className="text-sm text-[#ead8e8]">Apply to become a seller and manage your products from your private workspace.</p></div><a href="/sign-in?intent=seller" className="shrink-0 rounded-xl bg-[#FF9F1B] px-6 py-4 font-extrabold text-[#2B1732] transition hover:scale-105">Start Selling →</a></section>
    </main>
    <footer id="contact" className="grid grid-cols-2 gap-7 bg-[#1B1022] px-6 py-12 text-[#F5E9F0] md:grid-cols-4 lg:px-[max(5%,calc((100%-1350px)/2))]"><div className="col-span-2"><a href="#top" className="group flex items-center gap-3"><BrandMark/><b className="text-2xl">Site<span className="text-[#F5A623]">Market</span></b></a><p className="mt-3 text-sm text-[#BCAABD]">A digital product hub to buy, sell and grow.</p></div><div className="flex flex-col gap-3 text-sm"><b>Marketplace</b><a href="#explore" className="text-[#D8C7D5] hover:text-amber-300">Explore products</a><a href="#categories" className="text-[#D8C7D5] hover:text-amber-300">Categories</a><a href="#sell" className="text-[#D8C7D5] hover:text-amber-300">Become a seller</a></div><div className="flex flex-col gap-3 text-sm"><b>Support</b><a href="mailto:support@sitemarket.in" className="text-[#D8C7D5] hover:text-amber-300">Contact us</a><a href="#masterclass" className="text-[#D8C7D5] hover:text-amber-300">How it works</a><a href="/sign-in" className="text-[#D8C7D5] hover:text-amber-300">Sign in / Register</a><a href="/terms" className="text-[#D8C7D5] hover:text-amber-300">Terms of Service</a><a href="/privacy" className="text-[#D8C7D5] hover:text-amber-300">Privacy Policy</a><a href="/refunds" className="text-[#D8C7D5] hover:text-amber-300">Refund Policy</a><a href="/license" className="text-[#D8C7D5] hover:text-amber-300">Creator & License</a></div><small className="col-span-2 border-t border-white/10 pt-5 text-center text-[11px] text-[#A892A5] md:col-span-4">© {new Date().getFullYear()} SiteMarket. All rights reserved.</small></footer>
    <style jsx global>{`@keyframes floatSite{0%,100%{transform:translateY(0)}50%{transform:translateY(-12px)}} html{scroll-behavior:smooth} body{font-family:Arial,Helvetica,sans-serif} ::-webkit-scrollbar{width:8px} ::-webkit-scrollbar-track{background:#1A0B24} ::-webkit-scrollbar-thumb{background:#F5A623;border-radius:4px} `}</style>
  </div>;
}
