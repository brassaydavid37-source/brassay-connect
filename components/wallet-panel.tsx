"use client";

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
  { code: "BTC", name: "Bitcoin", symbol: "₿" },
  { code: "ETH", name: "Ethereum", symbol: "◆" },
  { code: "USDT", name: "Tether", symbol: "₮" },
  { code: "USDC", name: "USD Coin", symbol: "$" },
  { code: "SOL", name: "Solana", symbol: "◎" },
  { code: "BNB", name: "BNB", symbol: "◆" },
  { code: "XRP", name: "XRP", symbol: "✕" },
];

export default function WalletPanel({ onClose }: Props) {
  const [currency, setCurrency] = useState("SLE");
  useEffect(() => {
    try {
      const saved = localStorage.getItem("brassay_wallet_currency");
      if (saved && currencies.some(item => item.code === saved)) setCurrency(saved);
    } catch { /* Currency preference remains at its default if storage is unavailable. */ }
  }, []);
  function updateCurrency(value: string) {
    setCurrency(value);
    try { localStorage.setItem("brassay_wallet_currency", value); } catch { /* Keep the selection for this session. */ }
  }

  return (
    <div role="presentation" onMouseDown={event => { if (event.target === event.currentTarget) onClose(); }}
      style={{ position:"fixed", inset:0, zIndex:1000, background:"rgba(7,12,10,.72)", display:"grid", placeItems:"center", padding:16 }}>
      <section role="dialog" aria-modal="true" aria-labelledby="brassay-wallet-title"
        style={{ width:"min(100%,560px)", maxHeight:"90dvh", overflowY:"auto", background:"#fbfcf8", color:"#17221b", borderRadius:22, padding:"26px 22px", boxShadow:"0 24px 80px rgba(0,0,0,.28)" }}>
        <div style={{ display:"flex", justifyContent:"space-between", alignItems:"center", gap:12 }}>
          <div><div style={{ fontSize:11, letterSpacing:2, fontWeight:800, color:"#667363" }}>BRASSAY CONNECT</div>
            <h2 id="brassay-wallet-title" style={{ fontSize:30, margin:"7px 0 0", letterSpacing:-1 }}>My Wallet</h2></div>
          <button type="button" onClick={onClose} aria-label="Close wallet" style={{ border:0, borderRadius:99, width:40, height:40, fontSize:24, background:"#edf0e8", cursor:"pointer" }}>×</button>
        </div>

        <div style={{ marginTop:22, padding:20, borderRadius:18, background:"#17251d", color:"#fff" }}>
          <div style={{ fontSize:12, opacity:.72 }}>Wallet balance</div>
          <div style={{ fontSize:27, fontWeight:750, marginTop:8 }}>Not available yet</div>
          <div style={{ fontSize:13, opacity:.72, marginTop:8 }}>Your wallet is being prepared. No funds are held or processed here yet.</div>
          <div style={{ display:"flex", flexWrap:"wrap", gap:8, marginTop:16 }}>
            {["Add money","Withdraw","Send","Receive"].map(label => <span key={label} style={{ border:"1px solid rgba(255,255,255,.24)", borderRadius:99, padding:"7px 11px", fontSize:12, fontWeight:650, color:"#fff", opacity:.78 }}>{label} · Coming later</span>)}
          </div>
        </div>

        <div style={{ marginTop:22 }}>
          <label htmlFor="wallet-currency" style={{ display:"block", fontWeight:700, marginBottom:8 }}>Display currency</label>
          <select id="wallet-currency" value={currency} onChange={event => updateCurrency(event.target.value)}
            style={{ width:"100%", padding:"13px 14px", border:"1px solid #d9dfd4", borderRadius:12, background:"#fff", color:"#17221b", fontSize:16 }}>
            {currencies.map(item => <option key={item.code} value={item.code}>{item.code} — {item.name}</option>)}
          </select>
          <p style={{ color:"#69756b", fontSize:12, lineHeight:1.5, marginTop:8 }}>This changes how future wallet amounts are displayed. It does not convert money or change any payment.</p>
        </div>

        <div style={{ marginTop:22, borderTop:"1px solid #e3e8df", paddingTop:18 }}>
          <div style={{ display:"flex", justifyContent:"space-between", alignItems:"center", gap:8 }}>
            <h3 style={{ fontSize:17, margin:0 }}>Cryptocurrency</h3>
            <span style={{ fontSize:11, fontWeight:700, color:"#72551e", background:"#fff4df", padding:"6px 9px", borderRadius:99 }}>Not connected</span>
          </div>
          <p style={{ margin:"8px 0 12px", color:"#69756b", fontSize:13, lineHeight:1.55 }}>Crypto assets are listed for planned support. No crypto is stored, priced live, bought, sold or transferred in this app yet.</p>
          <div style={{ border:"1px solid #e3e8df", borderRadius:14, overflow:"hidden" }}>
            {cryptoAssets.map((asset, index) => (
              <div key={asset.code} style={{ display:"flex", alignItems:"center", gap:12, padding:"12px 13px", borderTop:index ? "1px solid #edf0e9" : 0 }}>
                <div aria-hidden="true" style={{ width:36, height:36, display:"grid", placeItems:"center", borderRadius:12, background:"#eef2e9", color:"#344b37", fontSize:18, fontWeight:800 }}>{asset.symbol}</div>
                <div style={{ flex:1, minWidth:0 }}>
                  <div style={{ fontWeight:750, fontSize:14 }}>{asset.name}</div>
                  <div style={{ color:"#778176", fontSize:12 }}>{asset.code}</div>
                </div>
                <span style={{ color:"#778176", fontSize:12, fontWeight:650 }}>Coming later</span>
              </div>
            ))}
          </div>
          <p style={{ color:"#778176", fontSize:11, lineHeight:1.5, margin:"9px 0 0" }}>Supported assets and networks will be confirmed before any crypto deposit or withdrawal feature is enabled.</p>
        </div>

        <div style={{ marginTop:22, borderTop:"1px solid #e3e8df", paddingTop:18 }}>
          <h3 style={{ fontSize:17, margin:"0 0 8px" }}>Payment methods</h3>
          <p style={{ margin:0, color:"#69756b", fontSize:14, lineHeight:1.55 }}>No payment provider is connected yet. Bank, mobile-money and card payments will appear here after a provider is securely integrated.</p>
          <div style={{ display:"flex", flexWrap:"wrap", gap:8, marginTop:14 }}>
            {["Bank transfer","Mobile money","Cards","NardoPay"].map(label => <span key={label} style={{ border:"1px solid #dfe5da", background:"#f3f6ef", borderRadius:99, padding:"7px 11px", fontSize:12, fontWeight:650 }}>{label} · Coming later</span>)}
          </div>
        </div>

        <div style={{ marginTop:22, borderTop:"1px solid #e3e8df", paddingTop:18 }}>
          <h3 style={{ fontSize:17, margin:"0 0 8px" }}>Recent transactions</h3>
          <div style={{ padding:"17px 14px", textAlign:"center", borderRadius:13, background:"#f1f4ed", color:"#69756b", fontSize:14 }}>No transactions yet</div>
        </div>
        <div style={{ marginTop:18, padding:13, borderRadius:12, background:"#fff4df", color:"#72551e", fontSize:12, lineHeight:1.5 }}>
          Security notice: BRASSAY CONNECT will never ask you to share your card PIN, banking password, private key or wallet recovery phrase in this app.
        </div>
      </section>
    </div>
  );
}
