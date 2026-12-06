
// deno-lint-ignore-file

import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers":
    "authorization, x-client-info, apikey, content-type",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
};

const jsonResponse = (data: unknown, status = 200) =>
  new Response(JSON.stringify(data), {
    status,
    headers: {
      ...corsHeaders,
      "Content-Type": "application/json",
    },
  });

// Convert Base64 to ArrayBuffer for Web Crypto compatibility.
function decodeBase64(value: string): ArrayBuffer {
  const binary = atob(value);
  const bytes = new Uint8Array(binary.length);

  for (let i = 0; i < binary.length; i++) {
    bytes[i] = binary.charCodeAt(i);
  }

  return bytes.buffer;
}

// Decrypt PayPal Secret Key using AES-GCM.
async function decryptSecret(
  encryptedSecret: string,
  ivBase64: string,
): Promise<string> {
  const encryptionKey = Deno.env.get("PAYPAL_ENCRYPTION_KEY");

  if (!encryptionKey) {
    throw new Error("PayPal encryption key is missing.");
  }

  const keyBytes = decodeBase64(encryptionKey.trim());

  if (keyBytes.byteLength !== 32) {
    throw new Error("Invalid PayPal encryption key length.");
  }

  const key = await crypto.subtle.importKey(
    "raw",
    keyBytes,
    { name: "AES-GCM" },
    false,
    ["decrypt"],
  );

  const iv = decodeBase64(ivBase64);
  const encryptedBytes = decodeBase64(encryptedSecret);

  const decrypted = await crypto.subtle.decrypt(
    {
      name: "AES-GCM",
      iv,
    },
    key,
    encryptedBytes,
  );

  return new TextDecoder().decode(decrypted);
}

// Load PayPal credentials from secure database storage.
async function getPayPalSettings(supabase: any) {
  const { data, error } = await supabase
    .from("paypal_settings")
    .select("client_id, encrypted_secret, secret_iv, mode, enabled")
    .eq("id", true)
    .maybeSingle();

  if (error) {
    console.error("PayPal settings lookup error:", error);
    throw new Error("Unable to load PayPal settings.");
  }

  if (!data || !data.enabled) {
    throw new Error("PayPal is currently disabled by the administrator.");
  }

  if (
    !data.client_id ||
    !data.encrypted_secret ||
    !data.secret_iv
  ) {
    throw new Error("PayPal credentials are not configured.");
  }

  if (data.mode !== "sandbox" && data.mode !== "live") {
    throw new Error("Invalid PayPal mode.");
  }

  const clientSecret = await decryptSecret(
    data.encrypted_secret,
    data.secret_iv,
  );

  return {
    clientId: data.client_id,
    clientSecret,
    mode: data.mode,
  };
}

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") {
    return new Response("ok", { headers: corsHeaders });
  }

  if (req.method !== "POST") {
    return jsonResponse(
      { error: "Method not allowed" },
      405,
    );
  }

  try {
    const supabaseUrl = Deno.env.get("SUPABASE_URL");
    const serviceRoleKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY");

    if (!supabaseUrl || !serviceRoleKey) {
      return jsonResponse(
        { error: "Supabase server configuration is missing." },
        500,
      );
    }

    const supabase = createClient(
      supabaseUrl,
      serviceRoleKey,
    );

    // Load credentials configured in the Admin Panel.
    let paypalSettings;

    try {
      paypalSettings = await getPayPalSettings(supabase);
    } catch (error) {
      console.error("PayPal configuration error:", error);

      return jsonResponse(
        {
          error: error instanceof Error
            ? error.message
            : "PayPal is not configured.",
        },
        503,
      );
    }

    const { clientId, clientSecret, mode } = paypalSettings;

    const { orderID } = await req.json();

    if (
      typeof orderID !== "string" ||
      !/^[A-Z0-9-]{10,40}$/i.test(orderID)
    ) {
      return jsonResponse(
        { error: "Invalid PayPal order ID." },
        400,
      );
    }

    // Find the pending order created by our server.
    const { data: pending, error: pendingError } = await supabase
      .from("paypal_pending_orders")
      .select("*")
      .eq("paypal_order_id", orderID)
      .maybeSingle();

    if (pendingError) throw pendingError;

    if (!pending) {
      return jsonResponse(
        { error: "Payment order not found." },
        404,
      );
    }

    if (pending.status === "COMPLETED") {
      return jsonResponse({
        success: true,
        message: "Payment was already completed.",
        orderNumber: pending.order_number,
      });
    }

    if (pending.status !== "CREATED") {
      return jsonResponse(
        { error: "This payment cannot be processed." },
        400,
      );
    }

    const paypalBase =
      mode === "live"
        ? "https://api-m.paypal.com"
        : "https://api-m.sandbox.paypal.com";

    // Get PayPal access token.
    const credentials = btoa(
      `${clientId}:${clientSecret}`,
    );

    const tokenResponse = await fetch(
      `${paypalBase}/v1/oauth2/token`,
      {
        method: "POST",
        headers: {
          Authorization: `Basic ${credentials}`,
          "Content-Type": "application/x-www-form-urlencoded",
        },
        body: "grant_type=client_credentials",
      },
    );

    const tokenData = await tokenResponse.json();

    if (!tokenResponse.ok || !tokenData.access_token) {
      console.error("PayPal authentication error:", tokenData);

      return jsonResponse(
        { error: "PayPal authentication failed." },
        502,
      );
    }

    const accessToken = tokenData.access_token;

    // Verify the PayPal order and its amount before capture.
    const detailsResponse = await fetch(
      `${paypalBase}/v2/checkout/orders/${orderID}`,
      {
        headers: {
          Authorization: `Bearer ${accessToken}`,
        },
      },
    );

    const details = await detailsResponse.json();

    if (!detailsResponse.ok) {
      console.error("PayPal order lookup error:", details);

      return jsonResponse(
        { error: "Unable to verify PayPal order." },
        502,
      );
    }

    const purchaseUnit = details.purchase_units?.[0];
    const paypalAmount = purchaseUnit?.amount;

    if (
      details.intent !== "CAPTURE" ||
      !purchaseUnit ||
      paypalAmount?.currency_code !== "USD" ||
      Number(paypalAmount?.value) !== Number(pending.amount)
    ) {
      return jsonResponse(
        { error: "PayPal payment amount verification failed." },
        400,
      );
    }

    // Capture payment only after buyer approval.
    let captureData = details;

    if (details.status !== "COMPLETED") {
      if (details.status !== "APPROVED") {
        return jsonResponse(
          { error: "PayPal payment has not been approved." },
          400,
        );
      }

      const captureResponse = await fetch(
        `${paypalBase}/v2/checkout/orders/${orderID}/capture`,
        {
          method: "POST",
          headers: {
            Authorization: `Bearer ${accessToken}`,
            "Content-Type": "application/json",
            "PayPal-Request-Id": `capture-${orderID}`,
          },
          body: JSON.stringify({}),
        },
      );

      captureData = await captureResponse.json();

      if (!captureResponse.ok) {
        console.error("PayPal capture error:", captureData);

        return jsonResponse(
          {
            error:
              "Payment capture failed. Please contact support if charged.",
          },
          502,
        );
      }
    }

    // Verify the final capture status and captured amount.
    const capture =
      captureData.purchase_units?.[0]?.payments?.captures?.[0];

    if (
      captureData.status !== "COMPLETED" ||
      capture?.status !== "COMPLETED" ||
      capture?.amount?.currency_code !== "USD" ||
      Number(capture?.amount?.value) !== Number(pending.amount)
    ) {
      console.error("Payment not completed:", captureData);

      return jsonResponse(
        { error: "Payment could not be verified as completed." },
        400,
      );
    }

    // Finalize the actual order through a database transaction.
    const { data: result, error: finalizeError } = await supabase.rpc(
      "finalize_paypal_order",
      {
        p_paypal_order_id: orderID,
        p_capture_id: capture.id,
      },
    );

    if (finalizeError) {
      console.error("Order finalization error:", finalizeError);

      return jsonResponse(
        {
          error:
            "Payment was captured, but order finalization needs attention. Contact support with your PayPal transaction ID.",
          captureId: capture.id,
        },
        500,
      );
    }

    return jsonResponse({
      success: true,
      message: "Payment completed successfully.",
      order: result,
      captureId: capture.id,
    });
  } catch (error) {
    console.error("Capture function error:", error);

    return jsonResponse(
      { error: "Something went wrong while processing payment." },
      500,
    );
  }
});
