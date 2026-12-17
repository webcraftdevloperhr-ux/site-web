"use client";

import React, { useState } from "react";

const SUPPORT_PHONE = "9602518163";

export default function FloatingSupportWidget() {
  const [open, setOpen] = useState(false);
  const [input, setInput] = useState("");
  const [messages, setMessages] = useState([
    {
      sender: "ai",
      text: "Namaste! Main SiteMarket Train AI Assistant hoon. Products, 15% seller commission, 12:00 PM payouts, ya order help ke liye poochein.",
    },
  ]);

  const handleSend = (e: React.FormEvent) => {
    e.preventDefault();
    if (!input.trim()) return;

    const userMsg = input.trim();
    const lower = userMsg.toLowerCase();

    let reply =
      "Aap Explore section se templates, UI kits, source codes, ya e-books dekh sakte hain. Checkout ke liye login zaroori hai.";

    if (lower.includes("15") || lower.includes("commission")) {
      reply =
        "SiteMarket par har sale par 15% commission lagta hai aur seller ko 85% earning milti hai.";
    } else if (lower.includes("payout") || lower.includes("12") || lower.includes("upi") || lower.includes("bank")) {
      reply =
        "Seller payouts har raat 12:00 PM (midnight) cycle mein saved UPI ID ya Bank Account details ke hisaab se process hote hain.";
    } else if (lower.includes("approve") || lower.includes("upload") || lower.includes("seller")) {
      reply =
        "Koi bhi user Seller account banakar product upload kar sakta hai, lekin live hone se pehle Admin approval zaroori hai.";
    }

    setMessages((prev) => [
      ...prev,
      { sender: "user", text: userMsg },
      { sender: "ai", text: reply },
    ]);
    setInput("");
  };

  return (
    <div className="fixed bottom-5 right-5 z-50 flex flex-col items-end">
      {open && (
        <div className="mb-3 w-80 sm:w-96 rounded-2xl border border-slate-700 bg-slate-900 shadow-2xl overflow-hidden">
          <div className="flex items-center justify-between border-b border-slate-800 bg-slate-950 px-4 py-3">
            <div>
              <p className="text-sm font-semibold text-white">
                Train AI Assistant
              </p>
              <p className="text-xs text-slate-400">
                Inquiry Helpline: {SUPPORT_PHONE}
              </p>
            </div>
            <button
              type="button"
              onClick={() => setOpen(false)}
              className="rounded-lg px-2 py-1 text-xs text-slate-400 hover:bg-slate-800 hover:text-white"
            >
              ✕
            </button>
          </div>

          <div className="max-h-64 space-y-2.5 overflow-y-auto p-3.5 text-xs">
            {messages.map((m, idx) => (
              <div
                key={idx}
                className={`rounded-xl px-3 py-2 leading-relaxed ${
                  m.sender === "ai"
                    ? "bg-slate-800/90 text-slate-200"
                    : "ml-6 bg-indigo-600 text-white"
                }`}
              >
                {m.text}
              </div>
            ))}
          </div>

          <div className="flex items-center justify-between gap-2 border-t border-slate-800 bg-slate-950/70 px-3 py-2 text-xs">
            <a
              href={`tel:${SUPPORT_PHONE}`}
              className="rounded-lg border border-slate-700 px-2.5 py-1 text-emerald-400 hover:bg-slate-800"
            >
              Call {SUPPORT_PHONE}
            </a>
            <a
              href={`https://wa.me/91${SUPPORT_PHONE}`}
              target="_blank"
              rel="noreferrer"
              className="rounded-lg border border-slate-700 px-2.5 py-1 text-cyan-400 hover:bg-slate-800"
            >
              WhatsApp Inquiry
            </a>
          </div>

          <form onSubmit={handleSend} className="flex gap-2 border-t border-slate-800 p-2.5">
            <input
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="Train AI se kuch puchein..."
              className="flex-1 rounded-lg border border-slate-700 bg-slate-950 px-3 py-1.5 text-xs text-white placeholder:text-slate-500 focus:border-indigo-500 focus:outline-none"
            />
            <button
              type="submit"
              className="rounded-lg bg-indigo-600 px-3 py-1.5 text-xs font-semibold text-white hover:bg-indigo-500"
            >
              Send
            </button>
          </form>
        </div>
      )}

      <button
        type="button"
        onClick={() => setOpen((prev) => !prev)}
        className="flex items-center gap-2 rounded-full border border-indigo-400/40 bg-indigo-600 px-4 py-3 text-xs font-semibold text-white shadow-lg shadow-indigo-950/70 hover:bg-indigo-500"
      >
        <span>Train AI &amp; Help</span>
        <span className="rounded-full bg-slate-950/40 px-2 py-0.5 text-[11px]">
          {SUPPORT_PHONE}
        </span>
      </button>
    </div>
  );
}
