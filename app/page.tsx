"use client";

import { FormEvent, useEffect, useMemo, useState } from "react";
import type { User } from "@supabase/supabase-js";
import { getSupabase } from "@/lib/supabase";

type Listing = { id: string; name: string; category: string; city: string; country: string; description: string; listing_type: string };
export default function Home() {
  const [query, setQuery] = useState("");
  const [listings, setListings] = useState<Listing[]>([]);
  const [modal, setModal] = useState<"signin" | "signup" | "listing" | "delete" | null>(null);
  const [role, setRole] = useState("customer");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [fullName, setFullName] = useState("");
  const [message, setMessage] = useState("");
  const [busy, setBusy] = useState(false);
  const [user, setUser] = useState<User | null>(null);
  const [category, setCategory] = useState("All categories");
  const [deleteConfirmation, setDeleteConfirmation] = useState("");
  const supabase = getSupabase();

  useEffect(() => {
    if (!supabase) return;
    supabase.auth.getUser().then(({ data }) => setUser(data.user));
    const { data: listener } = supabase.auth.onAuthStateChange((_event, session) => setUser(session?.user ?? null));
    supabase.from("listings").select("id,name:title,category,city,country,description,listing_type").eq("status", "approved").order("created_at", { ascending: false }).limit(60)
      .then(({ data }) => { if (data?.length) setListings(data as Listing[]); });
    return () => listener.subscription.unsubscribe();
  }, []);

  const filtered = useMemo(() => listings.filter(item => {
    const text = [item.name, item.category, item.city, item.country, item.description].join(" ").toLowerCase();
    return text.includes(query.toLowerCase()) && (category === "All categories" || item.category === category);
  }), [listings, query, category]);
  const categories = ["All categories", ...Array.from(new Set(listings.map(item => item.category)))];

  async function handleAuth(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setBusy(true); setMessage("");
    if (!supabase) { setMessage("Authentication is not connected yet. Add your Supabase project URL and publishable/anon key in Vercel environment variables."); setBusy(false); return; }
    try {
      if (modal === "signup") {
        const { data, error } = await supabase.auth.signUp({ email, password, options: { data: { full_name: fullName, account_role: role }, emailRedirectTo: `${window.location.origin}/` } });
        if (error) throw error;
        if (data.session) { setUser(data.user); setMessage("Your account is ready. Welcome to BRASSAY CONNECT!"); }
        else setMessage("Account created. Check your email to confirm your address, then sign in.");
      } else {
        const { data, error } = await supabase.auth.signInWithPassword({ email, password });
        if (error) throw error;
        setUser(data.user); setMessage("You are signed in.");
      }
    } catch (error) { setMessage(error instanceof Error ? error.message : "Something went wrong. Please try again."); }
    finally { setBusy(false); }
  }

  async function handleGoogleSignIn() {
    if (!supabase) { setMessage("Authentication is not connected yet. Check the Supabase URL and publishable/anon key in Vercel."); return; }
    setBusy(true); setMessage("");
    try {
      const { error } = await supabase.auth.signInWithOAuth({
        provider: "google",
        options: {
          redirectTo: `${window.location.origin}/auth/callback`,
          queryParams: { access_type: "offline", prompt: "select_account" },
        },
      });
      if (error) throw error;
    } catch (error) {
      setMessage(error instanceof Error ? error.message : "Google sign-in could not start. Please try again.");
      setBusy(false);
    }
  }

  async function handleListing(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!supabase || !user) { setMessage("Please sign in with your account first."); return; }
    const form = new FormData(event.currentTarget);
    setBusy(true); setMessage("");
    const record = { owner_id: user.id, title: String(form.get("name")), category: String(form.get("category")), city: String(form.get("city")), country: String(form.get("country")), description: String(form.get("description")), listing_type: String(form.get("listing_type")), status: "pending" };
    const { error } = await supabase.from("listings").insert(record);
    setBusy(false);
    if (error) setMessage(error.message);
    else { setMessage("Your listing has been submitted for review."); setModal(null); }
  }


  async function signOut() { if (supabase) await supabase.auth.signOut(); setUser(null); }

  async function deleteAccount() {
    if (!supabase || !user) return;
    if (deleteConfirmation !== "DELETE") { setMessage("Type DELETE exactly to confirm."); return; }
    setBusy(true); setMessage("");
    try {
      const { data: { session } } = await supabase.auth.getSession();
      if (!session?.access_token) throw new Error("Your session has expired. Sign in again and retry.");
      const response = await fetch("/api/account/delete", {
        method: "POST",
        headers: { Authorization: "Bearer " + session.access_token },
      });
      const result = await response.json();
      if (!response.ok) throw new Error(result.error || "Account deletion failed.");
      await supabase.auth.signOut();
      setUser(null); setModal(null); setDeleteConfirmation("");
      window.alert("Your BRASSAY CONNECT account has been deleted.");
      window.location.reload();
    } catch (error) {
      setMessage(error instanceof Error ? error.message : "Account deletion failed. Please try again.");
    } finally { setBusy(false); }
  }


  return <main>
    <nav className="nav wrap">
      <a className="brand" href="#"><span className="brand-mark" aria-hidden="true"><svg viewBox="0 0 34 34" width="25" height="25" fill="none" xmlns="http://www.w3.org/2000/svg"><circle cx="17" cy="17" r="12" stroke="currentColor" strokeWidth="1.7"/><path d="M5.5 17h23M17 5c3.1 3.3 4.7 7.3 4.7 12S20.1 25.7 17 29M17 5c-3.1 3.3-4.7 7.3-4.7 12S13.9 25.7 17 29" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round"/><circle cx="17" cy="17" r="3" fill="#c7f36b"/><path d="M17 2.8v3.1M31.2 17h-3.1M17 31.2v-3.1M2.8 17h3.1" stroke="#c7f36b" strokeWidth="1.7" strokeLinecap="round"/></svg></span><span>BRASSAY <b>CONNECT</b></span></a>
      <div className="nav-actions">
        {user ? <><span className="user-email">{user.email}</span><button className="btn btn-quiet" onClick={() => setModal("listing")}>Add listing</button><button className="btn btn-outline" onClick={() => {setModal("delete");setDeleteConfirmation("");setMessage("");}}>Delete account</button><button className="btn btn-outline" onClick={signOut}>Sign out</button></> : <><button className="btn btn-quiet" onClick={() => {setModal("signin");setMessage("");}}>Sign in</button><button className="btn btn-dark" onClick={() => {setModal("signup");setMessage("");}}>Create account</button></>}
      </div>
    </nav>

    <section className="hero">
      <div className="hero-glow" />
      <div className="wrap hero-inner">
        <div className="eyebrow"><span className="live-dot" /> THE WORLD, CONNECTED</div>
        <h1>Local roots.<br/><em>Global reach.</em></h1>
        <p className="hero-copy">Find what you need. Anywhere. Discover trusted businesses, services and skilled professionals across countries and cities.</p>
        <div className="hero-actions"><a className="btn btn-lime" href="#explore">Explore the directory <span>↗</span></a><button className="btn btn-glass" onClick={() => {setModal("signup");setRole("business_owner");}}>List your business</button><a className="btn btn-glass" href="https://brassaystudios.nardopay.com/p/brassayconnectbusinesslisting" target="_blank" rel="noopener noreferrer">Pay for business listing <span>↗</span></a></div>
        <div className="hero-foot"><span>🌍 Worldwide directory</span><span>🏪 Business listings</span><span>🧰 Skilled services</span></div>
      </div>
      <div className="hero-orbit orbit-one" /><div className="hero-orbit orbit-two" />
    </section>

    <section className="wrap directory" id="explore">
      <div className="section-head"><div><div className="eyebrow dark-eyebrow">DISCOVER OPPORTUNITY</div><h2>Find your people.<br/><em>Find your place.</em></h2></div><p>One connected marketplace for local businesses, independent talent and everyday services — wherever you are.</p></div>
      <div className="search-panel">
        <div className="search-input"><span>⌕</span><input aria-label="Search directory" value={query} onChange={e => setQuery(e.target.value)} placeholder="Search business, service, category, city or country..." /></div>
        <select aria-label="Filter category" value={category} onChange={e => setCategory(e.target.value)}>{categories.map(item => <option key={item}>{item}</option>)}</select>
      </div>
      <div className="results-line"><span>{filtered.length} {filtered.length === 1 ? "result" : "results"}</span><span>Showing approved public listings</span></div>
      <div className="listing-grid">
        {filtered.map((item, index) => <article className="listing-card" key={item.id}><div className={`card-art art-${index % 3}`}><span>{item.listing_type === "business" ? "BUSINESS" : item.listing_type === "professional" ? "PROFESSIONAL" : "SERVICE"}</span><b>{item.name.slice(0,1).toUpperCase()}</b></div><div className="card-body"><div className="card-category">{item.category}</div><h3>{item.name}</h3><p>{item.description}</p><div className="card-location">⌖ {item.city}, {item.country}</div></div></article>)}
        {filtered.length === 0 && <div className="empty-state"><div>⌕</div><h3>No matches yet</h3><p>Try another search or category. New listings are being added around the world.</p></div>}
      </div>
    </section>

    <section className="join-section"><div className="wrap join-inner"><div><div className="eyebrow">YOUR NEXT CONNECTION STARTS HERE</div><h2>There’s a place<br/>for <em>everyone.</em></h2><p>Whether you’re looking for help, growing a business or sharing your skills, BRASSAY CONNECT brings people together.</p></div><div className="role-grid"><button onClick={() => {setRole("customer");setModal("signup");setMessage("");}}><span>01</span><b>I’m a customer</b><small>Discover and connect with services</small><i>↗</i></button><button onClick={() => {setRole("business_owner");setModal("signup");setMessage("");}}><span>02</span><b>I own a business</b><small>Put your business on the map</small><i>↗</i></button><button onClick={() => {setRole("independent_worker");setModal("signup");setMessage("");}}><span>03</span><b>I’m an independent worker</b><small>Showcase your skills worldwide</small><i>↗</i></button></div></div></section>

    <footer className="wrap footer"><a className="brand" href="#"><span className="brand-mark" aria-hidden="true"><svg viewBox="0 0 34 34" width="25" height="25" fill="none" xmlns="http://www.w3.org/2000/svg"><circle cx="17" cy="17" r="12" stroke="currentColor" strokeWidth="1.7"/><path d="M5.5 17h23M17 5c3.1 3.3 4.7 7.3 4.7 12S20.1 25.7 17 29M17 5c-3.1 3.3-4.7 7.3-4.7 12S13.9 25.7 17 29" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round"/><circle cx="17" cy="17" r="3" fill="#c7f36b"/><path d="M17 2.8v3.1M31.2 17h-3.1M17 31.2v-3.1M2.8 17h3.1" stroke="#c7f36b" strokeWidth="1.7" strokeLinecap="round"/></svg></span><span>BRASSAY <b>CONNECT</b></span></a><span>© {new Date().getFullYear()} BRASSAY STUDIOS. Built for a connected world.</span><span className="flex gap-4"><a href="/legal">Legal Center</a><a href="/legal#connect-privacy">Privacy</a></span><span>LOCAL ROOTS. GLOBAL REACH.</span></footer>

    {modal && <div className="modal-backdrop" onMouseDown={e => {if(e.target === e.currentTarget) setModal(null);}}><section className="modal" role="dialog" aria-modal="true" aria-labelledby="modal-title"><button className="modal-close" onClick={() => setModal(null)} aria-label="Close">×</button>
      {modal === "delete" ? <><div className="eyebrow dark-eyebrow">ACCOUNT SETTINGS</div><h2 id="modal-title">Delete your account?</h2><p className="modal-intro">This permanently removes your BRASSAY CONNECT login, profile and listings linked to your account. This cannot be undone.</p><form className="auth-form" onSubmit={e => { e.preventDefault(); void deleteAccount(); }}><label>Type DELETE to confirm<input value={deleteConfirmation} onChange={e => setDeleteConfirmation(e.target.value)} required autoComplete="off" placeholder="DELETE" /></label><button className="btn btn-dark submit-btn" disabled={busy || deleteConfirmation !== "DELETE"}>{busy ? "Deleting account..." : "Permanently delete account"}</button><button type="button" className="btn btn-quiet submit-btn" onClick={() => setModal(null)} disabled={busy}>Cancel</button></form></> : modal === "listing" ? <><div className="eyebrow dark-eyebrow">GROW YOUR REACH</div><h2 id="modal-title">Add a listing</h2><p className="modal-intro">Your listing will be reviewed before it appears publicly.</p><form onSubmit={handleListing} className="auth-form"><label>Listing name<input name="name" required placeholder="Your business or service name"/></label><label>Type<select name="listing_type"><option value="business">Business</option><option value="service">Service</option><option value="professional">Professional</option></select></label><label>Category<input name="category" required placeholder="e.g. Construction, Design, Catering"/></label><div className="form-row"><label>City<input name="city" required placeholder="City"/></label><label>Country<input name="country" required placeholder="Country"/></label></div><label>Description<textarea name="description" required rows={3} placeholder="Tell people what you offer"/></label><button className="btn btn-dark submit-btn" disabled={busy}>{busy ? "Submitting..." : "Submit for review"}</button></form></> :
      <><div className="eyebrow dark-eyebrow">{modal === "signup" ? "JOIN THE NETWORK" : "WELCOME BACK"}</div><h2 id="modal-title">{modal === "signup" ? "Create your account." : "Sign in to connect."}</h2><p className="modal-intro">{modal === "signup" ? "Choose how you want to use BRASSAY CONNECT." : "Continue to your BRASSAY CONNECT account."}</p><form onSubmit={handleAuth} className="auth-form">
        {modal === "signup" && <><label>Account type<select value={role} onChange={e => setRole(e.target.value)}><option value="customer">Customer</option><option value="business_owner">Business owner</option><option value="independent_worker">Independent worker</option></select></label><label>Full name<input value={fullName} onChange={e => setFullName(e.target.value)} required placeholder="Your full name"/></label></>}
        <label>Email address<input type="email" value={email} onChange={e => setEmail(e.target.value)} required placeholder="you@example.com"/></label><label>Password<input type="password" minLength={6} value={password} onChange={e => setPassword(e.target.value)} required placeholder="At least 6 characters"/></label>
        <button className="btn btn-dark submit-btn" disabled={busy}>{busy ? "Please wait..." : modal === "signup" ? "Create account" : "Sign in"}</button>
        <div className="oauth-divider"><span>OR CONTINUE WITH</span></div>
        <button type="button" className="google-btn" onClick={handleGoogleSignIn} disabled={busy}>
          <svg aria-hidden="true" viewBox="0 0 48 48" width="19" height="19"><path fill="#EA4335" d="M24 9.5c3.54 0 6.71 1.22 9.21 3.6l6.85-6.85C35.9 2.38 30.47 0 24 0 14.62 0 6.51 5.38 2.01 13.22l7.98 6.19C11.88 13.72 17.45 9.5 24 9.5Z"/><path fill="#4285F4" d="M46.98 24.55c0-1.57-.15-3.09-.38-4.55H24v9.02h12.94c-.58 2.96-2.25 5.48-4.73 7.18l7.64 5.93c4.46-4.13 7.13-10.21 7.13-17.58Z"/><path fill="#FBBC05" d="M9.99 28.59A14.4 14.4 0 0 1 9.2 24c0-1.59.27-3.13.76-4.59l-7.98-6.19A23.9 23.9 0 0 0 0 24c0 3.87.93 7.53 2.58 10.78l7.41-6.19Z"/><path fill="#34A853" d="M24 48c6.48 0 11.93-2.13 15.91-5.87l-7.64-5.93c-2.12 1.42-4.84 2.27-8.27 2.27-6.55 0-12.12-4.22-14.01-10.09l-7.98 6.19C6.51 42.62 14.62 48 24 48Z"/></svg>
          Continue with Google
        </button>
      </form><p className="switch-auth">{modal === "signup" ? "Already have an account?" : "New to BRASSAY CONNECT?"} <button onClick={() => {setModal(modal === "signup" ? "signin" : "signup");setMessage("");}}>{modal === "signup" ? "Sign in" : "Create account"}</button></p></>}
      {message && <div className="form-message" role="status">{message}</div>}
      {!supabase && <p className="setup-note">Setup needed: connect Supabase in the Vercel project settings to enable live accounts and listings.</p>}
    </section></div>}
  </main>;
}
