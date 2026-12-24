"use client";

import Link from "next/link";
import { ChangeEvent, useEffect, useState } from "react";
import { getSupabase } from "@/lib/supabase";

const STORAGE_KEY = "brassay_flot_test_qr_v1";
const MAX_IMAGE_BYTES = 3 * 1024 * 1024;

export default function AdminPaymentsPage() {
  const [access, setAccess] = useState<"checking" | "allowed" | "denied" | "signed-out" | "error">("checking");
  const [qrImage, setQrImage] = useState("");
  const [fileName, setFileName] = useState("");
  const [transactionRef, setTransactionRef] = useState("");
  const [testResult, setTestResult] = useState<"not-tested" | "received" | "not-received">("not-tested");
  const [message, setMessage] = useState("");

  useEffect(() => {
    let active = true;
    async function checkAdmin() {
      const supabase = getSupabase();
      if (!supabase) {
        if (active) setAccess("error");
        return;
      }
      try {
        const { data: sessionData, error: sessionError } = await supabase.auth.getSession();
        if (sessionError) throw sessionError;
        if (!sessionData.session) {
          if (active) setAccess("signed-out");
          return;
        }
        const { data, error } = await supabase.auth.refreshSession();
        if (error) throw error;
        const user = data.user ?? (await supabase.auth.getUser()).data.user;
        if (!active) return;
        if (!user) setAccess("signed-out");
        else if (user.app_metadata?.role !== "admin") setAccess("denied");
        else {
          setAccess("allowed");
          try {
            const saved = localStorage.getItem(STORAGE_KEY);
            if (saved) {
              const parsed = JSON.parse(saved) as { image?: string; name?: string; result?: "not-tested" | "received" | "not-received"; reference?: string };
              if (parsed.image) setQrImage(parsed.image);
              if (parsed.name) setFileName(parsed.name);
              if (parsed.result) setTestResult(parsed.result);
              if (parsed.reference) setTransactionRef(parsed.reference);
            }
          } catch {
            localStorage.removeItem(STORAGE_KEY);
          }
        }
      } catch (error) {
        if (active) {
          setAccess("error");
          setMessage(error instanceof Error ? error.message : "Could not verify administrator access.");
        }
      }
    }
    void checkAdmin();
    return () => { active = false; };
  }, []);

  function saveLocal(image: string, name: string, result = testResult, reference = transactionRef) {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify({ image, name, result, reference }));
      setMessage("Saved on this device only. No payment was verified by BRASSAY CONNECT.");
    } catch {
      setMessage("This image could not be saved on this device. Try a smaller QR image.");
    }
  }

  function handleUpload(event: ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];
    if (!file) return;
    if (!["image/png", "image/jpeg", "image/webp"].includes(file.type)) {
      setMessage("Choose a PNG, JPG or WebP image.");
      event.target.value = "";
      return;
    }
    if (file.size > MAX_IMAGE_BYTES) {
      setMessage("The QR image must be 3 MB or smaller.");
      event.target.value = "";
      return;
    }
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result !== "string") {
        setMessage("Could not read that image. Please try again.");
        return;
      }
      setQrImage(reader.result);
      setFileName(file.name);
      setTestResult("not-tested");
      setTransactionRef("");
      saveLocal(reader.result, file.name, "not-tested", "");
    };
    reader.onerror = () => setMessage("Could not read that image. Please try again.");
    reader.readAsDataURL(file);
  }

  function recordResult(result: "received" | "not-received") {
    setTestResult(result);
    saveLocal(qrImage, fileName, result, transactionRef);
    setMessage(result === "received"
      ? "Test marked as received on this device. Confirm the matching transaction directly in Flot; this does not activate any BRASSAY purchase."
      : "Test marked as not received on this device. Do not activate any BRASSAY purchase.");
  }

  function clearTest() {
    localStorage.removeItem(STORAGE_KEY);
    setQrImage("");
    setFileName("");
    setTransactionRef("");
    setTestResult("not-tested");
    setMessage("Local test image and result cleared from this device.");
  }

  return <main style={{ minHeight: "100vh", background: "#f5f6f2", color: "#172018", padding: "28px 16px 56px", fontFamily: "Arial, sans-serif" }}>
    <div style={{ maxWidth: 760, margin: "0 auto" }}>
      <header style={{ display: "flex", justifyContent: "space-between", gap: 16, alignItems: "center", marginBottom: 28 }}>
        <Link href="/" style={{ color: "#172018", fontWeight: 800, textDecoration: "none", letterSpacing: ".04em" }}>BRASSAY CONNECT</Link>
        <Link href="/admin/safety" style={{ color: "#465348", fontSize: 14 }}>Safety admin ↗</Link>
      </header>

      {access === "checking" && <p>Checking administrator access…</p>}
      {access === "signed-out" && <section style={panel}><h1>Sign in required</h1><p>Sign in with your BRASSAY administrator account, then return here.</p><Link href="/">Go to BRASSAY CONNECT sign in ↗</Link></section>}
      {access === "denied" && <section style={panel}><h1>Access restricted</h1><p>This page is only available to accounts with the administrator role.</p><Link href="/">Return to BRASSAY CONNECT</Link></section>}
      {access === "error" && <section style={panel}><h1>Payment test unavailable</h1><p>{message || "Supabase is not configured in this deployment."}</p></section>}

      {access === "allowed" && <>
        <div style={{ marginBottom: 20 }}>
          <div style={{ fontSize: 11, letterSpacing: ".16em", fontWeight: 700, color: "#647164" }}>PRIVATE ADMINISTRATION · PAYMENT TESTING</div>
          <h1 style={{ fontSize: "clamp(30px, 6vw, 44px)", letterSpacing: "-.04em", margin: "10px 0" }}>Flot QR test.</h1>
          <p style={{ color: "#59665b", lineHeight: 1.6, margin: 0 }}>A private workspace for checking your fixed-amount Flot QR before any payment method is offered to customers.</p>
        </div>

        <div style={{ ...panel, border: "1px solid #e6c978", background: "#fffaf0", marginBottom: 18 }}>
          <div style={{ fontWeight: 800, color: "#8a5a00", fontSize: 12, letterSpacing: ".08em" }}>TEST ONLY · NOT CUSTOMER CHECKOUT</div>
          <div style={{ fontSize: 34, fontWeight: 800, margin: "12px 0 2px" }}>100.00 SLE</div>
          <div style={{ color: "#665d4b", fontSize: 14 }}>Fixed amount shown on the uploaded Flot payment request.</div>
          <p style={{ color: "#665d4b", lineHeight: 1.55, fontSize: 13, marginBottom: 0 }}>Do not use this QR for variable-price orders. BRASSAY CONNECT does not receive a live Flot payment confirmation from this test page.</p>
        </div>

        <section style={panel}>
          <h2 style={{ marginTop: 0 }}>1. Load the Flot QR</h2>
          <p style={{ color: "#5d685f", lineHeight: 1.55 }}>Choose the QR image from your phone. It is stored only in this browser on this device and is not uploaded to BRASSAY servers.</p>
          <label style={{ display: "inline-block", background: "#172018", color: "white", padding: "13px 17px", borderRadius: 10, fontWeight: 700, cursor: "pointer" }}>
            Choose QR image
            <input type="file" accept="image/png,image/jpeg,image/webp" onChange={handleUpload} style={{ display: "none" }} />
          </label>
          {fileName && <p style={{ fontSize: 12, color: "#667267" }}>Selected: {fileName}</p>}
          {qrImage && <div style={{ marginTop: 18, padding: 14, background: "#f8f9f6", borderRadius: 12, textAlign: "center" }}>
            <img src={qrImage} alt="Private Flot test QR code" style={{ display: "block", width: "min(100%, 340px)", maxHeight: 380, objectFit: "contain", margin: "0 auto", background: "white" }} />
            <div style={{ marginTop: 8, fontSize: 12, color: "#687369" }}>Private test image · 100.00 SLE</div>
          </div>}
        </section>

        <section style={{ ...panel, marginTop: 18 }}>
          <h2 style={{ marginTop: 0 }}>2. Make a small test payment</h2>
          <ol style={{ color: "#4f5b51", lineHeight: 1.8, paddingLeft: 22 }}>
            <li>Open the QR with another device or show it to the person making the test payment.</li>
            <li>Check that Flot shows the intended recipient and exactly 100.00 SLE before paying.</li>
            <li>After payment, open the Flot app/account and confirm the incoming transaction yourself.</li>
            <li>Do not treat a screenshot or payer's claim as proof that money arrived.</li>
          </ol>
          <label style={{ display: "block", fontWeight: 700, fontSize: 13, marginBottom: 7 }}>Flot transaction reference (optional)</label>
          <input value={transactionRef} onChange={e => setTransactionRef(e.target.value)} onBlur={() => qrImage && saveLocal(qrImage, fileName, testResult, transactionRef)} placeholder="Enter the reference shown in Flot" style={field} />
          <div style={{ marginTop: 16, borderRadius: 10, padding: 13, background: "#f1f4ef" }}>
            <b>Local test record:</b> {testResult === "not-tested" ? "Not tested yet" : testResult === "received" ? "Marked received — verify directly in Flot" : "Marked not received"}
          </div>
          <div style={{ display: "flex", flexWrap: "wrap", gap: 10, marginTop: 14 }}>
            <button type="button" disabled={!qrImage} onClick={() => recordResult("received")} style={buttonStyle}>I verified funds arrived in Flot</button>
            <button type="button" disabled={!qrImage} onClick={() => recordResult("not-received")} style={secondaryButton}>Payment not received</button>
          </div>
        </section>

        <section style={{ ...panel, marginTop: 18, background: "#f0f3ee" }}>
          <h2 style={{ marginTop: 0, fontSize: 18 }}>Before customer launch</h2>
          <p style={{ color: "#4f5b51", lineHeight: 1.6, marginBottom: 0 }}>This is a manual test record only. Customer checkout must remain disabled until Flot provides a supported payment verification method (such as a signed webhook or verifiable transaction-status API) and BRASSAY validates the amount, recipient, currency and transaction reference on the server.</p>
        </section>
        <div style={{ display: "flex", justifyContent: "space-between", gap: 12, alignItems: "center", marginTop: 18 }}>
          {message && <p role="status" style={{ fontSize: 12, color: "#59665b", lineHeight: 1.5, flex: 1 }}>{message}</p>}
          <button type="button" onClick={clearTest} disabled={!qrImage} style={{ ...secondaryButton, whiteSpace: "nowrap" }}>Clear this device</button>
        </div>
      </>}
    </div>
  </main>;
}

const panel = { background: "#ffffff", borderRadius: 16, padding: 20, boxShadow: "0 8px 30px rgba(20,35,22,.05)" } as const;
const field = { width: "100%", boxSizing: "border-box" as const, padding: 13, border: "1px solid #d8dfd7", borderRadius: 9, fontSize: 15, background: "white", color: "#172018" };
const buttonStyle = { background: "#172018", color: "white", border: 0, borderRadius: 9, padding: "12px 15px", fontWeight: 700, cursor: "pointer" } as const;
const secondaryButton = { background: "white", color: "#344235", border: "1px solid #cbd4c9", borderRadius: 9, padding: "12px 15px", fontWeight: 700, cursor: "pointer" } as const;
