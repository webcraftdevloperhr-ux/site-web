"use client";

import { useEffect, useMemo, useState } from "react";
import ProductCard from "@/components/ProductCard";
import SiteMarketHeader from "@/components/SiteMarketHeader";
import { DigitalProduct, INITIAL_PRODUCTS, mapPublishedProduct } from "@/lib/sitemarket-data";
import { getSupabaseBrowserClient } from "@/lib/supabase-browser";
import { readCart } from "@/lib/cart";

const categories = ["All", "E-books", "Images", "Banners", "Websites", "Templates", "Courses", "Software", "Creative Assets", "UI Kits", "Source Codes"];

export default function ProductsPage() {
  const [category, setCategory] = useState("All");
  const [categoryReady, setCategoryReady] = useState(false);
  const [search, setSearch] = useState("");
  const [priceType, setPriceType] = useState<"all" | "free" | "paid">("all");
  const [sortBy, setSortBy] = useState("popular");
  const [publishedProducts, setPublishedProducts] = useState<DigitalProduct[]>([]);
  const [cartCount, setCartCount] = useState(0);

  // Read the URL on first load so direct links and browser refresh keep the selected category.
  useEffect(() => {
    const requestedCategory = new URLSearchParams(window.location.search).get("category");
    if (requestedCategory && categories.includes(requestedCategory)) {
      setCategory(requestedCategory);
    }
    setCategoryReady(true);
  }, []);

  // Keep the address bar in sync when the visitor changes category.
  useEffect(() => {
    if (!categoryReady) return;
    const nextUrl = category === "All"
      ? "/products"
      : `/products?category=${encodeURIComponent(category)}`;
    window.history.replaceState(null, "", nextUrl);
  }, [category, categoryReady]);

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
          if (active && !error && data) {
            setPublishedProducts(data.map((row) => mapPublishedProduct(row as Parameters<typeof mapPublishedProduct>[0])));
          }
        });
    } catch {
      // Keep the sample catalogue available if Supabase is not configured.
    }
    return () => { active = false; };
  }, []);

  const allProducts = useMemo(() => [...publishedProducts, ...INITIAL_PRODUCTS], [publishedProducts]);
  const filteredProducts = useMemo(() => allProducts.filter((product) => {
    const matchesCategory = category === "All" || product.category === category;
    const matchesSearch = (product.title + " " + product.creator + " " + product.techStack).toLowerCase().includes(search.toLowerCase());
    const matchesPrice = priceType === "all" || (priceType === "free" ? product.isFree : !product.isFree);
    return matchesCategory && matchesSearch && matchesPrice && product.approvalStatus === "approved";
  }).sort((a, b) => sortBy === "newest" ? b.id.localeCompare(a.id) : sortBy === "price-low" ? a.price - b.price : sortBy === "price-high" ? b.price - a.price : b.rating - a.rating), [allProducts, category, search, priceType, sortBy]);

  const requireSignIn = () => window.location.assign("/sign-in?next=checkout");

  return (
    <div className="min-h-screen bg-[#FDF6EE] text-[#1E132A]">
      <SiteMarketHeader cartCount={cartCount} onSearch={setSearch} />
      <main>
        <section className="relative overflow-hidden bg-[radial-gradient(circle_at_75%_40%,#5B2A59_0%,#2B1338_55%,#1A0B24_100%)] px-4 py-14 text-white sm:px-6">
          <div className="pointer-events-none absolute -right-10 -top-10 h-72 w-72 rounded-full bg-amber-500/20 blur-3xl" />
          <div className="relative mx-auto max-w-7xl">
            <p className="text-xs font-bold uppercase tracking-[3px] text-amber-300">SiteMarket Marketplace</p>
            <h1 className="mt-3 text-4xl font-black sm:text-5xl">Explore <span className="text-[#F5A623]">Products</span></h1>
            <p className="mt-3 max-w-2xl text-sm leading-6 text-white/75 sm:text-base">Browse digital products, creative assets, courses, templates and tools — all in one place.</p>
          </div>
        </section>

        <section className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
          <div className="flex flex-col justify-between gap-4 md:flex-row md:items-end">
            <div>
              <p className="text-xs font-extrabold tracking-[2px] text-[#D77727]">ALL DIGITAL PRODUCTS</p>
              <h2 className="mt-2 text-3xl font-black text-[#2B1338]">{category === "All" ? "Find your next great resource" : category}</h2>
              <p className="mt-2 text-sm text-[#806f7c]">{filteredProducts.length} products found</p>
            </div>
            <a href="/" className="text-sm font-bold text-[#9A581A] hover:text-[#2B1338]">← Back to homepage</a>
          </div>

          <div className="mt-7 rounded-2xl border border-[#ead6c6] bg-white p-4 shadow-sm">
            <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
              <div className="flex flex-wrap gap-2">
                {categories.map((item) => (
                  <button key={item} type="button" aria-pressed={category === item} onClick={() => setCategory(item)} className={`rounded-full border px-4 py-2 text-xs font-bold transition ${category === item ? "border-[#2B1539] bg-[#2B1539] text-white" : "border-[#ead6c6] bg-[#FFFCF8] text-[#594558] hover:border-[#F5A623]"}`}>{item}</button>
                ))}
              </div>
              <div className="flex shrink-0 flex-wrap gap-2">
                <select aria-label="Filter by price" value={priceType} onChange={(event) => setPriceType(event.target.value as "all" | "free" | "paid")} className="rounded-xl border border-[#ead6c6] bg-white px-4 py-2.5 text-sm text-[#594558]">
                  <option value="all">All prices</option><option value="free">Free</option><option value="paid">Paid</option>
                </select>
                <select aria-label="Sort products" value={sortBy} onChange={(event) => setSortBy(event.target.value)} className="rounded-xl border border-[#ead6c6] bg-white px-4 py-2.5 text-sm text-[#594558]">
                  <option value="popular">Top rated</option><option value="newest">Newest</option><option value="price-low">Price: low to high</option><option value="price-high">Price: high to low</option>
                </select>
              </div>
            </div>
            <label className="mt-4 block">
              <span className="sr-only">Search products</span>
              <input value={search} onChange={(event) => setSearch(event.target.value)} placeholder="Search by product name, creator or technology..." className="w-full rounded-xl border border-[#ead6c6] bg-[#FFFCF8] px-4 py-3 text-sm text-[#2B1338] outline-none transition placeholder:text-[#9A8795] focus:border-[#F5A623] focus:ring-2 focus:ring-amber-100" />
            </label>
          </div>

          <div className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {filteredProducts.map((product) => <ProductCard key={product.id} product={product} isLoggedIn={false} onRequireLogin={requireSignIn} onBuyOrClaim={requireSignIn} />)}
          </div>
          {filteredProducts.length === 0 && <div className="rounded-2xl border border-dashed border-[#d9c2b2] bg-white/70 py-16 text-center text-sm text-[#806f7c]">No products found in this category. Try another category or search.</div>}
        </section>
      </main>
      <footer className="bg-[#1B1022] px-4 py-8 text-center text-xs text-[#BCAABD]">© {new Date().getFullYear()} SiteMarket. All rights reserved.</footer>
    </div>
  );
}
