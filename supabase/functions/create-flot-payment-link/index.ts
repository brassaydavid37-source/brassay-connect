import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

const cors = {
  "Access-Control-Allow-Origin": "https://brassay-connect-worldwide.vercel.app",
  "Access-Control-Allow-Headers": "authorization, apikey, content-type",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
};
const json = (body: unknown, status = 200) => new Response(JSON.stringify(body), {
  status, headers: { ...cors, "Content-Type": "application/json" },
});

function pemToBytes(pem: string): Uint8Array {
  const b64 = pem.replace(/-----BEGIN PRIVATE KEY-----|-----END PRIVATE KEY-----|\s/g, "");
  const binary = atob(b64);
  return Uint8Array.from(binary, c => c.charCodeAt(0));
}

function bytesToBase64(bytes: Uint8Array): string {
  let binary = "";
  for (const byte of bytes) binary += String.fromCharCode(byte);
  return btoa(binary);
}

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: cors });
  if (req.method !== "POST") return json({ error: "method_not_allowed" }, 405);

  const merchantId = Deno.env.get("FLOT_MERCHANT_ID");
  const privateKeyPem = Deno.env.get("FLOT_RSA_PRIVATE_KEY");
  const supabaseUrl = Deno.env.get("SUPABASE_URL");
  const anonKey = Deno.env.get("SUPABASE_ANON_KEY");
  const serviceKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY");
  if (!merchantId || !privateKeyPem || !supabaseUrl || !anonKey || !serviceKey) {
    return json({ error: "flot_merchant_not_configured" }, 503);
  }

  const authorization = req.headers.get("Authorization") ?? "";
  if (!authorization.startsWith("Bearer ")) return json({ error: "unauthorized" }, 401);
  const userClient = createClient(supabaseUrl, anonKey, {
    global: { headers: { Authorization: authorization } },
    auth: { persistSession: false },
  });
  const { data: authData, error: authError } = await userClient.auth.getUser();
  if (authError || !authData.user) return json({ error: "unauthorized" }, 401);

  let body: { payment_id?: string };
  try { body = await req.json(); } catch { return json({ error: "invalid_json" }, 400); }
  const paymentId = String(body.payment_id ?? "");
  if (!/^[0-9a-f-]{36}$/i.test(paymentId)) return json({ error: "invalid_payment_id" }, 400);

  const db = createClient(supabaseUrl, serviceKey, { auth: { persistSession: false } });
  const { data: payment, error: paymentError } = await db.from("payments")
    .select("id,business_id,amount,currency,status,provider,checkout_url")
    .eq("id", paymentId).maybeSingle();
  if (paymentError || !payment) return json({ error: "payment_not_found" }, 404);
  if (payment.status !== "pending") return json({ error: "payment_not_pending" }, 409);
  if (payment.provider && payment.provider !== "Flot") {
    return json({ error: "payment_provider_already_selected" }, 409);
  }

  const { data: business, error: businessError } = await db.from("businesses")
    .select("id,owner_id,name").eq("id", payment.business_id).maybeSingle();
  if (businessError || !business || business.owner_id !== authData.user.id) {
    return json({ error: "forbidden" }, 403);
  }

  const requestBody = {
    merchantId,
    type: "in-app",
    payload: {
      orderId: payment.id,
      currency: String(payment.currency).toUpperCase(),
      amount: String(payment.amount),
    },
  };
  const requestString = JSON.stringify(requestBody);
  let signature: string;
  try {
    const key = await crypto.subtle.importKey(
      "pkcs8",
      pemToBytes(privateKeyPem),
      { name: "RSA-PSS", hash: "SHA-512" },
      false,
      ["sign"],
    );
    const signed = await crypto.subtle.sign(
      { name: "RSA-PSS", saltLength: 64 },
      key,
      new TextEncoder().encode(requestString),
    );
    signature = bytesToBase64(new Uint8Array(signed));
  } catch {
    return json({ error: "flot_private_key_invalid" }, 503);
  }

  let providerResponse: unknown;
  try {
    const response = await fetch("https://api.app.flotme.ai/merchants/private/v1/payment-links", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "X-Flot-Merchant-Signature": signature,
      },
      body: requestString,
    });
    const raw = await response.text();
    try { providerResponse = JSON.parse(raw); } catch { providerResponse = { message: raw.slice(0, 1000) }; }
    if (!response.ok) {
      return json({ error: "flot_payment_link_failed", provider_status: response.status, provider_response: providerResponse }, 502);
    }
  } catch {
    return json({ error: "flot_unreachable" }, 502);
  }

  const { error: updateError } = await db.from("payments").update({ provider: "Flot" })
    .eq("id", payment.id).eq("status", "pending");
  if (updateError) return json({ error: "payment_record_update_failed" }, 500);

  return json({
    success: true,
    order_id: payment.id,
    provider_response: providerResponse,
    note: "Flot's payment-link response is returned as provided by the API. Checkout URL and payment-attempt field mapping must follow Flot's confirmed response schema.",
  });
});