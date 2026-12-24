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
  const [currency, setCurrency] = useState<Currency>("SLE");
  const [message, setMessage] = useState("");

  useEffect(() => {
    const supabase = getSupabase();
    if (!supabase) { setChecking(false); return; }
    supabase.auth.getUser().then(({ data }) => {
      setUser(data.user);
      setChecking(false);
    });
    const { data: listener } = supabase.auth.onAuthStateChange((_event, session) => setUser(session?.user ?? null));
    return () => listener.subscription.unsubscribe();
  }, []);

  if (checking) return <main style={shell}><p>Loading your wallet…</p></main>;

  if (!user) return <main style={shell}>
    <header style={top}><Link href="/" style={brand}>BRASSAY CONNECT</Link><Link href="/" style={back}>Directory ↗</Link></header>
    <section style={panel}><div style={eyebrow}>BUSINESS ACCOUNT</div><h1 style={heading}>Business wallet.</h1><p style={muted}>Sign in to view the business payment area. Business wallet access will be available to eligible business accounts.</p><Link href="/" style={darkButton}>Go to sign in ↗</Link></section>
  </main>;

  return <main style={shell}>
    <header style={top}><Link href="/" style={brand}>BRASSAY CONNECT</Link><Link href="/" style={back}>← Directory</Link></header>
    <div style={{ maxWidth: 820, margin: "34px auto 0" }}>
      <div style={eyebrow}>BUSINESS PAYMENTS · PRIVATE VIEW</div>
      <h1 style={heading}>Wallet.</h1>
      <p style={muted}>This area is intended for approved business owners to review verified business payment activity. Customers do not receive a BRASSAY balance-holding wallet; they pay businesses through supported checkout methods.</p>

      <section style={{ ...panel, background: "#17231d", color: "white", marginTop: 24 }}>
        <div style={{ display: "flex", justifyContent: "space-between", gap: 12, alignItems: "center" }}>
          <span style={{ color: "#c5d0c5", fontSize: 12 }}>Business payment overview</span>
          <span style={{ border: "1px solid #647363", borderRadius: 30, padding: "6px 10px", fontSize: 10, color: "#d5f36a" }}>PREVIEW</span>
        </div>
        <div style={{ fontSize: 12, color: "#c5d0c5", marginTop: 28 }}>Verified business wallet balance</div>
        <div style={{ fontSize: 42, letterSpacing: "-.05em", fontWeight: 800, marginTop: 4 }}>Not available yet</div>
        <p style={{ fontSize: 12, color: "#c5d0c5", lineHeight: 1.6, marginBottom: 0 }}>A balance will appear only when a secure payment provider and verified transaction ledger are connected.</p>
      </section>

      <section style={{ ...panel, marginTop: 16 }}>
        <h2 style={subheading}>Display currency</h2>
        <p style={muted}>This changes how amounts are displayed later. It does not convert, store or move money.</p>
        <select value={currency} onChange={e => { const next = e.target.value as Currency; setCurrency(next); try { localStorage.setItem("brassay_wallet_display_currency", next); } catch {} }} style={selectStyle}>
          {Object.entries(currencyNames).map(([code, name]) => <option key={code} value={code}>{code} — {name}</option>)}
        </select>
        <div style={{ fontSize: 11, color: "#758176", marginTop: 9 }}>Selected display currency: {currency}</div>
      </section>

      <section style={{ ...panel, marginTop: 16 }}>
        <h2 style={subheading}>Business payment methods</h2>
        <div style={method}><div><b>Flot</b><p>Testing only. Not connected to live customer checkout.</p></div><span style={status}>Testing</span></div>
        <div style={method}><div><b>Customer checkout providers</b><p>Customers will pay through a supported provider when checkout is connected and verified.</p></div><span style={status}>Not connected</span></div>
        <div style={method}><div><b>Cryptocurrency</b><p>Unavailable until secure custody, compliance and transaction verification are established.</p></div><span style={status}>Disabled</span></div>
      </section>

      <section style={{ ...panel, marginTop: 16 }}>
        <h2 style={subheading}>Transaction history</h2>
        <div style={{ padding: 18, background: "#f4f6f1", borderRadius: 12, color: "#667267", fontSize: 13, lineHeight: 1.6 }}>
          No verified business transactions to display yet. Business payment records will appear only after a provider confirms each payment server-to-server.
        </div>
      </section>

      <section style={{ ...panel, marginTop: 16, background: "#fffaf0", border: "1px solid #ead9ac" }}>
        <h2 style={{ ...subheading, color: "#765b24" }}>Security notice</h2>
        <p style={{ color: "#6b6049", fontSize: 13, lineHeight: 1.65, marginBottom: 0 }}>Never send money based only on a screenshot or payment claim. Confirm transactions inside the payment provider. BRASSAY CONNECT does not currently store deposits, provide withdrawals, or operate a crypto wallet. Customer checkout is not live yet.</p>
      </section>
      {message && <p role="status">{message}</p>}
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
