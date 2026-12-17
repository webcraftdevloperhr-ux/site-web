"use client";
import { useEffect, useState } from "react";
import { useParams } from "next/navigation";
import { DigitalProduct, INITIAL_PRODUCTS, mapPublishedProduct } from "@/lib/sitemarket-data";
import { getSupabaseBrowserClient } from "@/lib/supabase-browser";

export default function ProductDetailsPage() {
  const params = useParams<{ id: string }>();
  const [databaseProduct, setDatabaseProduct] = useState<DigitalProduct | null>(null);
  const [databaseChecked, setDatabaseChecked] = useState(false);
  useEffect(() => {
    let active = true;
    try {
      getSupabaseBrowserClient().from("products")
        .select("id,title,category,price,cover_image_url,description,sellers(store_name)")
        .eq("id", params.id).eq("status", "published").maybeSingle()
        .then(({ data }) => {
          if (active && data) setDatabaseProduct(mapPublishedProduct(data as Parameters<typeof mapPublishedProduct>[0]));
          if (active) setDatabaseChecked(true);
        });
    } catch { setDatabaseChecked(true); }
    return () => { active = false; };
  }, [params.id]);
  const product = databaseProduct || INITIAL_PRODUCTS.find((item) => item.id === params.id);
  if (!product && !databaseChecked) return <main className="grid min-h-screen place-items-center bg-[#FDF6EE] text-[#2B1338]">Loading product…</main>;
  if (!product) return <main className="min-h-screen bg-[#FDF6EE] p-10 text-center"><h1 className="text-3xl font-black text-[#2B1338]">Product not found</h1><a className="mt-5 inline-block text-orange-600 underline" href="/">Back to marketplace</a></main>;
  return <main className="min-h-screen bg-[#FDF6EE] px-4 py-10 text-[#2B1338]"><div className="mx-auto max-w-6xl"><a href="/" className="text-sm font-bold text-orange-700">← Back to marketplace</a><div className="mt-7 grid gap-9 lg:grid-cols-2"><div className="overflow-hidden rounded-3xl border border-[#ead6c6] bg-white shadow-xl"><img src={product.thumbnail} alt={product.title} className="h-full min-h-[320px] w-full object-cover"/></div><section><span className="rounded-full bg-[#F5E6D3] px-3 py-1 text-xs font-bold">{product.category}</span><h1 className="mt-4 text-3xl font-black sm:text-4xl">{product.title}</h1><p className="mt-3 text-sm text-[#806f7c]">Created by {product.creator}</p><p className="mt-5 text-lg font-bold">{product.isFree ? "Free" : `₹${product.price}`} <span className="ml-3 text-sm font-medium text-amber-600">★ {product.rating.toFixed(1)} rating</span></p><p className="mt-6 leading-7 text-[#665766]">{product.description || `${product.title} is a digital resource designed to help creators and businesses work faster. Review the included format and compatibility details before purchasing.`}</p><div className="mt-7 grid grid-cols-2 gap-3"><div className="rounded-xl bg-white p-4"><small className="text-xs text-[#947f91]">File format</small><p className="mt-1 font-bold">{product.fileType}</p></div><div className="rounded-xl bg-white p-4"><small className="text-xs text-[#947f91]">Tech / contents</small><p className="mt-1 font-bold">{product.techStack}</p></div><div className="rounded-xl bg-white p-4"><small className="text-xs text-[#947f91]">License</small><p className="mt-1 font-bold">Personal use — sample listing</p></div><div className="rounded-xl bg-white p-4"><small className="text-xs text-[#947f91]">Delivery</small><p className="mt-1 font-bold">After verified payment</p></div></div>{!databaseProduct ? <div className="mt-7 rounded-2xl border border-amber-300 bg-amber-50 p-4 text-sm leading-6 text-amber-950"><b>Demo catalog notice:</b> This is sample catalog content. No real downloadable file or payment has been configured for this listing yet.</div> : <div className="mt-7 rounded-2xl border border-blue-200 bg-blue-50 p-4 text-sm leading-6 text-blue-950"><b>Seller listing:</b> This product has been published after SiteMarket review. Secure checkout and digital file delivery must be connected before accepting payment.</div>}<a href="/sign-in?next=checkout" className="mt-7 inline-flex rounded-xl bg-orange-500 px-7 py-4 font-extrabold text-white shadow-lg hover:bg-orange-600">Sign in to continue</a></section></div></div></main>;
}
