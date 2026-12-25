"use client";

import { useEffect, useState } from "react";
import { getSupabase } from "@/lib/supabase";

export default function AuthCallback() {
  const [message, setMessage] = useState("Completing Google sign-in…");

  useEffect(() => {
    let active = true;

    async function completeSignIn() {
      const params = new URLSearchParams(window.location.search);
      const code = params.get("code");
      const authError = params.get("error_description") || params.get("error");

      if (authError) {
        if (active) setMessage(authError);
        return;
      }

      const supabase = getSupabase();
      if (!supabase) {
        if (active) setMessage("Authentication is not configured. Please return and try again.");
        return;
      }

      // A previously completed OAuth callback may be revisited without a code.
      if (!code) {
        const { data, error } = await supabase.auth.getSession();
        if (!error && data.session) {
          window.location.replace("https://brassay-connect-worldwide-brassay.vercel.app/");
          return;
        }
        if (active) setMessage("No active sign-in code was found. Please start Google sign-in again from the BRASSAY CONNECT home page.");
        return;
      }

      const { error } = await supabase.auth.exchangeCodeForSession(code);
      if (error) {
        if (active) setMessage(error.message);
        return;
      }

      window.location.replace("https://brassay-connect-worldwide-brassay.vercel.app/");
    }

    void completeSignIn();
    return () => { active = false; };
  }, []);

  return <main style={{minHeight:"100vh",display:"grid",placeItems:"center",padding:24,background:"#f5f6f1",color:"#17221d",fontFamily:"Arial,sans-serif"}}>
    <section style={{maxWidth:420,width:"100%",padding:32,borderRadius:16,background:"#fff",textAlign:"center",boxShadow:"0 12px 40px #17231d12"}}>
      <h1 style={{fontSize:24,margin:"0 0 12px"}}>BRASSAY CONNECT</h1>
      <p role="status" style={{fontSize:14,lineHeight:1.6,color:"#68736d"}}>{message}</p>
      {message !== "Completing Google sign-in…" && <a href="/" style={{display:"inline-block",marginTop:12,color:"#40532c",fontWeight:700}}>Return to BRASSAY CONNECT</a>}
    </section>
  </main>;
}
