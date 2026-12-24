"use client";

import Link from "next/link";

const areas = [
  { icon: "⚑", title: "Report a scam", text: "Learn how to report suspicious listings, impersonation, payment requests or unsafe behaviour. Preserve messages and transaction references." },
  { icon: "✓", title: "Business verification", text: "Understand whether a listing is verified, pending review or not verified. A verification label is not a guarantee of honesty or service quality." },
  { icon: "⇄", title: "Payment disputes", text: "Keep your receipt and provider transaction ID. Contact the payment provider promptly to ask about investigation, cancellation or a possible reversal." },
  { icon: "◎", title: "Account safety", text: "Never share passwords, one-time codes, passkeys or wallet recovery phrases. Do not pay outside a provider's official checkout when a protected checkout is offered." },
];

export default function TrustSafetyPage() {
  return <main className="trust-page">
    <header className="trust-top"><Link href="/" className="trust-brand">BRASSAY <b>CONNECT</b></Link><Link href="/" className="trust-back">← Back to directory</Link></header>
    <section className="trust-hero">
      <div className="trust-eyebrow">BRASSAY CONNECT · COMMUNITY PROTECTION</div>
      <div className="trust-shield">◇</div>
      <h1>Trust starts<br/><em>with safety.</em></h1>
      <p>Guidance for safer connections between customers, businesses and independent professionals around the world.</p>
      <div className="trust-status">Safety information and reporting guidance</div>
    </section>
    <section className="trust-content">
      <div className="trust-intro"><div className="trust-eyebrow dark">STAY INFORMED. STAY PROTECTED.</div><h2>Help is part of<br/>the connection.</h2><p>Use these safety resources before sharing personal information or making a payment.</p></div>
      <div className="trust-grid">{areas.map(item => <article className="trust-card" key={item.title}><span>{item.icon}</span><h3>{item.title}</h3><p>{item.text}</p></article>)}</div>
      <section className="trust-warning"><b>Think you've been scammed?</b><p>Stop sending money or information. Save screenshots, messages, listing details and payment references. Contact your bank or payment provider immediately using its official app or website and ask about securing your account and disputing the transaction.</p><p>If you are in immediate danger, contact local emergency services.</p></section>
      <section className="trust-disclaimer"><h3>Important payment information</h3><p>BRASSAY CONNECT is a directory and marketplace. A listing or profile does not mean BRASSAY holds, insures or guarantees a user's money. Refunds, reversals and chargebacks depend on the payment provider, transaction type and applicable law. Do not treat a BRASSAY listing badge as a payment guarantee.</p></section>
      <div className="trust-footer"><Link href="/">Return to BRASSAY CONNECT ↗</Link><span>© {new Date().getFullYear()} BRASSAY STUDIOS</span></div>
    </section>
  </main>;
}
