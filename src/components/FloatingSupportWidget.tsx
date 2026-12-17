"use client";

import React, { useState } from "react";

const SUPPORT_PHONE = "9602518163";

export default function FloatingSupportWidget() {
  const [open, setOpen] = useState(false);
  const [input, setInput] = useState("");
  const [messages, setMessages] = useState([{ sender: "ai", text: "Namaste! SiteMarket support mein aapka swagat hai. Products, seller account ya orders ke baare mein poochhein." }]);

  const handleSend = (e: React.FormEvent) => {
    e.preventDefault();
    if (!input.trim()) return;
    const userMsg = input.trim();
    const lower = userMsg.toLowerCase();
    let reply = "Explore section mein aap digital products browse kar sakte hain. Checkout ke liye account sign in karein.";
    if (lower.includes("seller") || lower.includes("upload")) reply = "Seller Studio se product submit karein. Product live hone se pehle admin review hota hai.";
    if (lower.includes("payment") || lower.includes("buy")) reply = "Checkout aur payment gateway ko secure backend ke saath connect kiya jayega.";
    setMessages((prev) => [...prev, { sender: "user", text: userMsg }, { sender: "ai", text: reply }]);
    setInput("");
  };

  return (
    <div className="fixed bottom-5 right-5 z-50 flex flex-col items-end">
      {open && <div className="mb-3 w-[min(360px,calc(100vw-2rem))] overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-2xl">
        <div className="flex items-center justify-between bg-[#10264d] px-4 py-3 text-white"><div><p className="text-sm font-extrabold">SiteMarket support</p><p className="text-[11px] text-blue-100/80">Support: {SUPPORT_PHONE} · WhatsApp / Call</p></div><button type="button" onClick={() => setOpen(false)} className="rounded-lg px-2 py-1 text-white/70 hover:bg-white/10">×</button></div>
        <div className="max-h-64 space-y-2 overflow-y-auto p-3 text-xs">{messages.map((m, i) => <div key={i} className={`max-w-[88%] rounded-xl px-3 py-2 leading-relaxed ${m.sender === "ai" ? "bg-slate-100 text-slate-700" : "ml-auto bg-blue-700 text-white"}`}>{m.text}</div>)}</div>
        <div className="flex gap-2 border-t border-slate-100 p-3"><a href={`https://wa.me/91${SUPPORT_PHONE}`} target="_blank" rel="noreferrer" className="rounded-lg border border-slate-200 px-3 py-2 text-[11px] font-bold text-emerald-700">WhatsApp</a><a href={`tel:${SUPPORT_PHONE}`} className="rounded-lg border border-slate-200 px-3 py-2 text-[11px] font-bold text-blue-700">Call support</a></div>
        <form onSubmit={handleSend} className="flex gap-2 border-t border-slate-100 p-3"><input value={input} onChange={(e) => setInput(e.target.value)} placeholder="Type your message..." className="min-w-0 flex-1 rounded-lg border border-slate-200 px-3 py-2 text-xs outline-none focus:border-blue-500" /><button type="submit" className="rounded-lg bg-orange-500 px-3 py-2 text-xs font-bold text-white">Send</button></form>
      </div>}
      <button type="button" onClick={() => setOpen(v => !v)} aria-label="Open SiteMarket support" className="flex items-center gap-2 rounded-full bg-orange-500 px-5 py-3 text-sm font-extrabold text-white shadow-xl shadow-orange-900/20 transition hover:-translate-y-1 hover:bg-orange-600"><span className="grid h-6 w-6 place-items-center rounded-full bg-white/20">?</span><span>Help & support</span></button>
    </div>
  );
}
