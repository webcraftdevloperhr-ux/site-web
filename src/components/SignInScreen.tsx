"use client";

import { FormEvent, useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { getSupabaseBrowserClient } from "@/lib/supabase-browser";

type FormMode = "signin" | "signup";

function roleDestination(role: string) {
  if (role === "admin") return "/admin/dashboard";
  if (role === "seller") return "/seller/dashboard";
  return "/account/dashboard";
}

export default function SignInScreen() {
  const router = useRouter();
  const [mode, setMode] = useState<FormMode>("signin");
  const [fullName, setFullName] = useState("");
  const [phone, setPhone] = useState("");
  const [accountType, setAccountType] = useState<"customer" | "seller">("customer");
  const [storeName, setStoreName] = useState("");
  const [storeDescription, setStoreDescription] = useState("");
  const [email, setEmail] = useState("");
  const [pendingVerificationEmail, setPendingVerificationEmail] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [recoveryMode, setRecoveryMode] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const hash = new URLSearchParams(window.location.hash.replace(/^#/, ""));
    if (params.get("confirmed") === "1") setMessage("Email verified successfully. You can now sign in to SiteMarket.");
    if (params.get("intent") === "seller") setMessage("Create or sign in to your customer account first. You can submit a seller application from your private account area.");
    if (params.get("mode") === "recovery" || hash.get("type") === "recovery") setRecoveryMode(true);

    const supabase = getSupabaseBrowserClient();
    const { data: { subscription } } = supabase.auth.onAuthStateChange((event) => {
      if (event === "PASSWORD_RECOVERY") {
        setRecoveryMode(true);
        setMode("signin");
        setError("");
        setMessage("Choose a new password for your SiteMarket account.");
      }
    });
    return (
    <main className="relative flex min-h-screen flex-col items-center justify-center bg-[#f5f6fa] px-4 py-10">
      <section className="w-full max-w-[440px] rounded-3xl border border-slate-200/80 bg-white p-6 shadow-[0_18px_60px_rgba(25,35,65,.09)] sm:p-9">
        <div className="mb-7 text-center">
          <a href="/" className="mb-3 inline-flex items-center gap-1.5 text-xl font-black tracking-tight text-[#17284b]">
            SITEMARKET <span className="h-2 w-2 rounded-full bg-orange-500" />
          </a>
          <h1 className="text-2xl font-extrabold tracking-tight text-slate-900">
            {recoveryMode ? "Reset your password" : mode === "signin" ? "Welcome back" : "Create your account"}
          </h1>
          <p className="mt-1.5 text-sm text-slate-500">
            {recoveryMode ? "Choose a new password for your SiteMarket account." : mode === "signin" ? "Sign in to access your SiteMarket workspace" : "Join SiteMarket and explore the digital marketplace"}
          </p>
        </div>

        {error && <div role="alert" className="mb-5 rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm leading-5 text-rose-700">{error}</div>}
        {message && <div role="status" className="mb-5 rounded-xl border border-blue-100 bg-blue-50 px-4 py-3 text-sm leading-5 text-blue-900">{message}</div>}

        {!recoveryMode && (
          <div className="mb-6 grid grid-cols-2 rounded-xl bg-slate-100 p-1">
            <button type="button" onClick={() => { setMode("signin"); setError(""); setMessage(""); }} className={"rounded-lg py-2.5 text-sm font-semibold transition " + (mode === "signin" ? "bg-white text-slate-900 shadow-sm" : "text-slate-500 hover:text-slate-800")}>Sign in</button>
            <button type="button" onClick={() => { setMode("signup"); setError(""); setMessage(""); }} className={"rounded-lg py-2.5 text-sm font-semibold transition " + (mode === "signup" ? "bg-white text-slate-900 shadow-sm" : "text-slate-500 hover:text-slate-800")}>Create account</button>
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          {!recoveryMode && mode === "signup" && (
            <>
              <div>
                <label htmlFor="fullName" className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-slate-700">Full name</label>
                <input id="fullName" autoComplete="name" required value={fullName} onChange={(event) => setFullName(event.target.value)} placeholder="Enter your full name" className="w-full rounded-xl border border-slate-300 px-3.5 py-3 text-sm outline-none transition focus:border-orange-500 focus:ring-2 focus:ring-orange-500/15" />
              </div>
              <div>
                <label htmlFor="phone" className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-slate-700">Mobile number</label>
                <input id="phone" type="tel" autoComplete="tel" required minLength={10} maxLength={15} value={phone} onChange={(event) => setPhone(event.target.value.replace(/[^0-9+ -]/g, ""))} placeholder="Enter your mobile number" className="w-full rounded-xl border border-slate-300 px-3.5 py-3 text-sm outline-none transition focus:border-orange-500 focus:ring-2 focus:ring-orange-500/15" />
              </div>
              <div>
                <label className="mb-2 block text-xs font-semibold uppercase tracking-wider text-slate-700">Account type</label>
                <div className="grid grid-cols-2 gap-3">
                  <button type="button" onClick={() => setAccountType("customer")} className={"rounded-xl border p-3 text-left transition " + (accountType === "customer" ? "border-orange-500 bg-orange-50 ring-2 ring-orange-500/10" : "border-slate-200 hover:border-orange-300")}>
                    <span className="block text-sm font-bold text-slate-900">Customer</span><span className="mt-1 block text-xs text-slate-500">Buy digital products</span>
                  </button>
                  <button type="button" onClick={() => setAccountType("seller")} className={"rounded-xl border p-3 text-left transition " + (accountType === "seller" ? "border-orange-500 bg-orange-50 ring-2 ring-orange-500/10" : "border-slate-200 hover:border-orange-300")}>
                    <span className="block text-sm font-bold text-slate-900">Seller</span><span className="mt-1 block text-xs text-slate-500">Create a digital store</span>
                  </button>
                </div>
              </div>
              {accountType === "seller" && (
                <>
                  <div><label htmlFor="storeName" className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-slate-700">Store name</label><input id="storeName" required value={storeName} onChange={(event) => setStoreName(event.target.value)} placeholder="Enter your store name" className="w-full rounded-xl border border-slate-300 px-3.5 py-3 text-sm outline-none focus:border-orange-500 focus:ring-2 focus:ring-orange-500/15" /></div>
                  <div><label htmlFor="storeDescription" className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-slate-700">What will you sell?</label><textarea id="storeDescription" required minLength={10} rows={3} value={storeDescription} onChange={(event) => setStoreDescription(event.target.value)} placeholder="E-books, templates, graphics, courses..." className="w-full resize-y rounded-xl border border-slate-300 px-3.5 py-3 text-sm outline-none focus:border-orange-500 focus:ring-2 focus:ring-orange-500/15" /></div>
                  <p className="rounded-xl border border-orange-100 bg-orange-50 px-3.5 py-3 text-xs leading-5 text-orange-800">Seller accounts require SiteMarket admin approval before seller tools are activated.</p>
                </>
              )}
            </>
          )}

          {!recoveryMode && (
            <div>
              <label htmlFor="email" className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-slate-700">Email address</label>
              <input id="email" type="email" autoComplete="email" required value={email} onChange={(event) => setEmail(event.target.value)} placeholder="you@example.com" className="w-full rounded-xl border border-slate-300 px-3.5 py-3 text-sm outline-none transition focus:border-orange-500 focus:ring-2 focus:ring-orange-500/15" />
            </div>
          )}

          {recoveryMode ? (
            <>
              <div><label htmlFor="newPassword" className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-slate-700">New password</label><input id="newPassword" type="password" autoComplete="new-password" minLength={8} required value={password} onChange={(event) => setPassword(event.target.value)} placeholder="At least 8 characters" className="w-full rounded-xl border border-slate-300 px-3.5 py-3 text-sm outline-none focus:border-orange-500 focus:ring-2 focus:ring-orange-500/15" /></div>
              <div><label htmlFor="confirmNewPassword" className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-slate-700">Confirm new password</label><input id="confirmNewPassword" type="password" autoComplete="new-password" minLength={8} required value={confirmPassword} onChange={(event) => setConfirmPassword(event.target.value)} placeholder="Re-enter your password" className="w-full rounded-xl border border-slate-300 px-3.5 py-3 text-sm outline-none focus:border-orange-500 focus:ring-2 focus:ring-orange-500/15" /></div>
            </>
          ) : (
            <div>
              <div className="mb-1.5 flex items-center justify-between">
                <label htmlFor="password" className="text-xs font-semibold uppercase tracking-wider text-slate-700">Password</label>
                {mode === "signin" && <button type="button" onClick={sendResetLink} disabled={busy} className="text-xs font-semibold text-orange-600 hover:text-orange-700 disabled:opacity-50">Forgot password?</button>}
              </div>
              <div className="relative">
                <input id="password" type={showPassword ? "text" : "password"} autoComplete={mode === "signin" ? "current-password" : "new-password"} minLength={8} required value={password} onChange={(event) => setPassword(event.target.value)} placeholder="Enter your password" className="w-full rounded-xl border border-slate-300 px-3.5 py-3 pr-16 text-sm outline-none transition focus:border-orange-500 focus:ring-2 focus:ring-orange-500/15" />
                <button type="button" onClick={() => setShowPassword((value) => !value)} className="absolute right-3 top-1/2 -translate-y-1/2 text-xs font-semibold text-slate-500 hover:text-slate-800">{showPassword ? "Hide" : "Show"}</button>
              </div>
              {mode === "signup" && <p className="mt-1.5 text-xs text-slate-400">Use at least 8 characters.</p>}
            </div>
          )}

          <button type="submit" disabled={busy} className="mt-2 flex w-full items-center justify-center gap-2 rounded-xl bg-orange-500 px-4 py-3.5 text-sm font-bold text-white shadow-sm transition hover:bg-orange-600 disabled:cursor-not-allowed disabled:opacity-60">
            {busy ? "Please wait..." : recoveryMode ? "Update password" : mode === "signin" ? "Sign in to your account  →" : "Create account  →"}
          </button>
        </form>

        {!recoveryMode && mode === "signin" && (
          <button type="button" onClick={resendVerificationEmail} disabled={busy} className="mt-5 w-full text-center text-xs font-medium text-slate-500 underline underline-offset-4 transition hover:text-orange-600 disabled:opacity-50">
            Didn’t receive verification email? Resend
          </button>
        )}
        {recoveryMode && <button type="button" onClick={() => { setRecoveryMode(false); setPassword(""); setConfirmPassword(""); setError(""); setMessage(""); }} className="mt-5 w-full text-center text-sm font-semibold text-orange-600 hover:text-orange-700">Back to sign in</button>}

        <div className="mt-6 border-t border-slate-100 pt-5 text-center">
          <p className="text-xs leading-5 text-slate-400">By continuing, you agree to SiteMarket’s <a href="/terms" className="underline underline-offset-2 hover:text-slate-600">Terms</a> and <a href="/privacy" className="underline underline-offset-2 hover:text-slate-600">Privacy Policy</a>.</p>
          <a href="/" className="mt-4 inline-block text-xs font-semibold text-slate-500 transition hover:text-orange-600">← Back to SiteMarket</a>
        </div>
      </section>
      <p className="mt-5 max-w-sm text-center text-xs text-slate-400">Secure account access for SiteMarket customers and approved sellers.</p>
    </main>
  );
}
