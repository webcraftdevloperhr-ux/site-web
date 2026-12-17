"use client";

import { useMemo, useState } from "react";
import ProductCard from "@/components/ProductCard";
import { DigitalProduct, INITIAL_PRODUCTS } from "@/lib/sitemarket-data";

const quickCategories = [
  ["E-Books", "▤"], ["Images", "▧"], ["Banners", "✳"], ["Websites", "</>"],
  ["Templates", "◇"], ["Courses", "⌑"], ["Software", "▦"], ["Creative Assets", "✦"], ["Best Deals", "%"],
] as const;
const categoryCards = [
  { name: "Online Courses", description: "Learn from experts", image: "https://images.unsplash.com/photo-1516321318423-f06f85e504b3?auto=format&fit=crop&w=1000&q=85", category: "E-books" },
  { name: "Digital Products", description: "Instant download", image: "https://images.unsplash.com/photo-1553877522-43269d4ea984?auto=format&fit=crop&w=1000&q=85", category: "Templates" },
  { name: "Creative Assets", description: "Design with ease", image: "https://images.unsplash.com/photo-1545235617-9465d2a55698?auto=format&fit=crop&w=1000&q=85", category: "UI Kits" },
  { name: "Templates", description: "Build faster", image: "https://images.unsplash.com/photo-1507238691740-187a5b1d37b8?auto=format&fit=crop&w=1000&q=85", category: "Templates" },
] as const;

function BrandMark() {
  return <span className="brand-mark"><svg viewBox="0 0 48 48" aria-hidden="true"><path d="M15 18v-4a9 9 0 0 1 18 0v4" /><path d="M10 18h28l2 23H8l2-23Z" className="bag" /><path d="M30 23c-1.3-1.2-3-1.8-5-1.8-3 0-5 1.4-5 3.5 0 5 10 2.2 10 7.1 0 2.2-2 3.7-5.2 3.7-2.3 0-4.3-.8-5.8-2.2" className="letter" /></svg></span>;
}
function CartArtwork() {
  return <div className="cart-scene" aria-label="3D-style shopping cart filled with digital products">
    <div className="orbit orbit-one" /><div className="orbit orbit-two" />
    <div className="float-tile tile-code">&lt;/&gt;</div><div className="float-tile tile-video">▶</div><div className="float-tile tile-image">▧</div><div className="float-tile tile-type">Aa</div>
    <div className="cart-crown">♛</div>
    <div className="cart-basket"><div className="basket-grid" /><div className="basket-products"><span>✦</span><span>▶</span><span>▧</span><span>&lt;/&gt;</span></div></div>
    <div className="cart-handle" /><div className="cart-base" /><div className="cart-wheel wheel-left" /><div className="cart-wheel wheel-right" />
    <div className="cart-tag"><BrandMark /><b>SiteMarket</b></div>
    <div className="cart-glow" />
  </div>;
}

export default function SiteMarketHomePage() {
  const [category, setCategory] = useState("All");
  const [search, setSearch] = useState("");
  const [priceType, setPriceType] = useState<"all" | "free" | "paid">("all");
  const filteredProducts = useMemo(() => INITIAL_PRODUCTS.filter((product) => {
    const matchesCategory = category === "All" || product.category === category;
    const matchesSearch = (product.title + " " + product.creator + " " + product.techStack).toLowerCase().includes(search.toLowerCase());
    const matchesPrice = priceType === "all" || (priceType === "free" ? product.isFree : !product.isFree);
    return matchesCategory && matchesSearch && matchesPrice && product.approvalStatus === "approved";
  }), [category, search, priceType]);
  const requireSignIn = () => window.location.assign("/sign-in?next=checkout");

  return <div id="top" className="site-home min-h-screen">
    <header className="site-header">
      <div className="header-inner">
        <a href="#top" className="brand-lockup" aria-label="SiteMarket home"><BrandMark /><span className="brand-copy"><b>Site<span>Market</span></b><small>BUY · SELL · GROW</small></span></a>
        <nav className="main-nav"><a className="active" href="#top">⌂ <span>Home</span></a><a href="#categories">♧ <span>Categories</span>⌄</a><a href="#explore">★ <span>Best Deals</span></a><a href="#how-it-works">♛ <span>Masterclass</span></a><a href="#categories">▦ <span>Collections</span></a><a href="#contact">◔ <span>Contact</span></a></nav>
        <div className="header-actions"><a className="cart-link" href="/cart" aria-label="Shopping cart">🛒<i>0</i></a><a className="signin-link" href="/sign-in">♟ <span>Sign In</span></a></div>
      </div>
    </header>

    <main>
      <section className="hero-panel">
        <div className="hero-backdrop" />
        <div className="hero-inner">
          <div className="hero-copy">
            <span className="hero-kicker">★ &nbsp; India’s Premium Digital Marketplace</span>
            <h1>Discover. <em>Shop.</em> Earn.</h1>
            <p className="hero-lead">Your one-stop destination for courses, digital products, creative assets and more. <strong>Buy, Sell</strong> and grow together!</p>
            <div className="hero-benefits"><span>ϟ &nbsp; Instant Access</span><span>⬟ &nbsp; Secure Payments</span><span>♧ &nbsp; 24/7 Support</span></div>
            <form className="hero-search" onSubmit={(event) => { event.preventDefault(); document.getElementById("explore")?.scrollIntoView({ behavior: "smooth" }); }}>
              <span>⌕</span><input value={search} onChange={(event) => setSearch(event.target.value)} placeholder="Search for courses, products, and more..." /><button type="submit">⌕ &nbsp; Search</button>
            </form>
          </div>
          <CartArtwork />
          <div className="hero-slogan">Smart Choice<br/>for a Better<br/>Tomorrow<span /></div>
        </div>
      </section>

      <section id="categories" className="quick-category-wrap"><div className="quick-categories">{quickCategories.map(([name, symbol]) => <button key={name} onClick={() => { setCategory(name === "Best Deals" ? "All" : name === "E-Books" ? "E-books" : name); document.getElementById("explore")?.scrollIntoView({ behavior: "smooth" }); }}><span>{symbol}</span><b>{name}</b></button>)}</div></section>

      <section className="trending-section">
        <div className="section-heading"><span /><div><b>♛</b><h2>Trending <em>Categories</em></h2><p>Explore our top categories and find what you love!</p></div><span /></div>
        <a className="all-categories" href="#explore">View All Categories&nbsp; →</a>
        <div className="trending-grid">{categoryCards.map((item) => <button className="trending-card" key={item.name} onClick={() => { setCategory(item.category); document.getElementById("explore")?.scrollIntoView({ behavior: "smooth" }); }}><img src={item.image} alt={item.name}/><span className="trending-overlay"><b>{item.name}</b><small>{item.description}</small></span></button>)}</div>
      </section>

      <section id="explore" className="products-section">
        <div className="products-heading"><div><small>THE MARKETPLACE</small><h2>Explore Digital Products</h2><p>Discover resources made to help you create, launch and grow.</p></div><span>{filteredProducts.length} products available</span></div>
        <div className="product-tools"><div className="product-tabs">{["All", "Templates", "UI Kits", "Source Codes", "E-books"].map((item) => <button className={category === item ? "selected" : ""} key={item} onClick={() => setCategory(item)}>{item}</button>)}</div><select value={priceType} onChange={(event) => setPriceType(event.target.value as "all" | "free" | "paid")}><option value="all">All prices</option><option value="free">Free</option><option value="paid">Paid</option></select></div>
        <div className="product-grid">{filteredProducts.map((product: DigitalProduct) => <ProductCard key={product.id} product={product} isLoggedIn={false} onRequireLogin={requireSignIn} onBuyOrClaim={requireSignIn} />)}</div>
        {filteredProducts.length === 0 && <p className="empty-products">No products found. Try another search or category.</p>}
      </section>

      <section id="how-it-works" className="steps-section"><small>HOW IT WORKS</small><h2>One marketplace. Endless possibilities.</h2><div><article><b>01</b><h3>Discover</h3><p>Explore quality digital resources for your next idea.</p></article><article><b>02</b><h3>Get access</h3><p>Sign in and get your selected digital products.</p></article><article><b>03</b><h3>Grow together</h3><p>Become a seller and share your creativity worldwide.</p></article></div></section>
      <section id="sell" className="seller-banner"><div><small>FOR CREATORS & SELLERS</small><h2>Turn your skills into digital products.</h2><p>Apply to become a seller and manage your products from your private workspace.</p></div><a href="/sign-in?intent=seller">Start Selling&nbsp; →</a></section>
    </main>
    <footer id="contact" className="site-footer"><div className="footer-brand"><a href="#top"><BrandMark/><b>Site<span>Market</span></b></a><p>A digital product hub to buy, sell and grow.</p></div><div><b>Marketplace</b><a href="#explore">Explore products</a><a href="#categories">Categories</a><a href="#sell">Become a seller</a></div><div><b>Support</b><a href="mailto:support@sitemarket.in">Contact us</a><a href="#how-it-works">How it works</a></div><div><b>Your account</b><a href="/sign-in">Sign in / Register</a><a href="/sign-in?intent=seller">Seller application</a></div><small>© {new Date().getFullYear()} SiteMarket. All rights reserved.</small></footer>
  </div>;
}
