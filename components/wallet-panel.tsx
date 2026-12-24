"use client";

import Link from "next/link";
import { useEffect, useState } from "react";

type Props = { onClose: () => void };
const currencies = [
  { code: "SLE", name: "Sierra Leonean Leone" },
  { code: "USD", name: "US Dollar" },
  { code: "GBP", name: "British Pound" },
  { code: "EUR", name: "Euro" },
  { code: "GHS", name: "Ghanaian Cedi" },
  { code: "NGN", name: "Nigerian Naira" },
];
const cryptoAssets = [
  { code: "BTC", name: "Bitcoin", symbol: "₿", color: "#f3a842" },
  { code: "ETH", name: "Ethereum", symbol: "◆", color: "#8994b8" },
  { code: "USDT", name: "Tether", symbol: "₮", color: "#36a985" },
  { code: "USDC", name: "USD Coin", symbol: "$", color: "#4c8fe8" },
  { code: "SOL", name: "Solana", symbol: "◎", color: "#8b72dc" },
  { code: "BNB", name: "BNB", symbol: "◆", color: "#d7a934" },
  { code: "XRP", name: "XRP", symbol: "✕", color: "#66717d" },
];

export default function WalletPanel({ onClose }: Props) {
  const [currency, setCurrency] = useState("SLE");
  const [showBalance, setShowBalance] = useState(false);
  const [activeTab, setActiveTab] = useState<"fiat" | "crypto">("fiat");
  const [notice, setNotice] = useState("");
  const [showDetails, setShowDetails] = useState(false);
  const [setupMethod, setSetupMethod] = useState<string | null>(null);

  useEffect(() => {
    try {
      const saved = localStorage.getItem("brassay_wallet_currency");
      if (saved && currencies.some(item => item.code === saved)) setCurrency(saved);
    } catch { /* Keep the default display currency if storage is unavailable. */ }
  }, []);

  function updateCurrency(value: string) {
    setCurrency(value);
    try { localStorage.setItem("brassay_wallet_currency", value); } catch { /* Keep the selection for this session. */ }
  }

  function unavailable(label: string) {
    setNotice(label + " is not connected yet. No money or cryptocurrency has been moved.");
  }

  const actionStyle: React.CSSProperties = {
    border: 0, borderRadius: 999, background: "#f0f2f4", color: "#17233d",
    minHeight: 48, padding: "0 15px", display: "flex", alignItems: "center",
    justifyContent: "center", gap: 9, fontSize: 13, fontWeight: 750, cursor: "pointer"
  };

  return (
    <div role="presentation" onMouseDown={event => { if (event.target === event.currentTarget) onClose(); }}
      style={{ position:"fixed", inset:0, zIndex:1000, background:"rgba(8,15,27,.62)", display:"grid", placeItems:"center", padding:12 }}>
      <section role="dialog" aria-modal="true" aria-labelledby="brassay-wallet-title"
        style={{ width:"min(100%,620px)", maxHeight:"94dvh", overflowY:"auto", background:"#fff", color:"#17233d", borderRadius:26, padding:"20px 18px 24px", boxShadow:"0 24px 80px rgba(0,0,0,.28)", fontFamily:"Arial,sans-serif" }}>
        <header style={{ display:"flex", justifyContent:"space-between", alignItems:"center", gap:12, marginBottom:20 }}>
          <div style={{ display:"flex", alignItems:"center", gap:11 }}>
            <div style={{ width:43, height:43, borderRadius:50, display:"grid", placeItems:"center", background:"#e8f5f6", color:"#167f91", fontSize:19, fontWeight:800 }}>B</div>
            <div><div style={{ fontSize:10, letterSpacing:2, fontWeight:800, color:"#748093" }}>BRASSAY CONNECT</div><h2 id="brassay-wallet-title" style={{ fontSize:23, margin:"4px 0 0", letterSpacing:-.7 }}>My Wallet</h2></div>
          </div>
          <button type="button" onClick={onClose} aria-label="Close wallet" style={{ border:0, borderRadius:50, width:42, height:42, fontSize:25, background:"#f1f3f5", color:"#17233d", cursor:"pointer" }}>×</button>
        </header>

        <div style={{ position:"relative", overflow:"hidden", padding:"24px 22px 21px", borderRadius:"25px 25px 25px 25px", color:"#fff", background:"linear-gradient(118deg,#48aeb8 0%,#73c4d1 56%,#83c8d9 100%)", boxShadow:"0 16px 34px rgba(59,151,169,.2)" }}>
          <div aria-hidden="true" style={{ position:"absolute", width:190, height:190, border:"1px solid #ffffff30", borderRadius:"50%", right:-58, top:-75 }} />
          <div aria-hidden="true" style={{ position:"absolute", width:140, height:140, border:"1px solid #ffffff24", borderRadius:"50%", right:-25, top:-48 }} />
          <div style={{ position:"relative", display:"flex", alignItems:"center", justifyContent:"space-between", gap:10 }}>
            <span style={{ fontSize:13, opacity:.9 }}>Available balance · {currency}</span>
            <span style={{ fontSize:23, fontWeight:800 }}>◇</span>
          </div>
          <div style={{ position:"relative", display:"flex", alignItems:"center", gap:12, marginTop:10 }}>
            <strong style={{ fontSize:29, letterSpacing:-.6 }}>{showBalance ? "Not connected" : "••••••••"}</strong>
            <button type="button" onClick={() => setShowBalance(v => !v)} aria-label={showBalance ? "Hide balance" : "Show balance"} style={{ border:0, background:"transparent", color:"#fff", fontSize:19, cursor:"pointer" }}>{showBalance ? "◉" : "◎"}</button>
          </div>
          <div style={{ position:"relative", display:"flex", alignItems:"center", justifyContent:"space-between", gap:10, flexWrap:"wrap", marginTop:25 }}>
            <button type="button" onClick={() => unavailable("Add money")} style={{ border:0, borderRadius:99, padding:"12px 16px", background:"#287f91", color:"#fff", fontSize:12, fontWeight:800, cursor:"pointer" }}>＋ Add money</button>
            <button type="button" onClick={() => setShowDetails(v => !v)} style={{ border:0, background:"transparent", color:"#fff", fontSize:12, fontWeight:750, cursor:"pointer" }}>ⓘ {showDetails ? "Hide details" : "Details"}</button>
          </div>
          {showDetails && <div style={{ position:"relative", marginTop:14, paddingTop:12, borderTop:"1px solid #ffffff55", fontSize:12, lineHeight:1.6 }}>Wallet status: Not activated. No funds are currently held in BRASSAY CONNECT. Your selected currency is for display only.</div>}
        </div>

        <div style={{ display:"flex", justifyContent:"center", gap:7, margin:"17px 0 20px" }}>
          <span style={{ width:7, height:7, borderRadius:9, background:"#26364a" }} />
          <span style={{ width:7, height:7, borderRadius:9, background:"#cbd2d9" }} />
        </div>

        <div style={{ display:"grid", gridTemplateColumns:"repeat(4,minmax(0,1fr))", gap:8 }}>
          {[["➤","Send"],["♧","Request"],["▣","Pay"],["•••","More"]].map(([symbol,label]) => (
            <button key={label} type="button" onClick={() => unavailable(label)} style={actionStyle}>
              <span style={{ fontSize:17 }}>{symbol}</span><span>{label}</span>
            </button>
          ))}
        </div>

        {notice && <div role="status" style={{ marginTop:14, padding:"12px 14px", borderRadius:12, background:"#fff5e5", color:"#75531c", fontSize:12, lineHeight:1.5, display:"flex", justifyContent:"space-between", gap:10 }}>
          <span>{notice}</span><button type="button" onClick={() => setNotice("")} aria-label="Dismiss notice" style={{ border:0, background:"transparent", color:"inherit", fontSize:18, cursor:"pointer" }}>×</button>
        </div>}

        <div style={{ display:"flex", gap:8, marginTop:23, borderBottom:"1px solid #e9edf0" }}>
          <button type="button" onClick={() => setActiveTab("fiat")} style={{ flex:1, padding:"13px 8px", border:0, borderBottom:activeTab==="fiat" ? "3px solid #42aab6" : "3px solid transparent", background:"transparent", color:activeTab==="fiat" ? "#17233d" : "#8a94a2", fontWeight:800, cursor:"pointer" }}>Fiat currencies</button>
          <button type="button" onClick={() => setActiveTab("crypto")} style={{ flex:1, padding:"13px 8px", border:0, borderBottom:activeTab==="crypto" ? "3px solid #42aab6" : "3px solid transparent", background:"transparent", color:activeTab==="crypto" ? "#17233d" : "#8a94a2", fontWeight:800, cursor:"pointer" }}>Crypto assets</button>
        </div>

        {activeTab === "fiat" ? <div style={{ paddingTop:17 }}>
          <label htmlFor="wallet-currency" style={{ display:"block", fontWeight:800, fontSize:13, marginBottom:8 }}>Preferred display currency</label>
          <select id="wallet-currency" value={currency} onChange={event => updateCurrency(event.target.value)}
            style={{ width:"100%", padding:"13px 14px", border:"1px solid #e0e5e9", borderRadius:12, background:"#fff", color:"#17233d", fontSize:15 }}>
            {currencies.map(item => <option key={item.code} value={item.code}>{item.code} — {item.name}</option>)}
          </select>
          <p style={{ color:"#7c8795", fontSize:11, lineHeight:1.5, marginTop:8 }}>Display preference only. This does not convert funds or change a payment.</p>
          <div style={{ marginTop:17, display:"grid", gridTemplateColumns:"repeat(2,minmax(0,1fr))", gap:10 }}>
            {currencies.map(item => <div key={item.code} style={{ border:"1px solid #e9edf0", borderRadius:13, padding:13 }}>
              <div style={{ color:"#7c8795", fontSize:11 }}>{item.name}</div><b style={{ display:"block", marginTop:5, fontSize:15 }}>{item.code}</b><span style={{ color:"#9aa3ae", fontSize:10 }}>Display supported</span>
            </div>)}
          </div>
        </div> : <div style={{ paddingTop:16 }}>
          <div style={{ borderRadius:13, background:"#f1f7f7", padding:13, color:"#54717a", fontSize:12, lineHeight:1.5, marginBottom:12 }}>Crypto is kept separate from fiat balances. These are planned asset options only; no crypto wallet or blockchain connection is active.</div>
          <div style={{ border:"1px solid #e9edf0", borderRadius:14, overflow:"hidden" }}>
            {cryptoAssets.map((asset,index) => <div key={asset.code} style={{ display:"flex", alignItems:"center", gap:12, padding:"12px 13px", borderTop:index ? "1px solid #edf0f2" : 0 }}>
              <div aria-hidden="true" style={{ width:37, height:37, display:"grid", placeItems:"center", borderRadius:50, background:asset.color, color:"#fff", fontSize:17, fontWeight:800 }}>{asset.symbol}</div>
              <div style={{ flex:1, minWidth:0 }}><div style={{ fontWeight:800, fontSize:13 }}>{asset.name}</div><div style={{ color:"#8993a0", fontSize:11 }}>{asset.code}</div></div>
              <span style={{ color:"#8993a0", fontSize:11, fontWeight:700 }}>Not connected</span>
            </div>)}
          </div>
        </div>}

        <div style={{ marginTop:22, borderTop:"1px solid #e9edf0", paddingTop:18 }}>
          <div style={{ display:"flex", justifyContent:"space-between", alignItems:"center", gap:8 }}>
            <h3 style={{ fontSize:15, margin:0 }}>All payment methods</h3>
            <span style={{ fontSize:10, fontWeight:800, color:"#8b6a2d", background:"#fff4df", padding:"6px 9px", borderRadius:99 }}>Setup required</span>
          </div>
          <p style={{ margin:"8px 0 14px", color:"#7c8795", fontSize:12, lineHeight:1.55 }}>Choose a provider to view what BRASSAY needs before secure payments can be activated. Nothing is connected or charged from this screen.</p>
          <div style={{ display:"grid", gridTemplateColumns:"repeat(2,minmax(0,1fr))", gap:9 }}>
            {[
              { name:"Vult Web Wallet", group:"Wallet connection", detail:"Official Vult developer API access and supported wallet authorization flow." },
              { name:"NardoPay", group:"Local payment gateway", detail:"NardoPay merchant/API access, callback URL and server-side payment verification." },
              { name:"Mobile Money", group:"Mobile payments", detail:"A supported mobile-money provider, merchant approval and verified payment API." },
              { name:"Bank Transfer", group:"Bank payments", detail:"A supported bank or payment processor with transaction verification or reconciliation." },
              { name:"Bank Cards", group:"Card payments", detail:"A PCI-compliant card processor and its hosted checkout or tokenized payment flow." },
              { name:"Cryptocurrency", group:"Digital assets", detail:"A trusted wallet/payment provider, supported networks and verified transaction monitoring." }
            ].map(method => (
              <div key={method.name} style={{ minWidth:0, border:"1px solid #e5eaee", borderRadius:13, padding:12, background:"#fff" }}>
                <div style={{ fontSize:12, fontWeight:800, color:"#26364a" }}>{method.name}</div>
                <div style={{ marginTop:4, fontSize:10, color:"#8993a0" }}>{method.group}</div>
                <div style={{ display:"flex", alignItems:"center", justifyContent:"space-between", gap:7, marginTop:12 }}>
                  <span style={{ fontSize:10, color:"#8b6a2d", fontWeight:800 }}>Not connected</span>
                  <button type="button" onClick={() => setSetupMethod(method.name)} style={{ border:0, borderRadius:99, background:"#eaf3f4", color:"#176d7a", padding:"8px 10px", fontSize:10, fontWeight:800, cursor:"pointer" }}>View setup</button>
                </div>
              </div>
            ))}
          </div>
          {setupMethod && <div role="dialog" aria-modal="true" aria-label={setupMethod + " setup requirements"} style={{ position:"fixed", inset:0, zIndex:1100, background:"rgba(8,15,27,.62)", display:"grid", placeItems:"center", padding:18 }}>
            <div style={{ width:"min(100%,430px)", background:"#fff", color:"#17233d", borderRadius:18, padding:22, boxShadow:"0 20px 70px rgba(0,0,0,.25)" }}>
              <div style={{ fontSize:10, letterSpacing:1.5, fontWeight:800, color:"#748093" }}>BRASSAY PAYMENT SETUP</div>
              <h3 style={{ fontSize:21, margin:"8px 0 10px" }}>{setupMethod}</h3>
              <p style={{ fontSize:12, color:"#667386", lineHeight:1.65, margin:"0 0 13px" }}>
                {setupMethod === "Vult Web Wallet" ? <>Vult’s official developer page describes REST APIs for wallet creation and management, merchant checkout, transaction logs and webhooks. The developer portal is marked “launching soon,” so BRASSAY cannot activate a live wallet connection yet. <a href="https://vultme.io/developers-api-access/" target="_blank" rel="noopener noreferrer" style={{display:"inline-block",marginTop:10,color:"#176d7a",fontWeight:800}}>View Vult Developer API access ↗</a><br/><a href="mailto:developer@metrocable.io?subject=BRASSAY%20CONNECT%20wallet%20integration%20API%20access" style={{display:"inline-block",marginTop:8,color:"#176d7a",fontWeight:800}}>Request developer access by email ↗</a></> :
                 setupMethod === "NardoPay" ? "To activate NardoPay, BRASSAY needs merchant API access, server-side credentials and the provider's payment verification/callback instructions." :
                 setupMethod === "Mobile Money" ? "To activate mobile money, BRASSAY needs a supported provider's merchant account, API documentation and payment verification process." :
                 setupMethod === "Bank Transfer" ? "To activate bank transfers, BRASSAY needs a supported bank or licensed payment processor and a reliable way to verify incoming transfers." :
                 setupMethod === "Bank Cards" ? "To activate card payments, BRASSAY needs a supported PCI-compliant processor. Card details must be collected only by the processor's secure checkout." :
                 "To activate crypto payments, BRASSAY needs a reputable payment provider, supported blockchain networks and server-side transaction confirmation."}
              </p>
              <div style={{ padding:12, borderRadius:10, background:"#fff5e5", color:"#75531c", fontSize:11, lineHeight:1.55 }}>
                Status: Not connected. Do not enter passwords, PINs, private keys, recovery phrases or API secrets in this wallet screen.
              </div>
              <button type="button" onClick={() => setSetupMethod(null)} style={{ width:"100%", marginTop:15, minHeight:44, border:0, borderRadius:99, background:"#17233d", color:"#fff", fontSize:12, fontWeight:800, cursor:"pointer" }}>Close</button>
            </div>
          </div>}
        </div>

        <div style={{ marginTop:20, borderTop:"1px solid #e9edf0", paddingTop:18 }}>
          <h3 style={{ fontSize:15, margin:"0 0 10px" }}>Recent transactions</h3>
          <div style={{ padding:"18px 14px", textAlign:"center", borderRadius:13, background:"#f5f7f8", color:"#87919e", fontSize:12 }}>No transactions yet</div>
        </div>
        <div style={{ marginTop:18, border:"1px solid #e4eaee", borderRadius:15, padding:15 }}>
          <div style={{ fontSize:10, letterSpacing:1.4, fontWeight:800, color:"#748093" }}>BRASSAY TRUST &amp; SAFETY</div>
          <h3 style={{ fontSize:16, margin:"7px 0 5px" }}>Need help with a payment?</h3>
          <p style={{ margin:"0 0 12px", color:"#718091", fontSize:12, lineHeight:1.55 }}>Report a suspected scam, fake payment request or account concern. Keep your provider receipt and transaction reference. BRASSAY cannot reverse a payment made through another provider.</p>
          <Link href="/trust-safety" style={{ display:"flex", alignItems:"center", justifyContent:"center", minHeight:44, borderRadius:99, background:"#17233d", color:"#fff", textDecoration:"none", fontSize:12, fontWeight:800 }}>Report a problem securely ↗</Link>
        </div>

        <div style={{ marginTop:18, padding:13, borderRadius:12, background:"#fff5e5", color:"#75531c", fontSize:11, lineHeight:1.55 }}>
          Security: Vult, NardoPay, bank, card and crypto payments are not connected yet. Never share your card PIN, banking password, crypto private key or wallet recovery phrase. Deposits, withdrawals and transfers remain disabled until verified payment and custody services are connected.
        </div>
      </section>
    </div>
  );
}
