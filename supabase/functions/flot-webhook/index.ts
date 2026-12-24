import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

function json(body: unknown, status = 200) {
  return new Response(JSON.stringify(body), {
    status,
    headers: { "Content-Type": "application/json", "Cache-Control": "no-store" },
  });
}

function constantTimeEqual(a: string, b: string): boolean {
  const encoder = new TextEncoder();
  const aa = encoder.encode(a);
  const bb = encoder.encode(b);
  let diff = aa.length ^ bb.length;
  const length = Math.max(aa.length, bb.length);
  for (let i = 0; i < length; i++) diff |= (aa[i] ?? 0) ^ (bb[i] ?? 0);
  return diff === 0;
}

function decodeBasicAuth(header: string | null): { username: string; password: string } | null {
  if (!header?.startsWith("Basic ")) return null;
  try {
    const decoded = atob(header.slice(6).trim());
    const separator = decoded.indexOf(":");
    if (separator < 1) return null;
    return { username: decoded.slice(0, separator), password: decoded.slice(separator + 1) };
  } catch { return null; }
}

Deno.serve(async (req) => {
  if (req.method !== "POST") return json({ error: "method_not_allowed" }, 405);

  const expectedUsername = Deno.env.get("FLOT_WEBHOOK_USERNAME");
  const expectedPassword = Deno.env.get("FLOT_WEBHOOK_PASSWORD");
  const supabaseUrl = Deno.env.get("SUPABASE_URL");
  const serviceKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY");
  if (!expectedUsername || !expectedPassword || !supabaseUrl || !serviceKey) {
    return json({ error: "flot_webhook_not_configured" }, 503);
  }

  const supplied = decodeBasicAuth(req.headers.get("Authorization"));
  if (!supplied ||
      !constantTimeEqual(supplied.username, expectedUsername) ||
      !constantTimeEqual(supplied.password, expectedPassword)) {
    return json({ error: "unauthorized" }, 401);
  }

  const raw = await req.text();
  if (raw.length > 16000) return json({ error: "payload_too_large" }, 413);
  let event: { orderId?: unknown; flotRequestId?: unknown; status?: unknown };
  try { event = JSON.parse(raw); } catch { return json({ error: "invalid_json" }, 400); }

  const orderId = String(event.orderId ?? "");
  const flotRequestId = String(event.flotRequestId ?? "");
  const status = String(event.status ?? "");
  if (!/^[0-9a-f-]{36}$/i.test(orderId) || !flotRequestId || flotRequestId.length > 200 ||
      !["completed", "failed"].includes(status)) {
    return json({ error: "invalid_event" }, 400);
  }

  const db = createClient(supabaseUrl, serviceKey, { auth: { persistSession: false } });

  // Flot documents "failed" as a retryable card-payment attempt, not a final order failure.
  if (status === "failed") {
    return json({ received: true, applied: false, order_status: "pending", reason: "retryable_payment_attempt" });
  }

  const { data: updated, error } = await db.from("payments")
    .update({ status: "succeeded", provider: "Flot", provider_reference: flotRequestId })
    .eq("id", orderId)
    .eq("provider", "Flot")
    .eq("status", "pending")
    .select("id")
    .maybeSingle();

  if (error) return json({ error: "payment_status_update_failed" }, 500);
  if (updated) return json({ received: true, applied: true, order_status: "succeeded" });

  const { data: existing } = await db.from("payments")
    .select("id,status,provider,provider_reference")
    .eq("id", orderId).maybeSingle();
  const duplicate = existing?.provider === "Flot" &&
    existing?.status === "succeeded" && existing?.provider_reference === flotRequestId;
  return json({ received: true, applied: false, duplicate: Boolean(duplicate), reason: duplicate ? "already_processed" : "order_not_pending_or_not_found" });
});