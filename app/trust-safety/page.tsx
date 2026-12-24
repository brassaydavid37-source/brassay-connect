"use client";

import Link from "next/link";
import { FormEvent, useState } from "react";
import { getSupabase } from "@/lib/supabase";

const areas = [
  { icon: "⚑", title: "Report a scam", text: "Report suspicious listings, impersonation, payment requests or unsafe behaviour. Include relevant details so the team can review them." },
  { icon: "✓", title: "Business verification", text: "Understand whether a listing is verified, pending review or not verified. A verification label is not a guarantee of honesty or service quality." },
  { icon: "⇄", title: "Payment disputes", text: "Keep your receipt and provider transaction ID. Contact the payment provider promptly to ask about investigation, cancellation or a possible reversal." },
  { icon: "◎", title: "Account safety", text: "Never share passwords, one-time codes, passkeys or wallet recovery phrases. Do not pay outside a provider's official checkout when a protected checkout is offered." },
];

const categories = [
  ["scam_fraud", "Scam or fraudulent business"],
  ["fake_listing", "Fake listing or impersonation"],
  ["payment_fraud", "Payment fraud or suspicious payment request"],
  ["harassment", "Harassment or suspicious messages"],
  ["account_security", "Account security concern"],
  ["other", "Something else"],
];

export default function TrustSafetyPage() {
  const [category, setCategory] = useState("scam_fraud");
  const [subject, setSubject] = useState("");
  const [details, setDetails] = useState("");
  const [listingUrl, setListingUrl] = useState("");
  const [transactionReference, setTransactionReference] = useState("");
  const [contactEmail, setContactEmail] = useState("");
  const [busy, setBusy] = useState(false);
  const [feedback, setFeedback] = useState("");

  async function submitReport(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const supabase = getSupabase();
    if (!supabase) {
      setFeedback("Reporting is temporarily unavailable. Please try again later.");
      return;
    }
    setBusy(true);
    setFeedback("");
    try {
      const { data: { user }, error: userError } = await supabase.auth.getUser();
      if (userError) throw userError;
      if (!user) {
        setFeedback("Please sign in to BRASSAY CONNECT before submitting a safety report.");
        return;
      }
      const { error } = await supabase.from("safety_reports").insert({
        reporter_id: user.id,
        category,
        subject: subject.trim(),
        details: details.trim(),
        listing_url: listingUrl.trim() || null,
        transaction_reference: transactionReference.trim() || null,
        contact_email: contactEmail.trim() || user.email || null,
      });
      if (error) throw error;
      setFeedback("Your report has been submitted securely. The BRASSAY CONNECT team can review it.");
      setCategory("scam_fraud");
      setSubject("");
      setDetails("");
      setListingUrl("");
      setTransactionReference("");
      setContactEmail("");
    } catch (error) {
      setFeedback(error instanceof Error ? error.message : "Your report could not be submitted. Please try again.");
    } finally {
      setBusy(false);
    }
  }

  return <main className="trust-page">
    <header className="trust-top"><Link href="/" className="trust-brand">BRASSAY <b>CONNECT</b></Link><Link href="/" className="trust-back">← Back to directory</Link></header>
    <section className="trust-hero">
      <div className="trust-eyebrow">BRASSAY CONNECT · COMMUNITY PROTECTION</div>
      <div className="trust-shield">◇</div>
      <h1>Trust starts<br/><em>with safety.</em></h1>
      <p>Guidance for safer connections between customers, businesses and independent professionals around the world.</p>
      <div className="trust-status">Safety resources and secure report submission</div>
    </section>
    <section className="trust-content">
      <div className="trust-intro"><div className="trust-eyebrow dark">STAY INFORMED. STAY PROTECTED.</div><h2>Help is part of<br/>the connection.</h2><p>Use these safety resources before sharing personal information or making a payment.</p></div>
      <div className="trust-grid">{areas.map(item => <article className="trust-card" key={item.title}><span>{item.icon}</span><h3>{item.title}</h3><p>{item.text}</p></article>)}</div>

      <section className="trust-report" aria-labelledby="trust-report-title">
        <div className="trust-eyebrow dark">CONTACT THE SAFETY TEAM</div>
        <h2 id="trust-report-title">Report a problem</h2>
        <p>Send a report about a listing, business, payment request, message or account concern. Please do not include passwords, one-time codes, passkeys or wallet recovery phrases.</p>
        <form onSubmit={submitReport} className="trust-report-form">
          <label>What are you reporting?
            <select value={category} onChange={event => setCategory(event.target.value)} required>
              {categories.map(([value, label]) => <option value={value} key={value}>{label}</option>)}
            </select>
          </label>
          <label>Short title
            <input value={subject} onChange={event => setSubject(event.target.value)} minLength={5} maxLength={140} required placeholder="Example: Suspicious payment request" />
          </label>
          <label>What happened?
            <textarea value={details} onChange={event => setDetails(event.target.value)} minLength={20} maxLength={5000} required rows={6} placeholder="Describe what happened, when it happened, and any steps you have already taken." />
          </label>
          <label>Listing or profile link (optional)
            <input type="url" value={listingUrl} onChange={event => setListingUrl(event.target.value)} placeholder="https://..." />
          </label>
          <label>Payment transaction reference (optional)
            <input value={transactionReference} onChange={event => setTransactionReference(event.target.value)} maxLength={160} placeholder="Provider transaction ID — never enter card or wallet secrets" />
          </label>
          <label>Contact email (optional)
            <input type="email" value={contactEmail} onChange={event => setContactEmail(event.target.value)} maxLength={254} placeholder="Where the team can reach you" />
          </label>
          <button type="submit" disabled={busy}>{busy ? "Submitting report…" : "Submit safety report"}</button>
          {feedback && <p className="trust-report-feedback" role="status">{feedback}</p>}
          <small>Reports are private. You must be signed in to submit one. Your report is stored for BRASSAY team review; do not use this form for emergencies or urgent payment disputes.</small>
        </form>
      </section>

      <section className="trust-warning"><b>Think you've been scammed?</b><p>Stop sending money or information. Save screenshots, messages, listing details and payment references. Contact your bank or payment provider immediately using its official app or website and ask about securing your account and disputing the transaction.</p><p>If you are in immediate danger, contact local emergency services.</p></section>
      <section className="trust-disclaimer"><h3>Important payment information</h3><p>BRASSAY CONNECT is a directory and marketplace. A listing or profile does not mean BRASSAY holds, insures or guarantees a user's money. Refunds, reversals and chargebacks depend on the payment provider, transaction type and applicable law. Do not treat a BRASSAY listing badge as a payment guarantee.</p></section>
      <div className="trust-footer"><Link href="/">Return to BRASSAY CONNECT ↗</Link><span>© {new Date().getFullYear()} BRASSAY STUDIOS</span></div>
    </section>
  </main>;
}
