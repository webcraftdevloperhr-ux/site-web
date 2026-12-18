"use client";

import { useEffect, useMemo, useState } from "react";
import { ArrowRight, CheckCircle2, LockKeyhole, ShieldCheck, ShoppingBag, Trash2, Zap } from "lucide-react";
import { CartItem, readCart, removeCartItem } from "@/lib/cart";

export default function CartPage() {
  const [items, setItems] = useState<CartItem[]>([]);
  const [loaded, setLoaded] = useState(false);

  useEffect(() => {
    const sync = () => setItems(readCart());
    sync();
    setLoaded(true);
    window.addEventListener("storage", sync);
    window.addEventListener("sitemarket-cart-updated", sync);
    return () => {
      window.removeEventListener("storage", sync);
      window.removeEventListener("sitemarket-cart-updated", sync);
    };
  }, []);

  const subtotal = useMemo(() => items.reduce((sum, item) => sum + (Number(item.price) || 0), 0), [items]);
  const removeItem = (id: string) => setItems(removeCartItem(id));
  const freeCount = items.filter((item) => item.isFree || item.price === 0).length;

  if (!loaded) {
    return <main className="grid min-h-screen place-items-center bg-[#FDF6EE] text-[#2B1338]">Loading your cart…</main>;
  }

  return (
    <main className="min-h-screen bg-[#FDF6EE] px-4 py-8 text-[#2B1338] sm:px-6 lg:px-8">
      <div className="mx-auto max-w-6xl">
        <header className="mb-8 flex flex-col justify-between gap-4 border-b border-[#ead6c6] pb-6 sm:flex-row sm:items-end">
          <div>
            <a href="/" className="text-sm font-bold text-orange-700 hover:text-orange-800">← Continue shopping</a>
            <div className="mt-4 inline-flex items-center gap-2 rounded-full border border-orange-200 bg-orange-50 px-3 py-1 text-xs font-bold text-orange-700"><Zap className="h-3.5 w-3.5" /> Instant digital access</div>
            <h1 className="mt-3 text-3xl font-black tracking-tight sm:text-4xl">Your <span className="text-orange-500">Cart</span></h1>
          </div>
          <p className="text-sm text-[#806f7c]">{items.length} {items.length === 1 ? "product" : "products"} in your cart</p>
        </header>

        {items.length === 0 ? (
          <section className="flex flex-col items-center justify-center rounded-3xl border border-[#ead6c6] bg-white px-6 py-20 text-center shadow-sm">
            <div className="mb-5 flex h-16 w-16 items-center justify-center rounded-2xl bg-orange-100 text-orange-600"><ShoppingBag className="h-8 w-8" /></div>
            <h2 className="text-xl font-extrabold">Your cart is empty</h2>
            <p className="mt-2 max-w-md text-sm leading-6 text-[#806f7c]">Explore e-books, templates, courses and creative assets from SiteMarket.</p>
            <a href="/#explore" className="mt-6 inline-flex items-center gap-2 rounded-full bg-orange-500 px-6 py-3 text-sm font-extrabold text-white transition hover:bg-orange-600">Explore products <ArrowRight className="h-4 w-4" /></a>
          </section>
        ) : (
          <div className="grid grid-cols-1 gap-8 lg:grid-cols-12">
            <section className="space-y-4 lg:col-span-8" aria-label="Cart products">
              {items.map((item) => (
                <article key={item.id} className="flex flex-col gap-4 rounded-2xl border border-[#ead6c6] bg-white p-4 shadow-sm transition hover:border-orange-300 sm:flex-row sm:items-center sm:p-5">
                  <img src={item.thumbnail} alt={item.title} className="h-32 w-full rounded-xl bg-[#f8e9dc] object-cover sm:h-24 sm:w-36" />
                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-2"><span className="rounded-md bg-orange-50 px-2 py-1 text-[10px] font-extrabold uppercase tracking-wide text-orange-700">{item.category}</span><span className="text-xs text-[#806f7c]">{item.techStack} · {item.fileType}</span></div>
                    <h2 className="mt-2 text-base font-extrabold text-[#2B1338] sm:text-lg">{item.title}</h2>
                    <p className="mt-1 text-xs text-[#806f7c]">By {item.creator}</p>
                    <p className="mt-2 text-xs font-semibold text-emerald-700">Digital product · One-time purchase</p>
                  </div>
                  <div className="flex items-center justify-between border-t border-slate-100 pt-3 sm:flex-col sm:items-end sm:justify-center sm:border-0 sm:pt-0">
                    <p className="text-xl font-black text-[#2B1338]">{item.isFree || item.price === 0 ? "FREE" : `₹${Number(item.price).toLocaleString("en-IN")}`}</p>
                    <button type="button" onClick={() => removeItem(item.id)} className="inline-flex items-center gap-1.5 rounded-lg px-2.5 py-1.5 text-xs font-bold text-rose-600 transition hover:bg-rose-50"><Trash2 className="h-4 w-4" /> Remove</button>
                  </div>
                </article>
              ))}
            </section>

            <aside className="lg:col-span-4">
              <div className="sticky top-6 rounded-2xl border border-[#ead6c6] bg-white p-6 shadow-lg">
                <h2 className="text-lg font-extrabold">Order summary</h2>
                <div className="mt-5 space-y-3 border-t border-slate-100 pt-4 text-sm">
                  <div className="flex justify-between text-[#665766]"><span>Subtotal</span><span className="font-bold">₹{subtotal.toLocaleString("en-IN")}</span></div>
                  {freeCount > 0 && <div className="flex justify-between text-emerald-700"><span>Free products</span><span>{freeCount}</span></div>}
                  <div className="flex justify-between text-[#806f7c]"><span>Platform & delivery fee</span><span className="font-bold text-emerald-700">FREE</span></div>
                  <div className="flex items-baseline justify-between border-t border-slate-100 pt-4"><span className="font-extrabold">Total payable</span><span className="text-2xl font-black text-orange-600">₹{subtotal.toLocaleString("en-IN")}</span></div>
                </div>
                <button type="button" disabled className="mt-6 flex w-full cursor-not-allowed items-center justify-center gap-2 rounded-full bg-slate-300 py-3.5 text-sm font-extrabold text-slate-600"><LockKeyhole className="h-4 w-4" /> Checkout coming soon</button>
                <p className="mt-3 rounded-xl bg-amber-50 p-3 text-xs leading-5 text-amber-900">Secure payment checkout is not connected yet. No payment will be collected from this page.</p>
                <div className="mt-5 space-y-2 border-t border-slate-100 pt-4 text-xs text-[#806f7c]"><div className="flex items-center gap-2"><Zap className="h-4 w-4 text-orange-500" /><span>Digital access after order verification</span></div><div className="flex items-center gap-2"><ShieldCheck className="h-4 w-4 text-emerald-600" /><span>Checkout will be enabled after secure payment setup</span></div></div>
              </div>
            </aside>
          </div>
        )}
      </div>
    </main>
  );
}
