"use client";

import { FormEvent, useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { getSupabaseBrowserClient } from "@/lib/supabase-browser";

type FormMode = "signin" | "signup";
type FormErrors = { email?: string; password?: string };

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
  const [fieldErrors, setFieldErrors] = useState<FormErrors>({});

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

  const openDashboard = async (userId: string, redirectTo?: string) => {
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
    router.replace(redirectTo || roleDestination(data.role));
  };

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setError("");
    setMessage("");
    const nextErrors: FormErrors = {};
    const cleanEmail = email.trim();
    if (!cleanEmail) nextErrors.email = "Email address is required.";
    else if (!/^[^\s@]+@[^\s@]+\\.[^\s@]+$/.test(cleanEmail)) nextErrors.email = "Please enter a valid email address.";
    if (!password) nextErrors.password = "Password is required.";
    else if (password.length < 8) nextErrors.password = "Password must be at least 8 characters long.";
    setFieldErrors(nextErrors);
    if (Object.keys(nextErrors).length > 0) return;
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
        if (password.length < 8) throw new Error("Use a password with at least 8 characters.");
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
        if (data.user) {\n          const params = new URLSearchParams(window.location.search);\n          const redirectTo = params.get("next") === "checkout" ? "/checkout" : undefined;\n          await openDashboard(data.user.id, redirectTo);\n        }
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

  const inputClass = (hasError = false, extra = "") =>
    "w-full rounded-xl border bg-white px-3.5 py-2.5 text-sm text-slate-900 outline-none transition placeholder:text-slate-400 " +
    (hasError
      ? "border-red-500 focus:border-red-500 focus:ring-2 focus:ring-red-500/20"
      : "border-slate-300 focus:border-orange-500 focus:ring-2 focus:ring-orange-500/20") +
    " " + extra;

  return (
    <main className="signin-scene relative isolate flex min-h-screen flex-col items-center justify-center overflow-hidden bg-gray-50 px-4 py-10 transition-colors dark:bg-gray-950">
      <div className="signin-3d-backdrop" aria-hidden="true">
        <div className="signin-aurora signin-aurora-one" />
        <div className="signin-aurora signin-aurora-two" />
        <div className="signin-orbit signin-orbit-one"><span /></div>
        <div className="signin-orbit signin-orbit-two"><span /></div>
        <div className="signin-glass-cube signin-cube-one"><i /><b /><em /></div>
        <div className="signin-glass-cube signin-cube-two"><i /><b /><em /></div>
        <div className="signin-glass-sphere signin-sphere-one" />
        <div className="signin-glass-sphere signin-sphere-two" />
        <div className="signin-particle signin-particle-one" />
        <div className="signin-particle signin-particle-two" />
        <div className="signin-particle signin-particle-three" />
      </div>
      <section className="signin-card relative z-10 w-full max-w-[420px] rounded-2xl border border-gray-200/80 bg-white p-6 shadow-sm transition-colors dark:border-gray-800 dark:bg-gray-900 sm:p-8">
        <header className="mb-6 text-center">
          <a href="/" className="mb-2 inline-flex items-center gap-1.5 text-xl font-extrabold tracking-tight text-slate-900">
            SITEMARKET <span className="h-2 w-2 rounded-full bg-orange-500" />
          </a>
          <h1 className="text-2xl font-bold text-gray-900 dark:text-white">
            {recoveryMode ? "Reset your password" : mode === "signin" ? "Welcome back" : "Create your account"}
          </h1>
          <p className="mt-1 text-sm text-gray-500 dark:text-gray-400">
            {recoveryMode ? "Choose a new password for your SiteMarket account." : mode === "signin" ? "Sign in to access your SiteMarket workspace" : "Get started with your SiteMarket workspace"}
          </p>
        </header>

        {error && <div role="alert" className="mb-4 rounded-xl border border-red-200 bg-red-50 px-3.5 py-2.5 text-xs font-medium text-red-700 dark:border-red-800 dark:bg-red-950/50 dark:text-red-300">{error}</div>}
        {message && <div role="status" className="mb-4 rounded-xl border border-emerald-200 bg-emerald-50 px-3.5 py-2.5 text-xs font-medium text-emerald-700 dark:border-emerald-800/70 dark:bg-emerald-950/50 dark:text-emerald-300">{message}</div>}

        {!recoveryMode && (
          <div className="mb-6 grid grid-cols-2 rounded-xl bg-gray-100 p-1 dark:bg-gray-800">
            <button type="button" onClick={() => { setMode("signin"); setError(""); setMessage(""); }} className={"rounded-lg py-2 text-sm transition " + (mode === "signin" ? "bg-white font-semibold text-gray-900 shadow-sm dark:bg-gray-900 dark:text-white" : "font-medium text-gray-500 hover:text-gray-800 dark:text-gray-400 dark:hover:text-gray-200")}>Sign in</button>
            <button type="button" onClick={() => { setMode("signup"); setError(""); setMessage(""); }} className={"rounded-lg py-2 text-sm transition " + (mode === "signup" ? "bg-white font-semibold text-gray-900 shadow-sm dark:bg-gray-900 dark:text-white" : "font-medium text-gray-500 hover:text-gray-800 dark:text-gray-400 dark:hover:text-gray-200")}>Create account</button>
          </div>
        )}

        <form onSubmit={handleSubmit} noValidate className="space-y-4">
          {!recoveryMode && mode === "signup" && (
            <>
              <div>
                <label htmlFor="fullName" className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-gray-700 dark:text-gray-300">Full name</label>
                <input id="fullName" autoComplete="name" required value={fullName} onChange={(event) => setFullName(event.target.value)} placeholder="Enter your full name" className={inputClass()} />
              </div>
              <div>
                <label htmlFor="phone" className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-gray-700 dark:text-gray-300">Mobile number</label>
                <input id="phone" type="tel" autoComplete="tel" required minLength={10} maxLength={15} value={phone} onChange={(event) => setPhone(event.target.value.replace(/[^0-9+ -]/g, ""))} placeholder="Enter your mobile number" className={inputClass()} />
              </div>
              <div>
                <label className="mb-2 block text-xs font-semibold uppercase tracking-wider text-gray-700 dark:text-gray-300">Choose account type</label>
                <div className="grid grid-cols-2 gap-3">
                  <button type="button" onClick={() => setAccountType("customer")} className={"rounded-xl border p-3 text-left transition " + (accountType === "customer" ? "border-orange-500 bg-orange-50 ring-2 ring-orange-500/10 dark:bg-orange-950/30" : "border-gray-200 hover:border-orange-300 dark:border-gray-700")}>
                    <span className="block text-sm font-semibold text-gray-900 dark:text-white">Customer</span><span className="mt-1 block text-xs text-gray-500 dark:text-gray-400">Buy digital products</span>
                  </button>
                  <button type="button" onClick={() => setAccountType("seller")} className={"rounded-xl border p-3 text-left transition " + (accountType === "seller" ? "border-orange-500 bg-orange-50 ring-2 ring-orange-500/10 dark:bg-orange-950/30" : "border-gray-200 hover:border-orange-300 dark:border-gray-700")}>
                    <span className="block text-sm font-semibold text-gray-900 dark:text-white">Seller</span><span className="mt-1 block text-xs text-gray-500 dark:text-gray-400">Create a digital store</span>
                  </button>
                </div>
              </div>
              {accountType === "seller" && (
                <>
                  <div><label htmlFor="storeName" className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-gray-700 dark:text-gray-300">Store name</label><input id="storeName" required value={storeName} onChange={(event) => setStoreName(event.target.value)} placeholder="Enter your store name" className={inputClass()} /></div>
                  <div><label htmlFor="storeDescription" className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-gray-700 dark:text-gray-300">What will you sell?</label><textarea id="storeDescription" required minLength={10} rows={3} value={storeDescription} onChange={(event) => setStoreDescription(event.target.value)} placeholder="E-books, templates, graphics, courses..." className={inputClass(false, "resize-y")} /></div>
                  <p className="rounded-xl border border-orange-200 bg-orange-50 px-3.5 py-2.5 text-xs leading-5 text-orange-800 dark:border-orange-900 dark:bg-orange-950/40 dark:text-orange-200">Seller tools become active after SiteMarket admin approval.</p>
                </>
              )}
            </>
          )}

          {!recoveryMode && (
            <div>
              <label htmlFor="email" className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-gray-700 dark:text-gray-300">Email address</label>
              <input id="email" name="email" type="email" autoComplete="email" required value={email} onChange={(event) => { setEmail(event.target.value); setMessage(""); setFieldErrors((previous) => ({ ...previous, email: undefined })); }} placeholder="you@example.com" aria-invalid={Boolean(fieldErrors.email)} aria-describedby={fieldErrors.email ? "email-error" : undefined} className={inputClass(Boolean(fieldErrors.email))} />
              {fieldErrors.email && <p id="email-error" role="alert" className="mt-1.5 text-xs font-medium text-red-600 dark:text-red-400">{fieldErrors.email}</p>}
            </div>
          )}

          {recoveryMode ? (
            <>
              <div><label htmlFor="newPassword" className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-gray-700 dark:text-gray-300">New password</label><input id="newPassword" type="password" autoComplete="new-password" minLength={8} required value={password} onChange={(event) => setPassword(event.target.value)} placeholder="At least 8 characters" className={inputClass()} /></div>
              <div><label htmlFor="confirmNewPassword" className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-gray-700 dark:text-gray-300">Confirm new password</label><input id="confirmNewPassword" type="password" autoComplete="new-password" minLength={8} required value={confirmPassword} onChange={(event) => setConfirmPassword(event.target.value)} placeholder="Re-enter your password" className={inputClass()} /></div>
            </>
          ) : (
            <div>
              <div className="mb-1.5 flex items-center justify-between">
                <label htmlFor="password" className="block text-xs font-semibold uppercase tracking-wider text-gray-700 dark:text-gray-300">Password</label>
                {mode === "signin" && <button type="button" onClick={sendResetLink} disabled={busy} className="text-xs font-medium text-orange-600 hover:text-orange-700 dark:text-orange-400 dark:hover:text-orange-300">Forgot password?</button>}
              </div>
              <div className="relative">
                <input id="password" name="password" type={showPassword ? "text" : "password"} autoComplete={mode === "signin" ? "current-password" : "new-password"} minLength={8} required value={password} onChange={(event) => { setPassword(event.target.value); setMessage(""); setFieldErrors((previous) => ({ ...previous, password: undefined })); }} placeholder="Enter your password" aria-invalid={Boolean(fieldErrors.password)} aria-describedby={fieldErrors.password ? "password-error" : undefined} className={inputClass(Boolean(fieldErrors.password), "pr-14")} />
                <button type="button" onClick={() => setShowPassword((previous) => !previous)} className="absolute right-3 top-1/2 -translate-y-1/2 text-xs font-semibold text-gray-500 hover:text-gray-800 dark:text-gray-400 dark:hover:text-gray-200">{showPassword ? "Hide" : "Show"}</button>
              </div>
              {fieldErrors.password && <p id="password-error" role="alert" className="mt-1.5 text-xs font-medium text-red-600 dark:text-red-400">{fieldErrors.password}</p>}
            </div>
          )}

          <button type="submit" disabled={busy} className="mt-2 flex w-full items-center justify-center gap-2 rounded-xl bg-orange-500 px-4 py-2.5 text-sm font-semibold text-white shadow-sm transition-all hover:bg-orange-600 active:scale-[.99] disabled:cursor-not-allowed disabled:opacity-60">
            {busy ? "Please wait..." : recoveryMode ? "Update password" : mode === "signin" ? "Sign in to your account" : "Create account"} <span>→</span>
          </button>
        </form>

        {!recoveryMode && mode === "signin" && (
          <div className="mt-5 text-center">
            <button type="button" onClick={resendVerificationEmail} disabled={busy} className="text-xs font-medium text-gray-500 underline underline-offset-4 transition hover:text-orange-600 dark:text-gray-400 dark:hover:text-orange-400 disabled:opacity-50">Didn’t receive verification email? Resend</button>
          </div>
        )}
        {recoveryMode && <button type="button" onClick={() => { setRecoveryMode(false); setPassword(""); setConfirmPassword(""); setError(""); setMessage(""); }} className="mt-5 w-full text-center text-xs font-semibold text-orange-600 hover:text-orange-700">Back to sign in</button>}

        <div className="mt-6 border-t border-gray-100 pt-5 text-center dark:border-gray-800">
          <p className="text-xs text-gray-400 dark:text-gray-500">
            By continuing, you agree to SiteMarket’s <a href="/terms" className="underline hover:text-gray-600 dark:hover:text-gray-300">Terms</a> & <a href="/privacy" className="underline hover:text-gray-600 dark:hover:text-gray-300">Privacy Policy</a>.
          </p>
          <a href="/" className="mt-3 inline-block text-xs font-medium text-gray-500 transition hover:text-orange-600 dark:text-gray-400 dark:hover:text-orange-400">← Back to SiteMarket</a>
        </div>
      </section>

      <p className="mt-6 max-w-xs text-center text-xs text-gray-400 dark:text-gray-500">Secure access to your SiteMarket workspace.</p>

      <a href="/contact" className="fixed bottom-5 right-5 flex items-center gap-2 rounded-full bg-orange-500 px-4 py-2.5 text-xs font-semibold text-white shadow-lg transition hover:bg-orange-600">
        <span aria-hidden="true">?</span> Help & support
      </a>
    </main>
  );
}
