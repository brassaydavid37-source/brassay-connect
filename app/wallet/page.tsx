"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import type { User } from "@supabase/supabase-js";
import { getSupabase } from "@/lib/supabase";

type Currency = "SLE" | "USD" | "EUR" | "GBP";
const currencyNames: Record<Currency, string> = { SLE: "Sierra Leonean Leone", USD: "US Dollar", EUR: "Euro", GBP: "British Pound" };

export default function WalletPage() {
  const [user, setUser] = useState<User | null>(null);
  const [checking, setChecking] = useState(true);
  const [businessEligible, setBusinessEligible] = useState(false);
  const [currency, setCurrency] = useState<Currency>("SLE");
  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;
    const supabase = getSupabase();
    if (!supabase) { setChecking(false); setError("Account service is not connected. Please try again later."); return; }

    async function loadAccount(nextUser: User | null) {
      if (!active) return;
      setUser(nextUser);
      if (!nextUser) {
        setBusinessEligible(false);
        setChecking(false);
        return;
      }
      setChecking(true);
      const { data, error: lookupError } = await supabase
        .from("listings")
        .select("id")
        .eq("owner_id", nextUser.id)
        .eq("listing_type", "business")
        .eq("status", "approved")
        .limit(1)
        .maybeSingle();
      if (!active) return;
      setBusinessEligible(Boolean(data));
      setError(lookupError ? "We could not verify your approved business listing. Please try again." : "");
      try {
        const saved = localStorage.getItem("brassay_wallet_display_currency");
        if (saved && ["SLE", "USD", "EUR", "GBP"].includes(saved)) setCurrency(saved as Currency);
      } catch { /* Display preference is optional. */ }
      setChecking(false);
    }

    supabase.auth.getUser().then(({ data }) => loadAccount(data.user));
    const { data: listener } = supabase.auth.onAuthStateChange((_event, session) => {
      void loadAccount(session?.user ?? null);
    });
    return () => { active = false; listener.subscription.unsubscribe(); };
  }, []);

  if (checking) return <main style={shell}><p>Checking your business account…</p></main>;

  if (!user) return <main style={shell}>
    <header style={top}><Link href="/" style={brand}>BRASSAY CONNECT</Link><Link href="/" style={back}>Directory ↗</Link></header>
    <section style={panel}><div style={eyebrow}>BUSINESS ACCOUNT</div><h1 style={heading}>Business wallet.</h1><p style={muted}>Sign in to continue. Only accounts with an approved business listing can access this area.</p><Link href="/" style={darkButton}>Go to sign in ↗</Link></section>
  </main>;

  if (!businessEligible) return <main style={shell}>
    <header style={top}><Link href="/" style={brand}>BRASSAY CONNECT</Link><Link href="/" style={back}>← Directory</Link></header>
    <section style={{ ...panel, maxWidth: 650, margin: "42px auto" }}>
      <div style={eyebrow}>BUSINESS ACCESS CHECK</div>
      <h1 style={heading}>Business approval required.</h1>
      <p style={muted}>The BRASSAY business wallet is private to members who have at least one approved business listing. Customer and independent-worker accounts do not get a BRASSAY stored-value wallet.</p>
      {error && <p role="alert" style={{ color: "#9a3d2d", fontSize: 13 }}>{error}</p>}
      <Link href="/" style={darkButton}>Return to BRASSAY CONNECT ↗</Link>
    </section>
  </main>;

  return <main style={shell}>
    <header style={top}><Link href="/" style={brand}>BRASSAY CONNECT</Link><Link href="/" style={back}>← Directory</Link></header>
    <div style={{ maxWidth: 820, margin: "34px auto 0" }}>
      <div style={eyebrow}>APPROVED BUSINESS · PRIVATE PAYMENT VIEW</div>
      <h1 style={heading}>Business wallet.</h1>
      <p style={muted}>This is a business payment overview, not a customer wallet or a deposit account. Customers will pay businesses through supported external checkout methods once a provider is securely connected.</p>

      <section style={{ ...panel, background: "#17231d", color: "white", marginTop: 24 }}>
        <div style={{ display: "flex", justifyContent: "space-between", gap: 12, alignItems: "center" }}>
          <span style={{ color: "#c5d0c5", fontSize: 12 }}>Business payment overview</span>
          <span style={{ border: "1px solid #647363", borderRadius: 30, padding: "6px 10px", fontSize: 10, color: "#d5f36a" }}>NOT LIVE</span>
        </div>
        <div style={{ fontSize: 12, color: "#c5d0c5", marginTop: 28 }}>Verified payments received</div>
        <div style={{ fontSize: 36, letterSpacing: "-.05em", fontWeight: 800, marginTop: 4 }}>Not connected</div>
        <p style={{ fontSize: 12, color: "#c5d0c5", lineHeight: 1.6, marginBottom: 0 }}>No money is held by BRASSAY CONNECT. A payment total will appear only after a provider confirms the transaction and the server records it.</p>
      </section>

      <section style={{ ...panel, marginTop: 16 }}>
        <h2 style={subheading}>Display currency</h2>
        <p style={muted}>This preference changes display only. It does not convert, store or move money.</p>
        <select value={currency} onChange={e => { const next = e.target.value as Currency; setCurrency(next); try { localStorage.setItem("brassay_wallet_display_currency", next); } catch {} }} style={selectStyle}>
          {Object.entries(currencyNames).map(([code, name]) => <option key={code} value={code}>{code} — {name}</option>)}
        </select>
      </section>

      <section style={{ ...panel, marginTop: 16 }}>
        <h2 style={subheading}>Customer payment methods</h2>
        <div style={method}><div><b>Flot</b><p>Not connected to live checkout. QR screenshots are not accepted as payment confirmation.</p></div><span style={status}>Not live</span></div>
        <div style={method}><div><b>Other providers</b><p>Will be added after merchant approval, API setup and server-side payment verification.</p></div><span style={status}>Not connected</span></div>
        <div style={method}><div><b>Cryptocurrency</b><p>Disabled. BRASSAY is not operating a crypto custody or deposit wallet.</p></div><span style={status}>Disabled</span></div>
      </section>

      <section style={{ ...panel, marginTop: 16 }}>
        <h2 style={subheading}>Payment records</h2>
        <div style={{ padding: 18, background: "#f4f6f1", borderRadius: 12, color: "#667267", fontSize: 13, lineHeight: 1.6 }}>
          No verified payments are available yet. Failed, cancelled, refunded and duplicate payment attempts must be handled before checkout can go live.
        </div>
      </section>

      <section style={{ ...panel, marginTop: 16, background: "#fffaf0", border: "1px solid #ead9ac" }}>
        <h2 style={{ ...subheading, color: "#765b24" }}>Payment safety</h2>
        <p style={{ color: "#6b6049", fontSize: 13, lineHeight: 1.65, marginBottom: 0 }}>Never trust a payment screenshot or a customer's claim alone. BRASSAY will mark a payment successful only after a trusted provider confirms it directly to the server. Checkout remains disabled until that verification is tested.</p>
      </section>
      <p style={{ textAlign: "center", color: "#879087", fontSize: 11, margin: "24px 0" }}>Signed in as {user.email || "BRASSAY member"} · <Link href="/" style={{ color: "#526a35" }}>Account settings</Link></p>
    </div>
  </main>;
}

const shell = { minHeight: "100vh", background: "#f5f6f1", color: "#17221d", padding: "24px 16px 50px", fontFamily: "Arial, sans-serif" } as const;
const top = { maxWidth: 820, margin: "0 auto", display: "flex", alignItems: "center", justifyContent: "space-between" } as const;
const brand = { color: "#17221d", textDecoration: "none", fontWeight: 800, letterSpacing: ".08em", fontSize: 13 };
const back = { color: "#526052", textDecoration: "none", fontSize: 13 };
const panel = { background: "white", borderRadius: 16, padding: 22, boxShadow: "0 8px 30px rgba(20,35,22,.045)" } as const;
const eyebrow = { color: "#758276", fontSize: 10, letterSpacing: ".16em", fontWeight: 800 };
const heading = { fontSize: "clamp(42px, 8vw, 64px)", letterSpacing: "-.06em", margin: "12px 0", fontWeight: 700 };
const subheading = { fontSize: 20, letterSpacing: "-.03em", margin: "0 0 8px" };
const muted = { color: "#647066", fontSize: 13, lineHeight: 1.65 };
const darkButton = { display: "inline-block", background: "#17221d", color: "white", textDecoration: "none", padding: "13px 18px", borderRadius: 9, fontWeight: 700, fontSize: 13 };
const selectStyle = { width: "100%", padding: 13, borderRadius: 9, border: "1px solid #d9e0d7", background: "white", color: "#17221d", fontSize: 14 };
const method = { display: "flex", justifyContent: "space-between", alignItems: "center", gap: 12, padding: "15px 0", borderTop: "1px solid #edf0ea" } as const;
const status = { fontSize: 10, borderRadius: 30, padding: "7px 9px", background: "#eef1eb", color: "#596658", whiteSpace: "nowrap" as const };
