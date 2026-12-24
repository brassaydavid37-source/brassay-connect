"use client";

import Link from "next/link";
import { useCallback, useEffect, useMemo, useState } from "react";
import { getSupabase } from "@/lib/supabase";

type Report = {
  id: string;
  reporter_id: string | null;
  category: string;
  subject: string;
  details: string;
  listing_url: string | null;
  transaction_reference: string | null;
  contact_email: string | null;
  status: "new" | "reviewing" | "resolved" | "closed";
  created_at: string;
};

const categoryNames: Record<string, string> = {
  scam_fraud: "Scam / fraudulent business",
  fake_listing: "Fake listing / impersonation",
  payment_fraud: "Payment fraud",
  harassment: "Harassment / suspicious messages",
  account_security: "Account security",
  other: "Other",
};

const statusNames: Record<string, string> = {
  new: "New",
  reviewing: "Reviewing",
  resolved: "Resolved",
  closed: "Closed",
};

export default function AdminSafetyPage() {
  const [reports, setReports] = useState<Report[]>([]);
  const [loading, setLoading] = useState(true);
  const [busyId, setBusyId] = useState<string | null>(null);
  const [access, setAccess] = useState<"checking" | "allowed" | "denied" | "signed-out" | "error">("checking");
  const [message, setMessage] = useState("");
  const [filter, setFilter] = useState("all");
  const [search, setSearch] = useState("");

  const loadReports = useCallback(async () => {
    const supabase = getSupabase();
    if (!supabase) {
      setAccess("error");
      setMessage("Supabase is not configured in this deployment.");
      setLoading(false);
      return;
    }
    setLoading(true);
    try {
      const { data: currentSession, error: sessionError } = await supabase.auth.getSession();
      if (sessionError) throw sessionError;
      if (!currentSession.session) {
        setAccess("signed-out");
        return;
      }
      // Refresh so newly assigned app_metadata permissions reach the access token.
      const { data: refreshed, error: refreshError } = await supabase.auth.refreshSession();
      if (refreshError) throw refreshError;
      let user = refreshed.user;
      if (!user) {
        const { data, error } = await supabase.auth.getUser();
        if (error) throw error;
        user = data.user;
      }
      if (!user) {
        setAccess("signed-out");
        return;
      }
      if (user.app_metadata?.role !== "admin") {
        setAccess("denied");
        return;
      }
      setAccess("allowed");
      const { data, error } = await supabase
        .from("safety_reports")
        .select("id, reporter_id, category, subject, details, listing_url, transaction_reference, contact_email, status, created_at")
        .order("created_at", { ascending: false })
        .limit(250);
      if (error) throw error;
      setReports((data ?? []) as Report[]);
      setMessage("");
    } catch (error) {
      setAccess("error");
      setMessage(error instanceof Error ? error.message : "Unable to load reports.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { void loadReports(); }, [loadReports]);

  async function updateStatus(id: string, status: Report["status"]) {
    const supabase = getSupabase();
    if (!supabase) return;
    setBusyId(id);
    setMessage("");
    try {
      const { error } = await supabase.from("safety_reports").update({ status }).eq("id", id);
      if (error) throw error;
      setReports(current => current.map(report => report.id === id ? { ...report, status } : report));
      setMessage("Report status updated.");
    } catch (error) {
      setMessage(error instanceof Error ? error.message : "Could not update report status.");
    } finally {
      setBusyId(null);
    }
  }

  const visibleReports = useMemo(() => reports.filter(report => {
    const matchesStatus = filter === "all" || report.status === filter;
    const needle = search.trim().toLowerCase();
    const matchesSearch = !needle || [report.subject, report.details, report.contact_email ?? "", report.transaction_reference ?? "", categoryNames[report.category] ?? report.category].some(value => value.toLowerCase().includes(needle));
    return matchesStatus && matchesSearch;
  }), [reports, filter, search]);

  const counts = useMemo(() => ({
    all: reports.length,
    new: reports.filter(r => r.status === "new").length,
    reviewing: reports.filter(r => r.status === "reviewing").length,
    resolved: reports.filter(r => r.status === "resolved").length,
    closed: reports.filter(r => r.status === "closed").length,
  }), [reports]);

  return <main className="safety-admin">
    <header className="safety-admin-top">
      <Link href="/" className="trust-brand">BRASSAY <b>CONNECT</b></Link>
      <nav><Link href="/trust-safety">Trust &amp; Safety</Link><Link href="/">Directory</Link></nav>
    </header>
    <section className="safety-admin-wrap">
      <div className="safety-admin-heading">
        <div><div className="trust-eyebrow dark">PRIVATE ADMINISTRATION</div><h1>Safety reports</h1><p>Review customer reports and track each case through to resolution.</p></div>
        {access === "allowed" && <button type="button" onClick={() => void loadReports()} disabled={loading}>↻ Refresh</button>}
      </div>

      {access === "checking" && <div className="safety-admin-state">Checking administrator access…</div>}
      {access === "signed-out" && <div className="safety-admin-state"><h2>Sign in required</h2><p>Sign in with your BRASSAY administrator account, then return to this page.</p><Link href="/">Go to sign in ↗</Link></div>}
      {access === "denied" && <div className="safety-admin-state"><h2>Access restricted</h2><p>This account is not authorized to view customer safety reports.</p><Link href="/">Return to BRASSAY CONNECT</Link></div>}
      {access === "error" && <div className="safety-admin-state"><h2>Dashboard unavailable</h2><p>{message}</p><button type="button" onClick={() => void loadReports()}>Try again</button></div>}

      {access === "allowed" && <>
        <div className="safety-admin-stats">
          {(["all", "new", "reviewing", "resolved", "closed"] as const).map(key => <button type="button" className={filter === key ? "active" : ""} onClick={() => setFilter(key)} key={key}><span>{key === "all" ? "All reports" : statusNames[key]}</span><b>{counts[key]}</b></button>)}
        </div>
        <div className="safety-admin-tools"><input value={search} onChange={e => setSearch(e.target.value)} placeholder="Search title, details, email or reference…" aria-label="Search reports"/><span>{visibleReports.length} shown · newest first</span></div>
        {message && <p className="safety-admin-message" role="status">{message}</p>}
        {loading ? <div className="safety-admin-state">Loading reports…</div> : visibleReports.length === 0 ? <div className="safety-admin-state"><h2>No reports found</h2><p>New customer reports will appear here.</p></div> :
          <div className="safety-report-list">{visibleReports.map(report => <article className="safety-report-card" key={report.id}>
            <div className="safety-report-card-head"><span className="safety-report-category">{categoryNames[report.category] ?? report.category}</span><time>{new Date(report.created_at).toLocaleString()}</time></div>
            <h2>{report.subject}</h2>
            <p className="safety-report-details">{report.details}</p>
            <div className="safety-report-meta">
              {report.contact_email && <div><b>Contact</b><span>{report.contact_email}</span></div>}
              {report.listing_url && <div><b>Listing / profile</b><a href={report.listing_url} target="_blank" rel="noreferrer">{report.listing_url}</a></div>}
              {report.transaction_reference && <div><b>Payment reference</b><span>{report.transaction_reference}</span></div>}
              {report.reporter_id && <div><b>Reporter ID</b><span>{report.reporter_id}</span></div>}
            </div>
            <div className="safety-report-actions"><label>Status <select value={report.status} disabled={busyId === report.id} onChange={e => void updateStatus(report.id, e.target.value as Report["status"])}>{Object.entries(statusNames).map(([value, label]) => <option key={value} value={value}>{label}</option>)}</select></label>{busyId === report.id && <span>Saving…</span>}</div>
          </article>)}</div>
        }
      </>}
    </section>
  </main>;
}
