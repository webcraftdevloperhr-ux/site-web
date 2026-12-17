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
    return () => subscription.unsubscribe();
  }, []);

  const openDashboard = async (userId: string) => {
    const supabase = getSupabaseBrowserClient();
    const { data, error: profileError } = await supabase
      .from("profiles")
      .select("role,is_active")
      .eq("auth_user_id", userId)
      .maybeSingle();

    if (profileError || !data) {
      setError("Your account profile is not ready. Ask the SiteMarket administrator to run the Supabase role-dashboard setup, then sign in again.");
      return;
    }
    if (!data.is_active) {
      await supabase.auth.signOut();
      setError("This account is inactive. Please contact SiteMarket support.");
      return;
    }
    router.replace(roleDestination(data.role));
  };

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setError("");
    setMessage("");
    setBusy(true);

    try {
      const supabase = getSupabaseBrowserClient();

      if (recoveryMode) {
        if (password.length < 8) throw new Error("Use a password with at least 8 characters.");
        if (password !== confirmPassword) throw new Error("The passwords do not match.");
        const { error: updateError } = await supabase.auth.updateUser({ password });
        if (updateError) throw updateError;
        await supabase.auth.signOut();
        setRecoveryMode(false);
        setPassword("");
        setConfirmPassword("");
        setMessage("Your password has been changed successfully. Please sign in with your new password.");
        setMode("signin");
        window.history.replaceState({}, document.title, window.location.pathname);
        return;
      }

      if (mode === "signup") {
        const { data, error: signupError } = await supabase.auth.signUp({
          email: email.trim().toLowerCase(),
          password,
          options: {
            data: {
              full_name: fullName.trim(),
              phone: phone.trim(),
              account_type: accountType,
              ...(accountType === "seller" ? { store_name: storeName.trim(), store_description: storeDescription.trim() } : {}),
            },
            emailRedirectTo: window.location.origin + "/sign-in?confirmed=1",
          },
        });
        if (signupError) throw signupError;
        if (data.session && data.user) {
          await openDashboard(data.user.id);
        } else {
          setPendingVerificationEmail(email.trim().toLowerCase());
          setMessage("Your account has been created. Open the verification email sent to " + email.trim().toLowerCase() + ". After verifying, return here and sign in.");
        }
      } else {
        const { data, error: signinError } = await supabase.auth.signInWithPassword({
          email: email.trim().toLowerCase(),
          password,
        });
        if (signinError) throw signinError;
        if (data.user) await openDashboard(data.user.id);
      }
    } catch (caught) {
      const detail = caught instanceof Error ? caught.message : "Something went wrong. Please try again.";
      setError(detail);
    } finally {
      setBusy(false);
    }
  };

  const resendVerificationEmail = async () => {
    const targetEmail = pendingVerificationEmail || email.trim().toLowerCase();
    if (!targetEmail) {
      setError("Enter the email address you used to create your account.");
      return;
    }
    setError("");
    setMessage("");
    setBusy(true);
    try {
      const supabase = getSupabaseBrowserClient();
      const { error: resendError } = await supabase.auth.resend({
        type: "signup",
        email: targetEmail,
        options: { emailRedirectTo: window.location.origin + "/sign-in?confirmed=1" },
      });
      if (resendError) throw resendError;
      setPendingVerificationEmail(targetEmail);
      setMessage("A new verification email has been requested for " + targetEmail + ". Check your inbox and spam folder.");
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : "Unable to resend the verification email.");
    } finally {
      setBusy(false);
    }
  };

  const sendResetLink = async () => {
    setError("");
    setMessage("");
    if (!email.trim()) {
      setError("Enter your email address first.");
      return;
    }
    setBusy(true);
    try {
      const supabase = getSupabaseBrowserClient();
      const { error: resetError } = await supabase.auth.resetPasswordForEmail(email.trim().toLowerCase(), {
        redirectTo: window.location.origin + "/sign-in?mode=recovery",
      });
      if (resetError) throw resetError;
      setMessage("Password reset instructions have been sent to your email, if an account exists for it.");
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : "Unable to send the reset email.");
    } finally {
      setBusy(false);
    }
  };

  return (
    <main className="min-h-screen bg-[#f3f6fb] px-4 py-6 sm:px-6 lg:px-10">
      <div className="mx-auto grid min-h-[calc(100vh-3rem)] max-w-6xl overflow-hidden rounded-[2rem] bg-white shadow-[0_30px_100px_rgba(16,38,77,.14)] lg:grid-cols-[.95fr_1.05fr]">
        <section className="relative hidden overflow-hidden bg-[#10264d] p-12 text-white lg:flex lg:flex-col lg:justify-between">
          <div className="absolute -right-28 -top-24 h-96 w-96 rounded-full border-[50px] border-orange-400/10" />
          <div className="absolute -bottom-32 -left-24 h-96 w-96 rounded-full bg-blue-500/20 blur-3xl" />
          <div className="relative">
            <a href="/" className="inline-flex items-center gap-3">
              <span className="grid h-11 w-11 place-items-center rounded-xl bg-gradient-to-br from-orange-400 to-orange-600 text-xl font-black text-white">S</span>
              <span className="text-2xl font-black tracking-tight">Site<span className="text-orange-400">Market</span></span>
            </a>
            <div className="mt-24 max-w-lg">
              <span className="rounded-full border border-white/20 bg-white/10 px-4 py-2 text-[11px] font-bold uppercase tracking-[.2em] text-blue-100">Your digital world, in one place</span>
              <h1 className="mt-7 text-5xl font-black leading-[1.08]">Good ideas deserve a <span className="text-orange-400">great platform.</span></h1>
              <p className="mt-6 max-w-md text-base leading-7 text-blue-100/75">Sign in to access purchases, manage your seller workspace, or administer the SiteMarket marketplace.</p>
            </div>
          </div>
          <div className="relative grid grid-cols-3 gap-3">
            {[["01", "Discover", "Explore products"], ["02", "Create", "Grow your store"], ["03", "Manage", "Your private space"]].map(([number, title, description]) => <div key={number} className="rounded-2xl border border-white/15 bg-white/[.07] p-4 backdrop-blur"><p className="text-xs font-black text-orange-400">{number}</p><p className="mt-3 text-sm font-extrabold">{title}</p><p className="mt-1 text-[11px] text-blue-100/60">{description}</p></div>)}
          </div>
          <p className="relative text-xs text-blue-100/45">© {new Date().getFullYear()} SiteMarket · Digital Product Hub</p>
        </section>

        <section className="flex items-center justify-center px-5 py-10 sm:px-12 lg:px-16">
          <div className="w-full max-w-md">
            <a href="/" className="mb-10 inline-flex items-center gap-2 text-lg font-black tracking-tight text-[#10264d] lg:hidden">SITEMARKET<span className="text-orange-500">.</span></a>
            <p className="text-xs font-extrabold uppercase tracking-[.2em] text-orange-600">{recoveryMode ? "Account recovery" : "Welcome to SiteMarket"}</p>
            <h2 className="mt-3 text-3xl font-black tracking-tight text-[#12264a] sm:text-4xl">{recoveryMode ? "Set a new password" : mode === "signin" ? "Welcome back" : "Create your account"}</h2>
            <p className="mt-3 text-sm leading-6 text-slate-500">{recoveryMode ? "Choose a new password for your account." : mode === "signin" ? "Sign in to continue to your personal SiteMarket workspace." : "Create a customer account to start exploring SiteMarket."}</p>

            {error && <div role="alert" className="mt-6 rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700">{error}</div>}
            {message && <div role="status" className="mt-6 rounded-xl border border-blue-100 bg-blue-50 px-4 py-3 text-sm leading-6 text-blue-900">{message}</div>}

            {!recoveryMode && <div className="mt-8 grid grid-cols-2 rounded-xl bg-slate-100 p-1">
              <button type="button" onClick={() => { setMode("signin"); setError(""); setMessage(""); }} className={"rounded-lg px-4 py-2.5 text-sm font-bold transition " + (mode === "signin" ? "bg-white text-[#10264d] shadow-sm" : "text-slate-500")}>Sign in</button>
              <button type="button" onClick={() => { setMode("signup"); setError(""); setMessage(""); }} className={"rounded-lg px-4 py-2.5 text-sm font-bold transition " + (mode === "signup" ? "bg-white text-[#10264d] shadow-sm" : "text-slate-500")}>Create account</button>
            </div>}

            <form onSubmit={handleSubmit} className="mt-7 space-y-5">
              {!recoveryMode && mode === "signup" && <>
                <div><label htmlFor="fullName" className="mb-2 block text-xs font-bold text-slate-700">Full name</label><input id="fullName" autoComplete="name" required value={fullName} onChange={(event) => setFullName(event.target.value)} placeholder="Enter your full name" className="w-full rounded-xl border border-slate-200 bg-white px-4 py-3.5 text-sm outline-none transition focus:border-blue-500 focus:ring-4 focus:ring-blue-500/10" /></div>
                <div><label htmlFor="phone" className="mb-2 block text-xs font-bold text-slate-700">Mobile number</label><input id="phone" type="tel" autoComplete="tel" required minLength={10} maxLength={15} value={phone} onChange={(event) => setPhone(event.target.value.replace(/[^0-9+ -]/g, ""))} placeholder="Enter your mobile number" className="w-full rounded-xl border border-slate-200 bg-white px-4 py-3.5 text-sm outline-none transition focus:border-blue-500 focus:ring-4 focus:ring-blue-500/10" /></div>
                <div>
                  <label className="mb-2 block text-xs font-bold text-slate-700">Choose account type</label>
                  <div className="grid grid-cols-2 gap-3">
                    <button type="button" onClick={() => setAccountType("customer")} className={"rounded-xl border px-4 py-3 text-left transition " + (accountType === "customer" ? "border-blue-600 bg-blue-50 ring-2 ring-blue-600/10" : "border-slate-200 bg-white hover:border-blue-300")}>
                      <span className="block text-sm font-extrabold text-[#10264d]">Customer</span><span className="mt-1 block text-[11px] text-slate-500">Buy digital products</span>
                    </button>
                    <button type="button" onClick={() => setAccountType("seller")} className={"rounded-xl border px-4 py-3 text-left transition " + (accountType === "seller" ? "border-orange-500 bg-orange-50 ring-2 ring-orange-500/10" : "border-slate-200 bg-white hover:border-orange-300")}>
                      <span className="block text-sm font-extrabold text-[#10264d]">Seller</span><span className="mt-1 block text-[11px] text-slate-500">Create a digital store</span>
                    </button>
                  </div>
                </div>
                {accountType === "seller" && <>
                  <div><label htmlFor="storeName" className="mb-2 block text-xs font-bold text-slate-700">Store / business name</label><input id="storeName" required value={storeName} onChange={(event) => setStoreName(event.target.value)} placeholder="Enter your store name" className="w-full rounded-xl border border-slate-200 bg-white px-4 py-3.5 text-sm outline-none transition focus:border-blue-500 focus:ring-4 focus:ring-blue-500/10" /></div>
                  <div><label htmlFor="storeDescription" className="mb-2 block text-xs font-bold text-slate-700">What will you sell?</label><textarea id="storeDescription" required minLength={10} rows={3} value={storeDescription} onChange={(event) => setStoreDescription(event.target.value)} placeholder="E-books, templates, graphics, courses, software..." className="w-full resize-y rounded-xl border border-slate-200 bg-white px-4 py-3.5 text-sm outline-none transition focus:border-blue-500 focus:ring-4 focus:ring-blue-500/10" /></div>
                  <p className="rounded-xl border border-orange-100 bg-orange-50 px-4 py-3 text-xs leading-5 text-orange-800">Your seller profile and application will be created at signup. Seller tools become active after SiteMarket admin approval.</p>
                </>}
              </>}
              {!recoveryMode && <div><label htmlFor="email" className="mb-2 block text-xs font-bold text-slate-700">Email address</label><input id="email" type="email" autoComplete="email" required value={email} onChange={(event) => setEmail(event.target.value)} placeholder="you@example.com" className="w-full rounded-xl border border-slate-200 bg-white px-4 py-3.5 text-sm outline-none transition focus:border-blue-500 focus:ring-4 focus:ring-blue-500/10" /></div>}
              {recoveryMode && <>
                <div><label htmlFor="newPassword" className="mb-2 block text-xs font-bold text-slate-700">New password</label><input id="newPassword" type="password" autoComplete="new-password" minLength={8} required value={password} onChange={(event) => setPassword(event.target.value)} placeholder="At least 8 characters" className="w-full rounded-xl border border-slate-200 bg-white px-4 py-3.5 text-sm outline-none transition focus:border-blue-500 focus:ring-4 focus:ring-blue-500/10" /></div>
                <div><label htmlFor="confirmNewPassword" className="mb-2 block text-xs font-bold text-slate-700">Confirm new password</label><input id="confirmNewPassword" type="password" autoComplete="new-password" minLength={8} required value={confirmPassword} onChange={(event) => setConfirmPassword(event.target.value)} placeholder="Re-enter your new password" className="w-full rounded-xl border border-slate-200 bg-white px-4 py-3.5 text-sm outline-none transition focus:border-blue-500 focus:ring-4 focus:ring-blue-500/10" /></div>
              </>}
              {!recoveryMode && <div><div className="mb-2 flex items-center justify-between"><label htmlFor="password" className="block text-xs font-bold text-slate-700">Password</label>{mode === "signin" && <button type="button" onClick={sendResetLink} disabled={busy} className="text-xs font-bold text-blue-700 hover:text-orange-600">Forgot password?</button>}</div><div className="relative"><input id="password" type={showPassword ? "text" : "password"} autoComplete={mode === "signin" ? "current-password" : "new-password"} minLength={8} required value={password} onChange={(event) => setPassword(event.target.value)} placeholder="Enter your password" className="w-full rounded-xl border border-slate-200 bg-white px-4 py-3.5 pr-14 text-sm outline-none transition focus:border-blue-500 focus:ring-4 focus:ring-blue-500/10" /><button type="button" onClick={() => setShowPassword((value) => !value)} className="absolute inset-y-0 right-3 my-auto h-9 px-2 text-xs font-bold text-slate-500">{showPassword ? "Hide" : "Show"}</button></div>{mode === "signup" && <p className="mt-2 text-[11px] text-slate-400">Use at least 8 characters.</p>}</div>}
              <button type="submit" disabled={busy} className="flex w-full items-center justify-center rounded-xl bg-orange-500 px-5 py-4 text-sm font-extrabold text-white shadow-lg shadow-orange-500/20 transition hover:-translate-y-0.5 hover:bg-orange-600 disabled:cursor-not-allowed disabled:opacity-60">{busy ? "Please wait..." : recoveryMode ? "Update password" : mode === "signin" ? "Sign in to your account  →" : "Create account  →"}</button>
            </form>
            {!recoveryMode && pendingVerificationEmail && <button type="button" onClick={resendVerificationEmail} disabled={busy} className="mt-4 w-full rounded-xl border border-blue-200 bg-blue-50 px-4 py-3 text-sm font-bold text-blue-800 disabled:opacity-60">{busy ? "Please wait..." : "Resend verification email"}</button>}

            {!recoveryMode && <div className="mt-7 rounded-xl border border-slate-200 bg-slate-50 p-4"><p className="text-xs font-bold text-slate-700">One secure account. The right workspace.</p><p className="mt-1 text-xs leading-5 text-slate-500">Choose Customer or Seller while creating your account. Seller applications are reviewed by the SiteMarket admin; admin access is never self-selected on this page.</p></div>}
            {recoveryMode && <button type="button" onClick={() => { setRecoveryMode(false); setPassword(""); }} className="mt-5 w-full text-center text-sm font-bold text-blue-700 hover:text-orange-600">Back to sign in</button>}
            <p className="mt-8 text-center text-xs text-slate-400">By continuing, you agree to SiteMarket’s terms and privacy policy.</p>
          </div>
        </section>
      </div>
    </main>
  );
}
