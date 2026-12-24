"use client";

import { FormEvent, useEffect, useMemo, useState } from "react";
import type { User } from "@supabase/supabase-js";
import { getSupabase } from "@/lib/supabase";
import WalletPanel from "@/components/wallet-panel";

type Listing = { id: string; name: string; category: string; city: string; country: string; description: string; listing_type: string };
export default function Home() {
  const [query, setQuery] = useState("");
  const [listings, setListings] = useState<Listing[]>([]);
  const [modal, setModal] = useState<"signin" | "listing" | "delete" | "profile" | "settings" | null>(null);
  const [role, setRole] = useState("customer");
  const [message, setMessage] = useState("");
  const [busy, setBusy] = useState(false);
  const [user, setUser] = useState<User | null>(null);
  const [category, setCategory] = useState("All categories");
  const [deleteConfirmation, setDeleteConfirmation] = useState("");
  const [profileNameInput, setProfileNameInput] = useState("");
  const [profileBioInput, setProfileBioInput] = useState("");
  const [settingsPrefs, setSettingsPrefs] = useState({ emailUpdates: false, productNews: false, profileDiscoverable: true, showEmailPublicly: false });
  const [settingsBusy, setSettingsBusy] = useState(false);
  const [exportBusy, setExportBusy] = useState(false);
  const [appLockReady, setAppLockReady] = useState(false);
  const [appLockEnabled, setAppLockEnabled] = useState(false);
  const [appLocked, setAppLocked] = useState(false);
  const [appPinInput, setAppPinInput] = useState("");
  const [appPinVisible, setAppPinVisible] = useState(false);
  const [unlockPin, setUnlockPin] = useState("");
  const [lockBusy, setLockBusy] = useState(false);
  const [passkeys, setPasskeys] = useState<Array<{id:string; friendly_name?:string; created_at?:string; last_used_at?:string}>>([]);
  const [passkeyBusy, setPasskeyBusy] = useState(false);
  const [walletOpen, setWalletOpen] = useState(false);

  const supabase = getSupabase();

  useEffect(() => {
    if (!supabase) return;
    supabase.auth.getUser().then(({ data }) => {
      setUser(data.user);
      const prefs = data.user?.user_metadata?.brassay_preferences || {};
      setSettingsPrefs({ emailUpdates: prefs.emailUpdates ?? false, productNews: prefs.productNews ?? false, profileDiscoverable: prefs.profileDiscoverable ?? true, showEmailPublicly: false });
    });
    const { data: listener } = supabase.auth.onAuthStateChange((_event, session) => {
      const nextUser = session?.user ?? null;
      setUser(nextUser);
      const prefs = nextUser?.user_metadata?.brassay_preferences || {};
      setSettingsPrefs({ emailUpdates: prefs.emailUpdates ?? false, productNews: prefs.productNews ?? false, profileDiscoverable: prefs.profileDiscoverable ?? true, showEmailPublicly: false });
    });
    supabase.from("listings").select("id,name:title,category,city,country,description,listing_type").eq("status", "approved").order("created_at", { ascending: false }).limit(60)
      .then(({ data }) => { if (data?.length) setListings(data as Listing[]); });
    return () => listener.subscription.unsubscribe();
  }, []);

  useEffect(() => {
    try {
      const enabled = localStorage.getItem("brassay_app_lock_enabled") === "true";
      setAppLockEnabled(enabled);
      setAppLocked(enabled);
    } catch { /* Storage may be unavailable in private browsing. */ }
    setAppLockReady(true);
  }, []);

  useEffect(() => {
    if (!appLockReady || !appLockEnabled) return;
    const onVisibility = () => {
      if (document.visibilityState === "hidden") setAppLocked(true);
    };
    document.addEventListener("visibilitychange", onVisibility);
    return () => document.removeEventListener("visibilitychange", onVisibility);
  }, [appLockReady, appLockEnabled]);

  async function hashAppPin(pin: string, saltHex: string) {
    const salt = new Uint8Array(saltHex.match(/.{2}/g)!.map(part => parseInt(part, 16)));
    const key = await crypto.subtle.importKey("raw", new TextEncoder().encode(pin), "PBKDF2", false, ["deriveBits"]);
    const bits = await crypto.subtle.deriveBits({ name: "PBKDF2", salt, iterations: 210000, hash: "SHA-256" }, key, 256);
    return Array.from(new Uint8Array(bits), byte => byte.toString(16).padStart(2, "0")).join("");
  }

  async function saveAppPin() {
    if (!/^\d{6}$/.test(appPinInput)) { setMessage("Choose a six-digit app PIN."); return; }
    setLockBusy(true); setMessage("");
    try {
      const salt = crypto.getRandomValues(new Uint8Array(16));
      const saltHex = Array.from(salt, byte => byte.toString(16).padStart(2, "0")).join("");
      const hash = await hashAppPin(appPinInput, saltHex);
      localStorage.setItem("brassay_app_lock_salt", saltHex);
      localStorage.setItem("brassay_app_lock_hash", hash);
      localStorage.setItem("brassay_app_lock_enabled", "true");
      setAppLockEnabled(true); setAppLocked(false); setAppPinInput("");
      setMessage("App PIN lock is now enabled on this browser and device.");
    } catch {
      setMessage("Your device could not save the app lock. Check browser storage and try again.");
    } finally { setLockBusy(false); }
  }

  async function unlockApp() {
    if (!/^\d{6}$/.test(unlockPin)) { setMessage("Enter your six-digit PIN."); return; }
    setLockBusy(true); setMessage("");
    try {
      const salt = localStorage.getItem("brassay_app_lock_salt");
      const expected = localStorage.getItem("brassay_app_lock_hash");
      if (!salt || !expected || await hashAppPin(unlockPin, salt) !== expected) {
        setMessage("That PIN is incorrect. Try again.");
        setUnlockPin("");
        return;
      }
      setAppLocked(false); setUnlockPin("");
    } catch { setMessage("The app could not verify your PIN. Please try again."); }
    finally { setLockBusy(false); }
  }

  function disableAppLock() {
    localStorage.removeItem("brassay_app_lock_enabled");
    localStorage.removeItem("brassay_app_lock_salt");
    localStorage.removeItem("brassay_app_lock_hash");
    setAppLockEnabled(false); setAppLocked(false); setAppPinInput(""); setUnlockPin("");
    setMessage("App PIN lock has been turned off on this device.");
  }

  const filtered = useMemo(() => listings.filter(item => {
    const text = [item.name, item.category, item.city, item.country, item.description].join(" ").toLowerCase();
    return text.includes(query.toLowerCase()) && (category === "All categories" || item.category === category);
  }), [listings, query, category]);
  const categories = ["All categories", ...Array.from(new Set(listings.map(item => item.category)))];
  const profileName = String(user?.user_metadata?.full_name || user?.user_metadata?.name || user?.user_metadata?.user_name || user?.email?.split("@")[0] || "Member");
  const profileAvatar = String(user?.user_metadata?.avatar_url || user?.user_metadata?.picture || "");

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


  async function loadPasskeys() {
    if (!supabase || !user) return;
    setPasskeyBusy(true);
    try {
      const { data, error } = await supabase.auth.passkey.list();
      if (error) throw error;
      setPasskeys((data || []) as Array<{id:string; friendly_name?:string; created_at?:string; last_used_at?:string}>);
    } catch (error) {
      setMessage(error instanceof Error ? error.message : "Your passkeys could not be loaded.");
    } finally { setPasskeyBusy(false); }
  }

  async function registerPasskey() {
    if (!supabase || !user) return;
    if (!window.isSecureContext || !("PublicKeyCredential" in window)) {
      setMessage("Passkeys need a supported browser and a secure HTTPS connection on this device.");
      return;
    }
    setPasskeyBusy(true); setMessage("");
    try {
      const { data, error } = await supabase.auth.registerPasskey();
      if (error) throw error;
      setMessage("Passkey added to your BRASSAY CONNECT account.");
      await loadPasskeys();
    } catch (error) {
      setMessage(error instanceof Error ? error.message : "Passkey setup was cancelled or could not be completed.");
    } finally { setPasskeyBusy(false); }
  }

  async function removePasskey(passkeyId: string) {
    if (!supabase) return;
    if (!window.confirm("Remove this passkey from your BRASSAY CONNECT account?")) return;
    setPasskeyBusy(true); setMessage("");
    try {
      const { error } = await supabase.auth.passkey.delete({ passkeyId });
      if (error) throw error;
      setPasskeys(items => items.filter(item => item.id !== passkeyId));
      setMessage("Passkey removed.");
    } catch (error) {
      setMessage(error instanceof Error ? error.message : "The passkey could not be removed.");
    } finally { setPasskeyBusy(false); }
  }

  async function signInWithPasskey() {
    if (!supabase) return;
    if (!window.isSecureContext || !("PublicKeyCredential" in window)) {
      setMessage("Passkey sign-in needs a supported browser and a secure HTTPS connection.");
      return;
    }
    setBusy(true); setMessage("");
    try {
      const { error } = await supabase.auth.signInWithPasskey();
      if (error) throw error;
      setModal(null);
    } catch (error) {
      setMessage(error instanceof Error ? error.message : "Passkey sign-in was cancelled or failed.");
    } finally { setBusy(false); }
  }

  async function signOut() {
    if (supabase) {
      const { error } = await supabase.auth.signOut({ scope: "local" });
      if (error) { setMessage(error.message); return; }
    }
    setUser(null);
  }

  async function signOutOtherDevices() {
    if (!supabase || !user) return;
    const confirmed = window.confirm("Sign out BRASSAY CONNECT on all your other devices and browsers? This phone will stay signed in.");
    if (!confirmed) return;
    setSettingsBusy(true); setMessage("");
    try {
      const { error } = await supabase.auth.signOut({ scope: "others" });
      if (error) throw error;
      setMessage("Other active sessions have been signed out. This device remains connected.");
    } catch (error) {
      setMessage(error instanceof Error ? error.message : "Other sessions could not be signed out.");
    } finally { setSettingsBusy(false); }
  }

  function openProfile() {
    setProfileNameInput(profileName);
    setProfileBioInput(String(user?.user_metadata?.bio || ""));
    setMessage("");
    setModal("profile");
  }

  async function saveSettings() {
    if (!supabase || !user) return;
    setSettingsBusy(true); setMessage("");
    try {
      const { data, error } = await supabase.auth.updateUser({ data: { ...user.user_metadata, brassay_preferences: { emailUpdates: settingsPrefs.emailUpdates, productNews: settingsPrefs.productNews, profileDiscoverable: settingsPrefs.profileDiscoverable } } });
      if (error) throw error;
      setUser(data.user);
      setMessage("Your settings have been saved.");
    } catch (error) {
      setMessage(error instanceof Error ? error.message : "Settings could not be saved. Please try again.");
    } finally { setSettingsBusy(false); }
  }

  async function exportAccountData() {
    if (!supabase || !user) return;
    setExportBusy(true); setMessage("");
    try {
      const { data: listingsData, error } = await supabase
        .from("listings")
        .select("id,title,category,city,country,description,listing_type,status,created_at")
        .eq("owner_id", user.id);
      if (error) throw error;
      const exportData = {
        exportedAt: new Date().toISOString(),
        account: {
          id: user.id,
          email: user.email,
          displayName: profileName,
          bio: user.user_metadata?.bio || "",
          createdAt: user.created_at,
          signInProvider: user.app_metadata?.provider || "google",
        },
        preferences: user.user_metadata?.brassay_preferences || {},
        listings: listingsData || [],
      };
      const blob = new Blob([JSON.stringify(exportData, null, 2)], { type: "application/json" });
      const url = URL.createObjectURL(blob);
      const link = document.createElement("a");
      link.href = url;
      link.download = "brassay-connect-account-data.json";
      document.body.appendChild(link);
      link.click();
      link.remove();
      URL.revokeObjectURL(url);
      setMessage("Your account data export has been prepared.");
    } catch (error) {
      setMessage(error instanceof Error ? error.message : "Your account data could not be exported.");
    } finally { setExportBusy(false); }
  }

  async function saveProfile(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!supabase || !user) return;
    const cleanName = profileNameInput.trim();
    if (cleanName.length < 2 || cleanName.length > 60) { setMessage("Your display name must be between 2 and 60 characters."); return; }
    if (profileBioInput.length > 160) { setMessage("Your bio must be 160 characters or fewer."); return; }
    setBusy(true); setMessage("");
    try {
      const { data, error } = await supabase.auth.updateUser({ data: { ...user.user_metadata, full_name: cleanName, bio: profileBioInput.trim() } });
      if (error) throw error;
      setUser(data.user);
      setMessage("Your profile has been updated successfully.");
    } catch (error) {
      setMessage(error instanceof Error ? error.message : "Your profile could not be saved. Please try again.");
    } finally { setBusy(false); }
  }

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


  return <main className={!appLockReady || appLocked ? "app-locked" : ""}>
    {appLockReady && appLocked && <div className="app-lock-screen">
      <section className="app-lock-card" role="dialog" aria-modal="true" aria-labelledby="app-lock-title">
        <div className="eyebrow dark-eyebrow">BRASSAY CONNECT SECURITY</div>
        <h2 id="app-lock-title">App locked.</h2>
        <p>Enter your six-digit device PIN to continue.</p>
        <form className="auth-form" onSubmit={event => { event.preventDefault(); void unlockApp(); }}>
          <label htmlFor="app-unlock-pin">Six-digit PIN</label>
          <input id="app-unlock-pin" value={unlockPin} onChange={event => setUnlockPin(event.target.value.replace(/\\D/g, "").slice(0, 6))} inputMode="numeric" autoComplete="current-password" type="password" maxLength={6} placeholder="••••••" />
          <button className="btn btn-dark submit-btn" type="submit" disabled={lockBusy || unlockPin.length !== 6}>{lockBusy ? "Unlocking..." : "Unlock BRASSAY CONNECT"}</button>
        </form>
        {message && <div className="form-message" role="status">{message}</div>}
        <button type="button" className="btn btn-quiet submit-btn" onClick={disableAppLock}>Reset device app lock</button>
        <p className="settings-note">Resetting this on-device lock does not delete your BRASSAY CONNECT account or sign you in.</p>
      </section>
    </div>}
    <nav className="nav wrap">
      <a className="brand" href="#"><span className="brand-mark" aria-hidden="true"><svg viewBox="0 0 34 34" width="25" height="25" fill="none" xmlns="http://www.w3.org/2000/svg"><circle cx="17" cy="17" r="12" stroke="currentColor" strokeWidth="1.7"/><path d="M5.5 17h23M17 5c3.1 3.3 4.7 7.3 4.7 12S20.1 25.7 17 29M17 5c-3.1 3.3-4.7 7.3-4.7 12S13.9 25.7 17 29" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round"/><circle cx="17" cy="17" r="3" fill="#c7f36b"/><path d="M17 2.8v3.1M31.2 17h-3.1M17 31.2v-3.1M2.8 17h3.1" stroke="#c7f36b" strokeWidth="1.7" strokeLinecap="round"/></svg></span><span>BRASSAY <b>CONNECT</b></span></a>
      <div className="nav-actions">
        <a className="btn btn-quiet" href="/trust-safety">Trust &amp; Safety</a>
        {user ? <><div className="account-chip" title={profileName}>{profileAvatar ? <img src={profileAvatar} alt="" referrerPolicy="no-referrer" /> : <span className="account-initial">{profileName.slice(0,1).toUpperCase()}</span>}<span className="account-details"><b>{profileName}</b></span></div><button className="btn btn-quiet" onClick={() => setWalletOpen(true)}>Wallet</button><button className="btn btn-quiet" onClick={() => setModal("settings")}>Settings</button><button className="btn btn-quiet" onClick={openProfile}>Edit profile</button><button className="btn btn-quiet" onClick={() => setModal("listing")}>Add listing</button><button className="btn btn-outline" onClick={() => {setModal("delete");setDeleteConfirmation("");setMessage("");}}>Delete account</button><button className="btn btn-outline" onClick={signOut}>Sign out</button></> : <><button className="btn btn-dark" onClick={() => {setModal("signin");setMessage("");}}>Continue with Google</button></>}
      </div>
    </nav>

    <section className="hero">
      <div className="hero-glow" />
      <div className="wrap hero-inner">
        <div className="eyebrow"><span className="live-dot" /> THE WORLD, CONNECTED</div>
        <h1>Local roots.<br/><em>Global reach.</em></h1>
        <p className="hero-copy">Find what you need. Anywhere. Discover trusted businesses, services and skilled professionals across countries and cities.</p>
        <div className="hero-actions"><a className="btn btn-lime" href="#explore">Explore the directory <span>↗</span></a><button className="btn btn-glass" onClick={() => {setModal("signin");setRole("business_owner");setMessage("");}}>List your business</button><a className="btn btn-glass" href="https://brassaystudios.nardopay.com/p/brassayconnectbusinesslisting" target="_blank" rel="noopener noreferrer">Pay for business listing <span>↗</span></a></div>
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

    <section className="join-section"><div className="wrap join-inner"><div><div className="eyebrow">YOUR NEXT CONNECTION STARTS HERE</div><h2>There’s a place<br/>for <em>everyone.</em></h2><p>Whether you’re looking for help, growing a business or sharing your skills, BRASSAY CONNECT brings people together.</p></div><div className="role-grid"><button onClick={() => {setRole("customer");setModal("signin");setMessage("");}}><span>01</span><b>I’m a customer</b><small>Discover and connect with services</small><i>↗</i></button><button onClick={() => {setRole("business_owner");setModal("signin");setMessage("");}}><span>02</span><b>I own a business</b><small>Put your business on the map</small><i>↗</i></button><button onClick={() => {setRole("independent_worker");setModal("signin");setMessage("");}}><span>03</span><b>I’m an independent worker</b><small>Showcase your skills worldwide</small><i>↗</i></button></div></div></section>

    <footer className="wrap footer"><a className="brand" href="#"><span className="brand-mark" aria-hidden="true"><svg viewBox="0 0 34 34" width="25" height="25" fill="none" xmlns="http://www.w3.org/2000/svg"><circle cx="17" cy="17" r="12" stroke="currentColor" strokeWidth="1.7"/><path d="M5.5 17h23M17 5c3.1 3.3 4.7 7.3 4.7 12S20.1 25.7 17 29M17 5c-3.1 3.3-4.7 7.3-4.7 12S13.9 25.7 17 29" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round"/><circle cx="17" cy="17" r="3" fill="#c7f36b"/><path d="M17 2.8v3.1M31.2 17h-3.1M17 31.2v-3.1M2.8 17h3.1" stroke="#c7f36b" strokeWidth="1.7" strokeLinecap="round"/></svg></span><span>BRASSAY <b>CONNECT</b></span></a><span>© {new Date().getFullYear()} BRASSAY STUDIOS. Built for a connected world.</span><span className="flex gap-4"><a href="/legal">Legal Center</a><a href="/legal#connect-privacy">Privacy</a><a href="/trust-safety">Trust &amp; Safety</a></span><span>LOCAL ROOTS. GLOBAL REACH.</span></footer>

    {walletOpen && <WalletPanel onClose={() => setWalletOpen(false)} />}
    {modal && <div className="modal-backdrop" onMouseDown={e => {if(e.target === e.currentTarget) setModal(null);}}><section className="modal" role="dialog" aria-modal="true" aria-labelledby="modal-title"><button className="modal-close" onClick={() => setModal(null)} aria-label="Close">×</button>
      {modal === "settings" ? <><div className="eyebrow dark-eyebrow">BRASSAY CONNECT</div><h2 id="modal-title">Settings.</h2><p className="modal-intro">Control your notification preferences and profile privacy.</p><div className="auth-form"><button type="button" className="btn btn-quiet submit-btn" onClick={openProfile}>Edit profile <span>↗</span></button><div className="settings-group"><h3>Notifications</h3><label className="settings-toggle"><span><b>Email updates</b><small>Preference for account and activity emails.</small></span><input type="checkbox" checked={settingsPrefs.emailUpdates} onChange={e => setSettingsPrefs(p => ({...p,emailUpdates:e.target.checked}))}/></label><label className="settings-toggle"><span><b>Product news</b><small>Preference for BRASSAY CONNECT announcements.</small></span><input type="checkbox" checked={settingsPrefs.productNews} onChange={e => setSettingsPrefs(p => ({...p,productNews:e.target.checked}))}/></label></div><div className="settings-group"><h3>App lock</h3><div className="settings-item"><b>Six-digit PIN lock</b><p>Protects this app on this browser. It locks whenever you leave the app or switch to another app. Your PIN is stored as a salted hash on this device.</p></div>{appLockEnabled ? <><p className="settings-note">PIN lock is enabled on this device.</p><button type="button" className="btn btn-outline submit-btn" onClick={disableAppLock}>Turn off app lock</button></> : <><label className="settings-item">Create a six-digit PIN<div style={{display:"flex",gap:8,alignItems:"center"}}><input style={{flex:1,minWidth:0}} inputMode="numeric" autoComplete="new-password" type={appPinVisible ? "text" : "password"} maxLength={6} value={appPinInput} onChange={e => setAppPinInput(e.target.value.replace(/\D/g, "").slice(0,6))} placeholder="6 digits" /><button type="button" className="btn btn-quiet" onClick={() => setAppPinVisible(v => !v)} aria-label={appPinVisible ? "Hide PIN" : "Show PIN"}>{appPinVisible ? "Hide" : "Show"}</button></div></label><button type="button" className="btn btn-dark submit-btn" onClick={saveAppPin} disabled={lockBusy}>{lockBusy ? "Enabling lock..." : "Enable PIN lock"}</button></>}<p className="settings-note">Fingerprint and face unlock need verified passkey support on the BRASSAY server. They are not being simulated as a secure lock here; I’ll add them as a separate verified device-authentication option.</p></div><div className="settings-group"><h3>Passkeys & device authentication</h3><p className="settings-note">A passkey lets this device or password manager verify you using its available screen lock, fingerprint or face recognition. Availability depends on your device and browser.</p><button type="button" className="btn btn-dark submit-btn" onClick={registerPasskey} disabled={passkeyBusy}>{passkeyBusy ? "Working..." : "Add a passkey to this device"}</button><button type="button" className="btn btn-quiet submit-btn" onClick={loadPasskeys} disabled={passkeyBusy}>Refresh passkeys</button>{passkeys.length ? passkeys.map(item => <div className="settings-item" key={item.id}><b>{item.friendly_name || "Saved passkey"}</b><p>Added {item.created_at ? new Date(item.created_at).toLocaleDateString() : "date unavailable"}{item.last_used_at ? " · Last used " + new Date(item.last_used_at).toLocaleDateString() : ""}</p><button type="button" className="btn btn-outline" onClick={() => removePasskey(item.id)} disabled={passkeyBusy}>Remove passkey</button></div>) : <p className="settings-note">No passkeys are listed yet. Add one after passkey authentication is enabled in the Supabase dashboard.</p>}</div><div className="settings-group"><h3>Account data</h3><div className="settings-item"><b>Download your information</b><p>Export your account details, saved preferences and your BRASSAY listings to a JSON file.</p></div><button type="button" className="btn btn-quiet submit-btn" onClick={exportAccountData} disabled={exportBusy}>{exportBusy ? "Preparing your export..." : "Download my account data"}</button></div><div className="settings-group"><h3>Privacy</h3><label className="settings-toggle"><span><b>Discoverable profile</b><small>Save your preference for future public profile discovery.</small></span><input type="checkbox" checked={settingsPrefs.profileDiscoverable} onChange={e => setSettingsPrefs(p => ({...p,profileDiscoverable:e.target.checked}))}/></label><div className="settings-item"><b>Email visibility</b><p>Your sign-in email stays hidden from your public dashboard and profile.</p></div><div className="settings-item"><b>Sign-in & security</b><p>Your account uses Google sign-in and Supabase authentication.</p></div><div className="settings-item"><b>Signed-in account</b><p>{user?.email || "Google account"} · {String(user?.app_metadata?.provider || "Google").replace(/^./, value => value.toUpperCase())}</p><p>Account created {user?.created_at ? new Date(user.created_at).toLocaleDateString() : "date unavailable"}.</p></div><a className="settings-link" href="https://myaccount.google.com/security" target="_blank" rel="noopener noreferrer">Review Google account security ↗</a><button type="button" className="btn btn-outline submit-btn" onClick={signOutOtherDevices} disabled={settingsBusy}>{settingsBusy ? "Updating sessions..." : "Sign out other devices"}</button></div><button type="button" className="btn btn-dark submit-btn" onClick={saveSettings} disabled={settingsBusy}>{settingsBusy ? "Saving settings..." : "Save settings"}</button><button type="button" className="btn btn-quiet submit-btn" onClick={signOut}>Sign out</button><button type="button" className="btn btn-outline submit-btn" onClick={() => {setModal("delete");setDeleteConfirmation("");setMessage("");}}>Delete account</button><p className="settings-note">These are saved account preferences. Email delivery and public profile discovery need their corresponding BRASSAY features to be enabled before they take effect.</p></div></> : modal === "profile" ? <><div className="eyebrow dark-eyebrow">YOUR ACCOUNT</div><h2 id="modal-title">Edit your profile.</h2><p className="modal-intro">Choose the name people see on BRASSAY CONNECT and add a short introduction. Your sign-in email stays private.</p><div className="profile-preview">{profileAvatar ? <img src={profileAvatar} alt="Your Google profile" referrerPolicy="no-referrer" /> : <span>{profileName.slice(0,1).toUpperCase()}</span>}<div><b>{profileName}</b><small>Profile photo managed by your Google account</small></div></div><form className="auth-form" onSubmit={saveProfile}><label>Display name<input value={profileNameInput} onChange={e => setProfileNameInput(e.target.value)} required minLength={2} maxLength={60} placeholder="Your name" /></label><label>About you <span className="field-hint">Optional · 160 characters maximum</span><textarea value={profileBioInput} onChange={e => setProfileBioInput(e.target.value)} maxLength={160} rows={4} placeholder="Tell the community a little about yourself" /></label><span className="character-count">{profileBioInput.length}/160 characters</span><button className="btn btn-dark submit-btn" disabled={busy}>{busy ? "Saving profile..." : "Save profile"}</button><button type="button" className="btn btn-quiet submit-btn" onClick={() => setModal(null)} disabled={busy}>Cancel</button></form></> : modal === "delete" ? <><div className="eyebrow dark-eyebrow">ACCOUNT SETTINGS</div><h2 id="modal-title">Delete your account?</h2><p className="modal-intro">This permanently removes your BRASSAY CONNECT login, profile and listings linked to your account. This cannot be undone.</p><form className="auth-form" onSubmit={e => { e.preventDefault(); void deleteAccount(); }}><label>Type DELETE to confirm<input value={deleteConfirmation} onChange={e => setDeleteConfirmation(e.target.value)} required autoComplete="off" placeholder="DELETE" /></label><button className="btn btn-dark submit-btn" disabled={busy || deleteConfirmation !== "DELETE"}>{busy ? "Deleting account..." : "Permanently delete account"}</button><button type="button" className="btn btn-quiet submit-btn" onClick={() => setModal(null)} disabled={busy}>Cancel</button></form></> : modal === "listing" ? <><div className="eyebrow dark-eyebrow">GROW YOUR REACH</div><h2 id="modal-title">Add a listing</h2><p className="modal-intro">Your listing will be reviewed before it appears publicly.</p><form onSubmit={handleListing} className="auth-form"><label>Listing name<input name="name" required placeholder="Your business or service name"/></label><label>Type<select name="listing_type"><option value="business">Business</option><option value="service">Service</option><option value="professional">Professional</option></select></label><label>Category<input name="category" required placeholder="e.g. Construction, Design, Catering"/></label><div className="form-row"><label>City<input name="city" required placeholder="City"/></label><label>Country<input name="country" required placeholder="Country"/></label></div><label>Description<textarea name="description" required rows={3} placeholder="Tell people what you offer"/></label><button className="btn btn-dark submit-btn" disabled={busy}>{busy ? "Submitting..." : "Submit for review"}</button></form></> :
      <><div className="eyebrow dark-eyebrow">SECURE SIGN IN</div><h2 id="modal-title">Connect with Google.</h2><p className="modal-intro">Use your Google account to securely join BRASSAY CONNECT. Your account is created automatically the first time you continue.</p><div className="auth-form"><button type="button" className="btn btn-outline submit-btn" onClick={signInWithPasskey} disabled={busy}>{busy ? "Checking passkey..." : "Sign in with a passkey"}</button><button type="button" className="google-btn" onClick={handleGoogleSignIn} disabled={busy}>
          <svg aria-hidden="true" viewBox="0 0 48 48" width="19" height="19"><path fill="#EA4335" d="M24 9.5c3.54 0 6.71 1.22 9.21 3.6l6.85-6.85C35.9 2.38 30.47 0 24 0 14.62 0 6.51 5.38 2.01 13.22l7.98 6.19C11.88 13.72 17.45 9.5 24 9.5Z"/><path fill="#4285F4" d="M46.98 24.55c0-1.57-.15-3.09-.38-4.55H24v9.02h12.94c-.58 2.96-2.25 5.48-4.73 7.18l7.64 5.93c4.46-4.13 7.13-10.21 7.13-17.58Z"/><path fill="#FBBC05" d="M9.99 28.59A14.4 14.4 0 0 1 9.2 24c0-1.59.27-3.13.76-4.59l-7.98-6.19A23.9 23.9 0 0 0 0 24c0 3.87.93 7.53 2.58 10.78l7.41-6.19Z"/><path fill="#34A853" d="M24 48c6.48 0 11.93-2.13 15.91-5.87l-7.64-5.93c-2.12 1.42-4.84 2.27-8.27 2.27-6.55 0-12.12-4.22-14.01-10.09l-7.98 6.19C6.51 42.62 14.62 48 24 48Z"/></svg>
          {busy ? "Connecting..." : "Continue with Google"}
        </button></div></>}
      {message && <div className="form-message" role="status">{message}</div>}
      {!supabase && <p className="setup-note">Setup needed: connect Supabase in the Vercel project settings to enable live accounts and listings.</p>}
    </section></div>}
  </main>;
}
