"use client";

import { FormEvent, useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { getSupabaseBrowserClient } from "@/lib/supabase-browser";

type Role = "customer" | "seller" | "admin";
type Profile = { id: string; full_name: string; email: string; role: Role; is_active: boolean; created_at?: string };
type ProductRow = { id: string; title: string; category: string | null; price: number; approval_status: string; rejection_reason?: string | null; description?: string; cover_image_url?: string | null; created_at?: string };
type OrderRow = { id: string; product_id: string | null; gross_amount: number; platform_commission?: number; seller_earning_85pct?: number; commission_rate?: number; payout_status?: string; payout_reference?: string | null; payout_scheduled_at?: string | null; created_at: string };
type WithdrawalRow = { id: string; amount: number; payout_method: string; payout_destination: string; status: string; payout_reference?: string | null; scheduled_at?: string | null };
type ApplicationRow = { id: string; profile_id: string; store_name: string; description: string; status: string; rejection_reason?: string | null; created_at: string; profiles?: { full_name?: string; email?: string } | null };
type UserRow = { id: string; full_name: string; email: string; role: Role; is_active: boolean; created_at: string };

const rolePath: Record<Role, string> = {
  customer: "/account/dashboard",
  seller: "/seller/dashboard",
  admin: "/admin/dashboard",
};

const menus: Record<Role, string[]> = {
  customer: ["Overview", "My orders", "Seller application", "My profile"],
  seller: ["Overview", "My products", "Sales & earnings", "Withdrawals", "Store profile"],
  admin: ["Overview", "Seller applications", "Product approvals", "Customers & sellers", "Orders", "Withdrawals"],
};

const money = (value: number) => "₹" + Number(value || 0).toLocaleString("en-IN", { maximumFractionDigits: 2 });
const dateLabel = (value?: string) => value ? new Date(value).toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" }) : "—";

export default function DashboardShell({ role }: { role: Role }) {
  const router = useRouter();
  const [profile, setProfile] = useState<Profile | null>(null);
  const [products, setProducts] = useState<ProductRow[]>([]);
  const [orders, setOrders] = useState<OrderRow[]>([]);
  const [withdrawals, setWithdrawals] = useState<WithdrawalRow[]>([]);
  const [applications, setApplications] = useState<ApplicationRow[]>([]);
  const [users, setUsers] = useState<UserRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [busyId, setBusyId] = useState("");
  const [notice, setNotice] = useState("");
  const [storeName, setStoreName] = useState("");
  const [storeDescription, setStoreDescription] = useState("");
  const [activeMenu, setActiveMenu] = useState("Overview");
  const [previewProduct, setPreviewProduct] = useState<ProductRow | null>(null);

  const heading = useMemo(() => ({
    customer: ["Customer workspace", "Your purchases, saved items and account details."],
    seller: ["Seller workspace", "Manage your digital products, orders and earnings."],
    admin: ["Platform control center", "Review applications, products and marketplace activity."],
  }[role]), [role]);

  const loadRoleData = async (client: ReturnType<typeof getSupabaseBrowserClient>, account: Profile) => {
    if (account.role === "customer") {
      const [orderResult, applicationResult] = await Promise.all([
        client.from("orders").select("id,product_id,gross_amount,created_at").eq("buyer_id", account.id).order("created_at", { ascending: false }).limit(20),
        client.from("seller_applications").select("id,profile_id,store_name,description,status,created_at").eq("profile_id", account.id).order("created_at", { ascending: false }).limit(1),
      ]);
      setOrders((orderResult.data || []) as OrderRow[]);
      setApplications((applicationResult.data || []) as ApplicationRow[]);
      if (orderResult.error || applicationResult.error) setNotice("Some account details could not be loaded. Check that the SiteMarket SQL setup has been applied.");
      return;
    }

    if (account.role === "seller") {
      const [productResult, orderResult, withdrawalResult] = await Promise.all([
        client.from("products").select("id,title,category,price,approval_status,created_at").eq("seller_id", account.id).order("created_at", { ascending: false }).limit(100),
        client.from("orders").select("id,product_id,gross_amount,seller_earning_85pct,created_at").order("created_at", { ascending: false }).limit(100),
        client.from("withdrawals").select("id,amount,payout_method,payout_destination,status").eq("seller_id", account.id).order("created_at", { ascending: false }).limit(50),
      ]);
      setProducts((productResult.data || []) as ProductRow[]);
      setOrders((orderResult.data || []) as OrderRow[]);
      setWithdrawals((withdrawalResult.data || []) as WithdrawalRow[]);
      if (productResult.error || orderResult.error || withdrawalResult.error) setNotice("Some seller information could not be loaded. Check database permissions and setup.");
      return;
    }

    const [userResult, productResult, applicationResult, orderResult, withdrawalResult] = await Promise.all([
      client.from("profiles").select("id,full_name,email,role,is_active,created_at").order("created_at", { ascending: false }).limit(100),
      client.from("products").select("id,title,category,price,approval_status,rejection_reason,description,cover_image_url,created_at").eq("approval_status", "pending_review").order("created_at", { ascending: false }).limit(100),
      client.from("seller_applications").select("id,profile_id,store_name,description,status,rejection_reason,created_at,profiles(full_name,email)").eq("status", "pending").order("created_at", { ascending: false }).limit(100),
      client.from("orders").select("id,product_id,gross_amount,platform_commission,seller_earning_85pct,commission_rate,payout_status,payout_reference,payout_scheduled_at,created_at").order("created_at", { ascending: false }).limit(100),
      client.from("withdrawals").select("id,amount,payout_method,payout_destination,status,payout_reference,scheduled_at").order("created_at", { ascending: false }).limit(100),
    ]);
    setUsers((userResult.data || []) as UserRow[]);
    setProducts((productResult.data || []) as ProductRow[]);
    setApplications((applicationResult.data || []) as ApplicationRow[]);
    setOrders((orderResult.data || []) as OrderRow[]);
    setWithdrawals((withdrawalResult.data || []) as WithdrawalRow[]);
    if (userResult.error || productResult.error || applicationResult.error || orderResult.error || withdrawalResult.error) setNotice("Some admin data could not be loaded. Check that the private dashboard SQL setup has been applied.");
  };

  useEffect(() => {
    let active = true;
    let client: ReturnType<typeof getSupabaseBrowserClient> | null = null;

    const loadAccount = async (userId: string) => {
      if (!client) return;
      const supabase = client;
      try {
        const { data, error } = await supabase.from("profiles")
          .select("id,full_name,email,role,is_active,created_at")
          .eq("auth_user_id", userId)
          .maybeSingle();

        if (!active) return;
        if (error || !data) {
          setNotice("Your account profile was not found. Run the SiteMarket SQL setup in Supabase, then sign in again.");
          setLoading(false);
          return;
        }

        const account = data as Profile;
        if (!account.is_active) {
          await supabase.auth.signOut();
          router.replace("/sign-in");
          return;
        }
        if (account.role !== role) {
          router.replace(rolePath[account.role]);
          return;
        }

        setProfile(account);
        await loadRoleData(supabase, account);
        if (active) setLoading(false);
      } catch (caught) {
        if (active) {
          setNotice(caught instanceof Error ? caught.message : "Unable to load your dashboard.");
          setLoading(false);
        }
      }
    };

    try {
      client = getSupabaseBrowserClient();
      const supabase = client;
      supabase.auth.getSession().then(({ data, error }) => {
        if (!active) return;
        if (error || !data.session?.user) {
          router.replace("/sign-in");
          return;
        }
        void loadAccount(data.session.user.id);
      });

      const { data: listener } = supabase.auth.onAuthStateChange((event, session) => {
        if (!active) return;
        if (event === "SIGNED_OUT" || !session?.user) {
          router.replace("/sign-in");
          return;
        }
        if (event === "SIGNED_IN" || event === "TOKEN_REFRESHED") void loadAccount(session.user.id);
      });

      return () => {
        active = false;
        listener.subscription.unsubscribe();
      };
    } catch (caught) {
      setNotice(caught instanceof Error ? caught.message : "Supabase configuration is missing.");
      setLoading(false);
    }
  }, [role, router]);

  const handleSignOut = async () => {
    try {
      const supabase = getSupabaseBrowserClient();
      await supabase.auth.signOut();
      router.replace("/sign-in");
    } catch (caught) {
      setNotice(caught instanceof Error ? caught.message : "Unable to sign out.");
    }
  };

  const applyAsSeller = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!profile) return;
    setBusyId("seller-application");
    setNotice("");
    try {
      const supabase = getSupabaseBrowserClient();
      const { error } = await supabase.from("seller_applications").insert({
        profile_id: profile.id,
        store_name: storeName.trim(),
        description: storeDescription.trim(),
      });
      if (error) throw error;
      setStoreName("");
      setStoreDescription("");
      setNotice("Your seller application has been submitted for admin review.");
      await loadRoleData(supabase, profile);
    } catch (caught) {
      setNotice(caught instanceof Error ? caught.message : "Could not submit your application.");
    } finally {
      setBusyId("");
    }
  };

  const reviewApplication = async (applicationId: string, approved: boolean, rejectionNote?: string) => {
    setBusyId(applicationId);
    setNotice("");
    try {
      const supabase = getSupabaseBrowserClient();
      const { error } = await supabase.rpc("review_seller_application", {
        target_application_id: applicationId,
        should_approve: approved,
        rejection_note: rejectionNote || null,
      });
      if (error) throw error;
      setNotice(approved ? "Seller application approved. Seller access is now active." : "Seller application declined.");
      if (profile) await loadRoleData(supabase, profile);
    } catch (caught) {
      setNotice(caught instanceof Error ? caught.message : "Could not update this application.");
    } finally {
      setBusyId("");
    }
  };

  const reviewProduct = async (productId: string, approved: boolean, rejectionNote?: string) => {
    setBusyId(productId);
    setNotice("");
    try {
      const supabase = getSupabaseBrowserClient();
      const { error } = await supabase.rpc("admin_review_product", {
        target_product_id: productId,
        should_approve: approved,
        rejection_note: rejectionNote || null,
      });
      if (error) throw error;
      setNotice(approved ? "Product approved and published." : "Product rejected.");
      if (profile) await loadRoleData(supabase, profile);
    } catch (caught) {
      setNotice(caught instanceof Error ? caught.message : "Could not review this product.");
    } finally {
      setBusyId("");
    }
  };

  const updatePayout = async (id: string, isWithdrawal: boolean, nextStatus: "processing" | "paid") => {
    let reference: string | null = null;
    if (nextStatus === "paid") { reference = window.prompt("Enter transaction reference:"); if (!reference?.trim()) return; }
    setBusyId(id); setNotice("");
    try {
      const supabase = getSupabaseBrowserClient();
      const { error } = await supabase.rpc(isWithdrawal ? "admin_update_withdrawal" : "admin_update_order_payout", isWithdrawal
        ? { target_withdrawal_id: id, next_status: nextStatus, transaction_reference: reference }
        : { target_order_id: id, next_status: nextStatus, transaction_reference: reference });
      if (error) throw error;
      setNotice("Payout status updated.");
      if (profile) await loadRoleData(supabase, profile);
    } catch (caught) { setNotice(caught instanceof Error ? caught.message : "Could not update payout."); }
    finally { setBusyId(""); }
  };

  const changeUserRole = async (profileId: string, newRole: Role) => {
    setBusyId(profileId);
    setNotice("");
    try {
      const supabase = getSupabaseBrowserClient();
      const { error } = await supabase.rpc("admin_set_profile_role", {
        target_profile_id: profileId,
        desired_role: newRole,
      });
      if (error) throw error;
      setNotice("Account role updated.");
      if (profile) await loadRoleData(supabase, profile);
    } catch (caught) {
      setNotice(caught instanceof Error ? caught.message : "Could not update the account role.");
    } finally {
      setBusyId("");
    }
  };

  if (loading) {
    return <div className="grid min-h-screen place-items-center bg-[#f4f7fb]"><div className="rounded-2xl border border-slate-200 bg-white px-8 py-7 text-center shadow-sm"><div className="mx-auto h-9 w-9 animate-spin rounded-full border-4 border-blue-100 border-t-orange-500" /><p className="mt-4 text-sm font-bold text-[#10264d]">Securing your workspace…</p></div></div>;
  }

  if (!profile) {
    return <main className="grid min-h-screen place-items-center bg-[#f4f7fb] p-5"><div className="max-w-lg rounded-2xl border border-slate-200 bg-white p-8 text-center shadow-sm"><p className="text-xs font-black uppercase tracking-[.2em] text-orange-600">SiteMarket account</p><h1 className="mt-3 text-2xl font-black text-[#10264d]">Dashboard setup needed</h1><p className="mt-3 text-sm leading-6 text-slate-600">{notice || "Your profile could not be loaded."}</p><a href="/sign-in" className="mt-6 inline-flex rounded-xl bg-[#10264d] px-5 py-3 text-sm font-bold text-white">Back to sign in</a></div></main>;
  }

  const sellerEarnings = orders.reduce((total, order) => total + Number(order.seller_earning_85pct || 0), 0);
  const stats = role === "customer"
    ? [{ label: "Orders placed", value: String(orders.length), note: "Your purchases" }, { label: "Digital library", value: String(orders.length), note: "Purchased items" }, { label: "Account status", value: "Active", note: "Secure account" }]
    : role === "seller"
      ? [{ label: "Products", value: String(products.length), note: "Your catalogue" }, { label: "Pending review", value: String(products.filter((item) => item.approval_status === "pending").length), note: "Awaiting approval" }, { label: "Sales generated", value: String(orders.length), note: "Your product sales" }, { label: "Your earnings", value: money(sellerEarnings), note: "Based on recorded orders" }]
      : [{ label: "Accounts", value: String(users.length), note: "Registered profiles" }, { label: "Seller applications", value: String(applications.length), note: "Awaiting review" }, { label: "Product approvals", value: String(products.length), note: "Pending moderation" }, { label: "Orders", value: String(orders.length), note: "Latest marketplace orders" }];

  const menuTarget = (label: string) => label.toLowerCase().replaceAll(" ", "-").replaceAll("&", "and");

  return (
    <div className="min-h-screen bg-[#f4f7fb] text-slate-900 lg:flex">
      <aside className="flex w-full flex-col bg-[#10264d] text-white lg:fixed lg:inset-y-0 lg:w-[268px]">
        <div className="flex items-center justify-between border-b border-white/10 px-6 py-5">
          <a href="/" className="flex items-center gap-3"><span className="grid h-10 w-10 place-items-center rounded-xl bg-gradient-to-br from-orange-400 to-orange-600 text-lg font-black">S</span><span className="text-lg font-black">Site<span className="text-orange-400">Market</span><small className="block text-[9px] font-semibold uppercase tracking-[.22em] text-blue-100/45">Private workspace</small></span></a>
          <span className="rounded-full border border-white/15 bg-white/10 px-2.5 py-1 text-[9px] font-black uppercase tracking-wider">{role}</span>
        </div>
        <div className="px-5 py-5">
          <p className="text-[10px] font-extrabold uppercase tracking-[.2em] text-blue-100/40">Workspace menu</p>
          <nav className="mt-3 flex gap-2 overflow-x-auto pb-1 lg:flex-col lg:overflow-visible">
            {menus[role].map((item) => <a key={item} href={"#" + menuTarget(item)} onClick={() => setActiveMenu(item)} className={"shrink-0 rounded-xl px-4 py-3 text-sm font-semibold transition " + (activeMenu === item ? "bg-orange-500 text-white shadow-lg shadow-orange-950/20" : "text-blue-100/75 hover:bg-white/10 hover:text-white")}>{item}</a>)}
          </nav>
        </div>
        <div className="mt-auto hidden border-t border-white/10 p-5 lg:block">
          <a href="/" className="block rounded-xl border border-white/15 px-4 py-3 text-center text-xs font-bold text-blue-100/75 transition hover:bg-white/10 hover:text-white">← Back to marketplace</a>
        </div>
      </aside>

      <div className="min-w-0 flex-1 lg:ml-[268px]">
        <header className="sticky top-0 z-30 flex items-center justify-between gap-4 border-b border-slate-200 bg-white/90 px-5 py-4 backdrop-blur-xl sm:px-8">
          <div><p className="text-[10px] font-black uppercase tracking-[.2em] text-orange-600">{role} account</p><p className="mt-1 text-sm font-extrabold text-[#10264d]">{profile.full_name || "SiteMarket member"}</p></div>
          <div className="flex items-center gap-3"><div className="hidden text-right sm:block"><p className="text-xs font-bold text-slate-700">{profile.email}</p><p className="mt-1 text-[10px] font-semibold text-emerald-600">Secure session</p></div><span className="grid h-10 w-10 place-items-center rounded-full bg-blue-50 text-sm font-black text-blue-800">{(profile.full_name || "S").slice(0, 1).toUpperCase()}</span><button type="button" onClick={handleSignOut} className="rounded-xl border border-slate-200 px-3 py-2.5 text-xs font-bold text-slate-600 transition hover:border-orange-200 hover:text-orange-600">Sign out</button></div>
        </header>

        <main className="mx-auto max-w-[1450px] space-y-8 p-5 sm:p-8">
          <section id="overview" className="relative overflow-hidden rounded-[1.7rem] bg-gradient-to-r from-[#10264d] to-[#17427b] p-7 text-white shadow-xl shadow-blue-900/10 sm:p-9">
            <div className="absolute -right-10 -top-24 h-64 w-64 rounded-full border-[35px] border-white/5" />
            <div className="relative"><p className="text-[10px] font-black uppercase tracking-[.22em] text-orange-300">{heading[0]}</p><h1 className="mt-3 max-w-2xl text-2xl font-black leading-tight sm:text-3xl">Hello, {profile.full_name?.split(" ")[0] || "there"}.</h1><p className="mt-2 max-w-2xl text-sm leading-6 text-blue-100/75">{heading[1]}</p></div>
          </section>

          {notice && <div role="status" className="flex items-start justify-between gap-4 rounded-xl border border-blue-100 bg-blue-50 px-4 py-3 text-sm leading-6 text-blue-900"><span>{notice}</span><button type="button" onClick={() => setNotice("")} className="font-bold">×</button></div>}
          {previewProduct && <div className="fixed inset-0 z-[70] grid place-items-center bg-slate-950/60 p-4" role="dialog" aria-modal="true" aria-label="Product preview"><div className="w-full max-w-lg rounded-2xl bg-white p-6 shadow-2xl"><div className="flex items-start justify-between gap-4"><div><p className="text-[10px] font-black uppercase tracking-[.2em] text-orange-600">Submission preview</p><h3 className="mt-2 text-xl font-black text-[#10264d]">{previewProduct.title}</h3></div><button type="button" onClick={() => setPreviewProduct(null)} className="rounded-lg border px-3 py-1 text-sm">Close</button></div><p className="mt-4 text-sm text-slate-600">Category: {previewProduct.category || "Not specified"}</p><p className="mt-2 text-sm text-slate-600">Price: {money(previewProduct.price)}</p><p className="mt-2 text-sm text-slate-600">Status: {previewProduct.approval_status}</p>{previewProduct.cover_image_url && <img src={previewProduct.cover_image_url} alt={previewProduct.title} className="mt-4 max-h-56 w-full rounded-xl object-cover" />}<p className="mt-4 whitespace-pre-wrap text-sm leading-6 text-slate-600">{previewProduct.description || "No description submitted."}</p><p className="mt-4 rounded-xl bg-amber-50 p-3 text-xs leading-5 text-amber-900">This preview shows the submitted listing data. The public product detail route still uses the sample catalogue, so approval changes the product status but a database-backed storefront page is still needed before this listing can appear publicly.</p></div></div>}

          <section className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
            {stats.map((item) => <article key={item.label} className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm"><p className="text-xs font-bold text-slate-500">{item.label}</p><p className="mt-3 text-2xl font-black tracking-tight text-[#10264d]">{item.value}</p><p className="mt-1 text-[11px] text-slate-400">{item.note}</p></article>)}
          </section>

          {role === "customer" && <>
            <section id="my-orders" className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
              <div className="flex flex-wrap items-center justify-between gap-3"><div><p className="text-[10px] font-black uppercase tracking-[.2em] text-orange-600">Purchase history</p><h2 className="mt-1 text-xl font-black text-[#10264d]">My orders</h2></div><a href="/#explore" className="text-xs font-bold text-blue-700 hover:text-orange-600">Explore products →</a></div>
              {orders.length ? <div className="mt-5 space-y-3">{orders.map((item) => <div key={item.id} className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-slate-100 p-4"><div><p className="text-sm font-bold text-slate-800">Order #{item.id.slice(0, 8).toUpperCase()}</p><p className="mt-1 text-xs text-slate-500">Product reference: {item.product_id ? item.product_id.slice(0, 8) : "N/A"} · {dateLabel(item.created_at)}</p></div><p className="font-black text-[#10264d]">{money(item.gross_amount)}</p></div>)}</div> : <div className="mt-5 rounded-xl border border-dashed border-slate-200 py-10 text-center"><p className="font-bold text-slate-700">Your order history is empty</p><p className="mt-1 text-xs text-slate-500">Products you purchase will appear here.</p></div>}
            </section>
            <section id="seller-application" className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
              <p className="text-[10px] font-black uppercase tracking-[.2em] text-orange-600">Grow with SiteMarket</p><h2 className="mt-1 text-xl font-black text-[#10264d]">Become a seller</h2><p className="mt-2 max-w-2xl text-sm leading-6 text-slate-500">Tell us about your digital store. The SiteMarket admin team reviews applications before seller tools are enabled.</p>
              {applications[0] ? <div className="mt-5 flex flex-wrap items-center justify-between gap-3 rounded-xl bg-blue-50 p-4"><div><p className="font-bold text-[#10264d]">{applications[0].store_name}</p><p className="mt-1 text-xs text-slate-500">Submitted {dateLabel(applications[0].created_at)}</p></div><span className={"rounded-full px-3 py-1.5 text-xs font-extrabold " + (applications[0].status === "approved" ? "bg-emerald-100 text-emerald-700" : applications[0].status === "rejected" ? "bg-rose-100 text-rose-700" : "bg-amber-100 text-amber-700")}>{applications[0].status}</span></div> : <form onSubmit={applyAsSeller} className="mt-5 grid gap-4 md:grid-cols-2"><div><label htmlFor="storeName" className="mb-2 block text-xs font-bold text-slate-700">Store name</label><input id="storeName" required value={storeName} onChange={(event) => setStoreName(event.target.value)} placeholder="Your creator brand" className="w-full rounded-xl border border-slate-200 px-4 py-3 text-sm outline-none focus:border-blue-500" /></div><div><label htmlFor="storeDescription" className="mb-2 block text-xs font-bold text-slate-700">What will you sell?</label><input id="storeDescription" required value={storeDescription} onChange={(event) => setStoreDescription(event.target.value)} placeholder="Templates, e-books, source code..." className="w-full rounded-xl border border-slate-200 px-4 py-3 text-sm outline-none focus:border-blue-500" /></div><div className="md:col-span-2"><button disabled={busyId === "seller-application"} className="rounded-xl bg-orange-500 px-5 py-3 text-sm font-extrabold text-white hover:bg-orange-600 disabled:opacity-60">{busyId === "seller-application" ? "Submitting..." : "Submit seller application →"}</button></div></form>}
            </section>
            <section id="my-profile" className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm"><p className="text-[10px] font-black uppercase tracking-[.2em] text-orange-600">Account information</p><h2 className="mt-1 text-xl font-black text-[#10264d]">My profile</h2><div className="mt-5 grid gap-4 sm:grid-cols-2"><div><p className="text-xs text-slate-400">Full name</p><p className="mt-1 text-sm font-bold text-slate-800">{profile.full_name}</p></div><div><p className="text-xs text-slate-400">Email address</p><p className="mt-1 text-sm font-bold text-slate-800">{profile.email}</p></div></div></section>
          </>}

          {role === "seller" && <>
            <section id="my-products" className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm"><div className="flex flex-wrap items-center justify-between gap-3"><div><p className="text-[10px] font-black uppercase tracking-[.2em] text-orange-600">Your catalogue</p><h2 className="mt-1 text-xl font-black text-[#10264d]">My products</h2></div><span className="rounded-full bg-blue-50 px-3 py-1.5 text-xs font-bold text-blue-800">{products.length} listed</span></div>{products.length ? <div className="mt-5 overflow-x-auto"><table className="w-full min-w-[560px] text-left text-sm"><thead className="text-[10px] uppercase tracking-wider text-slate-400"><tr><th className="pb-3">Product</th><th className="pb-3">Category</th><th className="pb-3">Price</th><th className="pb-3">Status</th></tr></thead><tbody>{products.map((item) => <tr key={item.id} className="border-t border-slate-100"><td className="py-4 font-bold text-slate-800">{item.title}</td><td className="py-4 text-slate-500">{item.category}</td><td className="py-4 font-bold text-[#10264d]">{money(item.price)}</td><td className="py-4"><span className={"rounded-full px-3 py-1 text-[10px] font-extrabold " + (item.approval_status === "approved" ? "bg-emerald-50 text-emerald-700" : "bg-amber-50 text-amber-700")}>{item.approval_status}</span></td></tr>)}</tbody></table></div> : <div className="mt-5 rounded-xl border border-dashed border-slate-200 py-10 text-center"><p className="font-bold text-slate-700">No products yet</p><p className="mt-1 text-xs text-slate-500">Your approved product catalogue will appear here.</p></div>}</section>
            <section id="sales-and-earnings" className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm"><p className="text-[10px] font-black uppercase tracking-[.2em] text-orange-600">Performance</p><h2 className="mt-1 text-xl font-black text-[#10264d]">Sales & earnings</h2><div className="mt-5 grid gap-4 sm:grid-cols-2"><div className="rounded-xl bg-blue-50 p-5"><p className="text-xs font-bold text-blue-700">Recorded sales</p><p className="mt-2 text-2xl font-black text-[#10264d]">{orders.length}</p></div><div className="rounded-xl bg-orange-50 p-5"><p className="text-xs font-bold text-orange-700">Seller earnings</p><p className="mt-2 text-2xl font-black text-[#10264d]">{money(sellerEarnings)}</p></div></div><p className="mt-4 text-xs leading-5 text-slate-400">Earnings are calculated from orders recorded in the marketplace database. Payment settlement requires a connected payment provider.</p></section>
            <section id="withdrawals" className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm"><p className="text-[10px] font-black uppercase tracking-[.2em] text-orange-600">Payout center</p><h2 className="mt-1 text-xl font-black text-[#10264d]">Withdrawals</h2>{withdrawals.length ? <div className="mt-5 space-y-3">{withdrawals.map((item) => <div key={item.id} className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-slate-100 p-4"><div><p className="font-bold text-slate-800">{money(item.amount)} · {item.payout_method.toUpperCase()}</p><p className="mt-1 text-xs text-slate-500">{item.payout_destination}</p>{item.scheduled_at && <p className="mt-1 text-[11px] text-slate-400">Scheduled: {new Date(item.scheduled_at).toLocaleString("en-IN", { timeZone: "Asia/Kolkata" })} IST</p>}{item.payout_reference && <p className="mt-1 text-[11px] text-emerald-700">Transaction reference: {item.payout_reference}</p>}</div><span className="rounded-full bg-amber-50 px-3 py-1 text-xs font-extrabold text-amber-700">{item.status}</span></div>)}</div> : <p className="mt-5 rounded-xl border border-dashed border-slate-200 py-9 text-center text-sm text-slate-500">No withdrawal requests yet.</p>}</section>
            <section id="store-profile" className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm"><p className="text-[10px] font-black uppercase tracking-[.2em] text-orange-600">Seller account</p><h2 className="mt-1 text-xl font-black text-[#10264d]">Store profile</h2><p className="mt-3 text-sm text-slate-600">{profile.full_name} · {profile.email}</p><p className="mt-2 text-xs text-slate-400">Store profile editing and digital file uploads can be enabled when the marketplace storage workflow is connected.</p></section>
          </>}

          {role === "admin" && <>
            <section id="seller-applications" className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm"><div className="flex flex-wrap items-center justify-between gap-3"><div><p className="text-[10px] font-black uppercase tracking-[.2em] text-orange-600">Marketplace quality</p><h2 className="mt-1 text-xl font-black text-[#10264d]">Seller applications</h2></div><span className="rounded-full bg-amber-50 px-3 py-1.5 text-xs font-bold text-amber-700">{applications.length} pending</span></div>{applications.length ? <div className="mt-5 space-y-3">{applications.map((item) => <div key={item.id} className="flex flex-wrap items-center justify-between gap-4 rounded-xl border border-slate-100 p-4"><div className="min-w-0"><p className="font-bold text-slate-800">{item.store_name}</p><p className="mt-1 text-xs text-slate-500">{item.description} · {dateLabel(item.created_at)}</p><p className="mt-1 text-xs text-slate-500">{item.profiles?.full_name || "Applicant"} · {item.profiles?.email || item.profile_id.slice(0, 8)}</p></div><div className="flex gap-2"><button type="button" disabled={busyId === item.id} onClick={() => { const reason = window.prompt("Reason for declining this seller application:"); if (reason?.trim()) reviewApplication(item.id, false, reason.trim()); }} className="rounded-lg border border-rose-200 px-3 py-2 text-xs font-bold text-rose-600 disabled:opacity-50">Decline</button><button type="button" disabled={busyId === item.id} onClick={() => reviewApplication(item.id, true)} className="rounded-lg bg-emerald-600 px-3 py-2 text-xs font-bold text-white disabled:opacity-50">Approve seller</button></div></div>)}</div> : <p className="mt-5 rounded-xl border border-dashed border-slate-200 py-9 text-center text-sm text-slate-500">No seller applications waiting for review.</p>}</section>

            <section id="product-approvals" className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm"><p className="text-[10px] font-black uppercase tracking-[.2em] text-orange-600">Content moderation</p><h2 className="mt-1 text-xl font-black text-[#10264d]">Product approvals</h2>{products.length ? <div className="mt-5 space-y-3">{products.map((item) => <div key={item.id} className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-slate-100 p-4"><div><p className="font-bold text-slate-800">{item.title}</p><p className="mt-1 text-xs text-slate-500">{item.category} · {money(item.price)} · Submitted {dateLabel(item.created_at)}</p></div><div className="flex gap-2"><button type="button" onClick={() => setPreviewProduct(item)} className="rounded-lg border border-blue-200 px-3 py-2 text-xs font-bold text-blue-700">Preview</button><button type="button" disabled={busyId === item.id} onClick={() => { const reason = window.prompt("Reason for rejecting this product:"); if (reason?.trim()) reviewProduct(item.id, false, reason.trim()); }} className="rounded-lg border border-rose-200 px-3 py-2 text-xs font-bold text-rose-600 disabled:opacity-50">Reject</button><button type="button" disabled={busyId === item.id} onClick={() => reviewProduct(item.id, true)} className="rounded-lg bg-emerald-600 px-3 py-2 text-xs font-bold text-white disabled:opacity-50">Approve</button></div></div>)}</div> : <p className="mt-5 rounded-xl border border-dashed border-slate-200 py-9 text-center text-sm text-slate-500">No products are waiting for approval.</p>}</section>

            <section id="customers-and-sellers" className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm"><p className="text-[10px] font-black uppercase tracking-[.2em] text-orange-600">Access management</p><h2 className="mt-1 text-xl font-black text-[#10264d]">Customers & sellers</h2><div className="mt-5 overflow-x-auto"><table className="w-full min-w-[650px] text-left text-sm"><thead className="text-[10px] uppercase tracking-wider text-slate-400"><tr><th className="pb-3">Account</th><th className="pb-3">Email</th><th className="pb-3">Role</th><th className="pb-3">Access</th><th className="pb-3">Change role</th></tr></thead><tbody>{users.map((item) => <tr key={item.id} className="border-t border-slate-100"><td className="py-4 font-bold text-slate-800">{item.full_name}</td><td className="py-4 text-slate-500">{item.email}</td><td className="py-4"><span className="rounded-full bg-blue-50 px-2.5 py-1 text-[10px] font-bold text-blue-800">{item.role}</span></td><td className="py-4 text-xs text-slate-500">{item.is_active ? "Active" : "Inactive"}</td><td className="py-4"><select disabled={busyId === item.id || item.id === profile.id} value={item.role} onChange={(event) => changeUserRole(item.id, event.target.value as Role)} className="rounded-lg border border-slate-200 bg-white px-2 py-2 text-xs font-semibold text-slate-700"><option value="customer">Customer</option><option value="seller">Seller</option><option value="admin">Admin</option></select></td></tr>)}</tbody></table></div></section>

            <section id="orders" className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm"><p className="text-[10px] font-black uppercase tracking-[.2em] text-orange-600">Marketplace activity</p><h2 className="mt-1 text-xl font-black text-[#10264d]">Recent orders</h2>{orders.length ? <div className="mt-5 space-y-3">{orders.slice(0, 10).map((item) => <div key={item.id} className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 pb-3"><div><p className="text-sm font-bold text-slate-800">Order #{item.id.slice(0, 8).toUpperCase()}</p><p className="mt-1 text-xs text-slate-500">{dateLabel(item.created_at)} · Payout: {item.payout_status || "scheduled"}{item.payout_scheduled_at ? " · " + new Date(item.payout_scheduled_at).toLocaleString("en-IN", { timeZone: "Asia/Kolkata" }) + " IST" : ""}</p>{item.payout_reference && <p className="mt-1 text-[11px] text-emerald-700">Reference: {item.payout_reference}</p>}<div className="mt-2 flex gap-2">{item.payout_status !== "paid" && <button type="button" disabled={busyId === item.id} onClick={() => updatePayout(item.id, false, "processing")} className="rounded-lg border px-2 py-1 text-[10px]">Processing</button>}<button type="button" disabled={busyId === item.id || item.payout_status === "paid"} onClick={() => updatePayout(item.id, false, "paid")} className="rounded-lg bg-emerald-600 px-2 py-1 text-[10px] text-white">Mark paid</button></div></div><div className="text-right"><p className="font-black text-[#10264d]">{money(item.gross_amount)}</p><p className="mt-1 text-[11px] text-slate-500">15% platform fee: {money(item.platform_commission || 0)}</p><p className="text-[11px] font-bold text-emerald-700">Seller 85%: {money(item.seller_earning_85pct || 0)}</p></div></div>)}</div> : <p className="mt-5 text-sm text-slate-500">No orders recorded.</p>}</section>

            <section id="withdrawals" className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm"><p className="text-[10px] font-black uppercase tracking-[.2em] text-orange-600">Payout operations</p><h2 className="mt-1 text-xl font-black text-[#10264d]">Withdrawal requests</h2>{withdrawals.length ? <div className="mt-5 space-y-3">{withdrawals.map((item) => <div key={item.id} className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 pb-3"><div><p className="font-bold text-slate-800">{money(item.amount)} · {item.payout_method.toUpperCase()}</p><p className="mt-1 text-xs text-slate-500">{item.payout_destination}</p>{item.scheduled_at && <p className="mt-1 text-[11px] text-slate-400">Scheduled: {new Date(item.scheduled_at).toLocaleString("en-IN", { timeZone: "Asia/Kolkata" })} IST</p>}{item.payout_reference && <p className="mt-1 text-[11px] text-emerald-700">Transaction reference: {item.payout_reference}</p>}<div className="mt-2 flex gap-2">{item.status !== "paid" && <button type="button" disabled={busyId === item.id} onClick={() => updatePayout(item.id, true, "processing")} className="rounded-lg border px-2 py-1 text-[10px]">Processing</button>}<button type="button" disabled={busyId === item.id || item.status === "paid"} onClick={() => updatePayout(item.id, true, "paid")} className="rounded-lg bg-emerald-600 px-2 py-1 text-[10px] text-white">Mark paid</button></div></div><span className="rounded-full bg-amber-50 px-3 py-1 text-xs font-bold text-amber-700">{item.status}</span></div>)}</div> : <p className="mt-5 text-sm text-slate-500">No withdrawal requests recorded.</p>}</section>
          </>}
        </main>
      </div>
    </div>
  );
}
